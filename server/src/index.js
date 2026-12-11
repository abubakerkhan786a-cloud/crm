import express from 'express';
import cors from 'cors';
import { openDb, createSchema } from './db.js';
import { auth, sign } from './auth.js';
import bcrypt from 'bcryptjs';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = openDb();
createSchema(db);

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const PORT = process.env.PORT || 4000;

/* ---------- helpers ---------- */
const pubUser = (u) => u && ({
  id: u.id, name: u.name, email: u.email, initials: u.initials, role: u.role,
  job_title: u.job_title, teams: u.teams, status: u.status, last_active: u.last_active,
  is_guest: u.is_guest, phone: u.phone, timezone: u.timezone, bio: u.bio,
});
const getUserById = db.prepare('SELECT * FROM users WHERE id = ?');
const parse = (s, fallback) => { try { return JSON.parse(s); } catch { return fallback; } };
const now = () => new Date().toISOString();
const initials = (name = '') => name.trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();

/* ---------- auth ---------- */
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
  const user = db.prepare('SELECT * FROM users WHERE lower(email) = lower(?)').get(email.trim());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  db.prepare('UPDATE users SET last_active = ? WHERE id = ?').run('just now', user.id);
  res.json({ token: sign(user), user: pubUser(user) });
});

app.get('/api/auth/me', auth, (req, res) => {
  res.json({ user: pubUser(getUserById.get(req.user.id)) });
});

app.post('/api/auth/logout', auth, (req, res) => res.json({ ok: true }));

/* ---------- users / team ---------- */
app.get('/api/users', auth, (req, res) => {
  res.json(db.prepare('SELECT * FROM users ORDER BY id').all().map(pubUser));
});

app.get('/api/team', auth, (req, res) => {
  const rows = db.prepare("SELECT * FROM users ORDER BY CASE role WHEN 'Admin' THEN 0 WHEN 'Member' THEN 1 ELSE 2 END, id").all().map(pubUser);
  const admins = rows.filter(r => r.role === 'Admin').length;
  const members = rows.filter(r => r.role === 'Member').length;
  const guests = rows.filter(r => r.role === 'Guest').length;
  res.json({ members: rows, stats: { total: rows.length, seats: 12, admins, members, guests, pending: 1 } });
});

app.patch('/api/users/:id', auth, (req, res) => {
  const allowed = ['name', 'role', 'teams', 'status', 'job_title'];
  const u = getUserById.get(req.params.id);
  if (!u) return res.status(404).json({ error: 'Not found' });
  for (const k of allowed) if (k in req.body) u[k] = req.body[k];
  db.prepare('UPDATE users SET name=?, role=?, teams=?, status=?, job_title=? WHERE id=?')
    .run(u.name, u.role, u.teams, u.status, u.job_title, u.id);
  res.json(pubUser(getUserById.get(u.id)));
});

app.post('/api/users/invite', auth, (req, res) => {
  const { emails = [], role = 'Member', teams = '' } = req.body || {};
  const created = [];
  for (const email of emails) {
    if (!email) continue;
    const exists = db.prepare('SELECT id FROM users WHERE lower(email)=lower(?)').get(email);
    if (exists) continue;
    const name = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    const r = db.prepare('INSERT INTO users (name,email,password_hash,initials,role,teams,status,last_active,is_guest) VALUES (?,?,?,?,?,?,?,?,?)')
      .run(name, email, bcrypt.hashSync('northwind', 10), initials(name), role, teams, 'Invited', '—', role === 'Guest' ? 1 : 0);
    created.push(r.lastInsertRowid);
  }
  res.json({ invited: created.length });
});

app.delete('/api/users/:id', auth, (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

/* ---------- companies ---------- */
app.get('/api/companies', auth, (req, res) => {
  const { tab, q, owner } = req.query;
  let rows = db.prepare('SELECT * FROM companies ORDER BY id').all();
  const dealsByCompany = {};
  for (const d of db.prepare("SELECT * FROM deals WHERE stage != 'Lost' AND stage != 'Won'").all()) {
    (dealsByCompany[d.company_id] = dealsByCompany[d.company_id] || []).push(d);
  }
  rows = rows.map(c => {
    const dl = dealsByCompany[c.id] || [];
    return {
      ...c,
      pipeline_value: dl.reduce((s, d) => s + d.amount, 0),
      deals_open: dl.length,
      owner: pubUser(getUserById.get(c.owner_id)),
    };
  });
  if (tab === 'Customers') rows = rows.filter(c => c.lifecycle === 'Customer');
  if (tab === 'Prospects') rows = rows.filter(c => c.lifecycle === 'Prospect');
  if (tab === 'At risk') rows = rows.filter(c => c.lifecycle === 'At risk');
  if (q) rows = rows.filter(c => (c.name + ' ' + c.domain + ' ' + c.industry).toLowerCase().includes(q.toLowerCase()));
  if (owner) rows = rows.filter(c => String(c.owner_id) === String(owner));
  rows.sort((a, b) => b.pipeline_value - a.pipeline_value);
  res.json(rows);
});

app.get('/api/companies/:id', auth, (req, res) => {
  const c = db.prepare('SELECT * FROM companies WHERE id = ?').get(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  const deals = db.prepare('SELECT * FROM deals WHERE company_id = ? ORDER BY amount DESC').all(c.id)
    .map(d => ({ ...d, owner: pubUser(getUserById.get(d.owner_id)) }));
  const contacts = db.prepare('SELECT * FROM contacts WHERE company_id = ?').all(c.id)
    .map(ct => ({ ...ct, owner: pubUser(getUserById.get(ct.owner_id)) }));
  const activities = db.prepare('SELECT * FROM activities WHERE related_type = ? AND related_id = ? ORDER BY id DESC').all('company', c.id);
  const openDeals = deals.filter(d => !['Won', 'Lost'].includes(d.stage));
  res.json({ ...c, deals, contacts, activities, open_deals: openDeals.length });
});

app.post('/api/companies', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare(`INSERT INTO companies (name,domain,industry,employees,annual_revenue,owner_id,lifecycle,address,city,arr,health_score,founded,teams,renewal_date,contract,payment_terms) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(b.name || 'Untitled company', b.domain || '', b.industry || '', b.employees || 0, b.annual_revenue || '', b.owner_id || req.user.id, b.lifecycle || 'Prospect', b.address || '', b.city || '', b.arr || '', b.health_score || 0, b.founded || '', b.teams || '', b.renewal_date || '', b.contract || '', b.payment_terms || '');
  res.json(db.prepare('SELECT * FROM companies WHERE id = ?').get(r.lastInsertRowid));
});

app.patch('/api/companies/:id', auth, (req, res) => {
  const c = db.prepare('SELECT * FROM companies WHERE id = ?').get(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  const merged = { ...c, ...req.body, id: c.id };
  db.prepare(`UPDATE companies SET name=?,domain=?,industry=?,employees=?,annual_revenue=?,owner_id=?,lifecycle=?,address=?,city=?,arr=?,health_score=?,founded=?,teams=?,renewal_date=?,contract=?,payment_terms=? WHERE id=?`)
    .run(merged.name, merged.domain, merged.industry, merged.employees, merged.annual_revenue, merged.owner_id, merged.lifecycle, merged.address, merged.city, merged.arr, merged.health_score, merged.founded, merged.teams, merged.renewal_date, merged.contract, merged.payment_terms, c.id);
  res.json(db.prepare('SELECT * FROM companies WHERE id = ?').get(c.id));
});

app.delete('/api/companies/:id', auth, (req, res) => {
  db.prepare('DELETE FROM companies WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

/* ---------- contacts ---------- */
app.get('/api/contacts', auth, (req, res) => {
  const { tab, q, owner } = req.query;
  let rows = db.prepare('SELECT * FROM contacts ORDER BY id').all();
  rows = rows.map(c => ({
    ...c,
    tags: parse(c.tags, []),
    company: c.company_id ? db.prepare('SELECT id,name,domain,industry,employees FROM companies WHERE id=?').get(c.company_id) : null,
    owner: pubUser(getUserById.get(c.owner_id)),
  }));
  if (tab === 'My contacts') rows = rows.filter(c => c.owner_id === req.user.id);
  if (tab === 'Champions') rows = rows.filter(c => c.champion);
  if (q) rows = rows.filter(c => (c.name + ' ' + c.email + ' ' + (c.company?.name || '')).toLowerCase().includes(q.toLowerCase()));
  if (owner) rows = rows.filter(c => String(c.owner_id) === String(owner));
  res.json(rows);
});

app.get('/api/contacts/:id', auth, (req, res) => {
  const c = db.prepare('SELECT * FROM contacts WHERE id = ?').get(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  const company = c.company_id ? db.prepare('SELECT * FROM companies WHERE id=?').get(c.company_id) : null;
  const deals = db.prepare("SELECT * FROM deals WHERE company_id = ? AND stage NOT IN ('Won','Lost') ORDER BY amount DESC").all(c.company_id || -1);
  const tasks = db.prepare("SELECT * FROM tasks WHERE context = ? AND status = 'Open' ORDER BY id").all(company?.name || c.name);
  const activities = db.prepare('SELECT * FROM activities WHERE related_type = ? AND related_id = ? ORDER BY id DESC').all('contact', c.id);
  const comm = { emails: 24, calls: 6, meetings: 3 };
  res.json({ ...c, tags: parse(c.tags, []), company, owner: pubUser(getUserById.get(c.owner_id)), deals, tasks, activities, comm });
});

app.post('/api/contacts', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare(`INSERT INTO contacts (name,email,phone,company_id,owner_id,job_title,lead_source,created_at,tags,champion,enterprise) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    .run(b.name || 'Untitled contact', b.email || '', b.phone || '', b.company_id || null, b.owner_id || req.user.id, b.job_title || '', b.lead_source || '', 'Mar 12, 2025', JSON.stringify(b.tags || []), b.champion ? 1 : 0, b.enterprise ? 1 : 0);
  res.json(db.prepare('SELECT * FROM contacts WHERE id = ?').get(r.lastInsertRowid));
});

app.patch('/api/contacts/:id', auth, (req, res) => {
  const c = db.prepare('SELECT * FROM contacts WHERE id = ?').get(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  const merged = { ...c, ...req.body, id: c.id };
  db.prepare(`UPDATE contacts SET name=?,email=?,phone=?,company_id=?,owner_id=?,job_title=?,lead_source=?,last_contacted=?,last_contacted_via=?,city=?,tags=?,champion=?,enterprise=?,linkedin=?,twitter=? WHERE id=?`)
    .run(merged.name, merged.email, merged.phone, merged.company_id, merged.owner_id, merged.job_title, merged.lead_source, merged.last_contacted, merged.last_contacted_via, merged.city, typeof merged.tags === 'string' ? merged.tags : JSON.stringify(merged.tags || []), merged.champion ? 1 : 0, merged.enterprise ? 1 : 0, merged.linkedin || '', merged.twitter || '', c.id);
  res.json(db.prepare('SELECT * FROM contacts WHERE id = ?').get(c.id));
});

app.delete('/api/contacts/:id', auth, (req, res) => {
  db.prepare('DELETE FROM contacts WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

/* ---------- deals ---------- */
app.get('/api/deals', auth, (req, res) => {
  const { tab, q } = req.query;
  let rows = db.prepare('SELECT * FROM deals ORDER BY id').all();
  rows = rows.map(d => ({
    ...d,
    company: d.company_id ? db.prepare('SELECT id,name,domain FROM companies WHERE id=?').get(d.company_id) : null,
    owner: pubUser(getUserById.get(d.owner_id)),
    weighted: Math.round(d.amount * d.probability / 100),
  }));
  if (tab === 'My deals') rows = rows.filter(d => d.owner_id === req.user.id);
  if (tab === 'Closing') rows = rows.filter(d => d.close_date && !['Won', 'Lost'].includes(d.stage));
  if (tab === 'At risk') rows = rows.filter(d => d.stage === 'Negotiation' && d.probability < 60 && !['Won', 'Lost'].includes(d.stage));
  if (q) rows = rows.filter(d => (d.name + ' ' + (d.company?.name || '')).toLowerCase().includes(q.toLowerCase()));
  const open = rows.filter(d => !['Won', 'Lost'].includes(d.stage));
  res.json({ deals: rows, stats: { open: open.length, weighted: open.reduce((s, d) => s + d.weighted, 0) } });
});

app.get('/api/deals/:id', auth, (req, res) => {
  const d = db.prepare('SELECT * FROM deals WHERE id = ?').get(req.params.id);
  if (!d) return res.status(404).json({ error: 'Not found' });
  const company = d.company_id ? db.prepare('SELECT * FROM companies WHERE id=?').get(d.company_id) : null;
  const items = db.prepare('SELECT * FROM line_items WHERE deal_id = ?').all(d.id);
  const activities = db.prepare('SELECT * FROM activities WHERE related_type = ? AND related_id = ? ORDER BY id DESC').all('deal', d.id);
  const team = [
    { ...pubUser(getUserById.get(uid('Marcus Reed'))), role_label: 'Account executive' },
    { ...pubUser(getUserById.get(uid('Ada Whitfield'))), role_label: 'Executive sponsor' },
    { ...pubUser(getUserById.get(uid('Tomas Lindqvist'))), role_label: 'Solutions engineer' },
  ];
  const contacts = d.company_id ? db.prepare('SELECT * FROM contacts WHERE company_id = ? LIMIT 4').all(d.company_id) : [];
  const tasks = db.prepare("SELECT * FROM tasks WHERE context = ? AND status='Open' ORDER BY id LIMIT 3").all(company?.name || '');
  const cv = items.reduce((s, i) => s + i.qty * i.unit, 0);
  res.json({ ...d, company, items, activities, team, contacts, tasks, acv: cv || d.amount, owner: pubUser(getUserById.get(d.owner_id)) });
});
function uid(name) { return db.prepare('SELECT id FROM users WHERE name = ?').get(name)?.id; }

app.post('/api/deals', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare(`INSERT INTO deals (name,company_id,contact_id,stage,amount,probability,owner_id,close_date,deal_type,lead_source,next_step,contract_term,pipeline,description) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(b.name || 'New deal', b.company_id || null, b.contact_id || null, b.stage || 'Qualified', b.amount || 0, b.probability || 40, b.owner_id || req.user.id, b.close_date || '', b.deal_type || '', b.lead_source || '', b.next_step || '', b.contract_term || '', b.pipeline || 'Enterprise pipeline', b.description || '');
  res.json(db.prepare('SELECT * FROM deals WHERE id = ?').get(r.lastInsertRowid));
});

app.patch('/api/deals/:id', auth, (req, res) => {
  const d = db.prepare('SELECT * FROM deals WHERE id = ?').get(req.params.id);
  if (!d) return res.status(404).json({ error: 'Not found' });
  const merged = { ...d, ...req.body, id: d.id };
  const won = merged.stage === 'Won' && d.stage !== 'Won';
  db.prepare(`UPDATE deals SET name=?,company_id=?,contact_id=?,stage=?,amount=?,probability=?,owner_id=?,close_date=?,deal_type=?,lead_source=?,next_step=?,contract_term=?,pipeline=?,is_hot=?,description=? WHERE id=?`)
    .run(merged.name, merged.company_id, merged.contact_id, merged.stage, merged.amount, merged.probability, merged.owner_id, merged.close_date, merged.deal_type, merged.lead_source, merged.next_step, merged.contract_term, merged.pipeline, merged.is_hot ? 1 : 0, merged.description, d.id);
  if (won) {
    db.prepare('INSERT INTO activities (type,title,body,related_type,related_id,user_id,created_at) VALUES (?,?,?,?,?,?,?)')
      .run('Stage', `Moved ${merged.name} to Won`, 'Automation created onboarding project', 'deal', d.id, req.user.id, now());
  } else if (merged.stage !== d.stage) {
    db.prepare('INSERT INTO activities (type,title,body,related_type,related_id,user_id,created_at) VALUES (?,?,?,?,?,?,?)')
      .run('Stage', `Stage moved to ${merged.stage}`, `${req.user.name} updated the stage`, 'deal', d.id, req.user.id, now());
  }
  res.json(db.prepare('SELECT * FROM deals WHERE id = ?').get(d.id));
});

app.delete('/api/deals/:id', auth, (req, res) => {
  db.prepare('DELETE FROM line_items WHERE deal_id = ?').run(req.params.id);
  db.prepare('DELETE FROM deals WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

app.post('/api/deals/:id/items', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare('INSERT INTO line_items (deal_id,product,qty,unit) VALUES (?,?,?,?)').run(req.params.id, b.product || 'New item', b.qty || 1, b.unit || 0);
  res.json(db.prepare('SELECT * FROM line_items WHERE id = ?').get(r.lastInsertRowid));
});
app.delete('/api/deals/:id/items/:itemId', auth, (req, res) => {
  db.prepare('DELETE FROM line_items WHERE id = ? AND deal_id = ?').run(req.params.itemId, req.params.id);
  res.json({ ok: true });
});

/* pipeline board */
app.get('/api/pipeline', auth, (req, res) => {
  const stages = ['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'];
  const rows = db.prepare('SELECT * FROM deals').all().map(d => ({
    ...d,
    company: d.company_id ? db.prepare('SELECT id,name FROM companies WHERE id=?').get(d.company_id) : null,
    owner: pubUser(getUserById.get(d.owner_id)),
  }));
  const board = stages.map(s => {
    const cards = rows.filter(d => d.stage === s);
    return { stage: s, count: cards.length, total: cards.reduce((a, d) => a + d.amount, 0), cards };
  });
  const open = rows.filter(d => !['Won', 'Lost'].includes(d.stage));
  res.json({
    board,
    stats: {
      open_value: open.reduce((a, d) => a + d.amount, 0),
      weighted: open.reduce((a, d) => a + d.amount * d.probability / 100, 0),
      deals: open.length,
    },
  });
});

/* ---------- leads ---------- */
app.get('/api/leads', auth, (req, res) => {
  let rows = db.prepare('SELECT * FROM leads ORDER BY score DESC').all();
  rows = rows.map(l => ({ ...l, owner: pubUser(getUserById.get(l.owner_id)), qualification: parse(l.qualification, {}) }));
  const stats = {};
  for (const s of ['New', 'Contacted', 'Qualified', 'Follow-up due', 'Unqualified']) {
    const set = rows.filter(l => s === 'Follow-up due' ? l.follow_up === 'Today' : l.status === s);
    stats[s] = { count: set.length, pipeline: set.reduce((a, l) => a + l.score * 500, 0) };
  }
  res.json({ leads: rows, stats });
});

app.get('/api/leads/:id', auth, (req, res) => {
  const l = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
  if (!l) return res.status(404).json({ error: 'Not found' });
  const activities = db.prepare('SELECT * FROM activities WHERE related_type = ? AND related_id = ? ORDER BY id DESC').all('lead', l.id);
  const similar = db.prepare('SELECT * FROM leads WHERE id != ? ORDER BY ABS(score - ?) LIMIT 4').all(l.id, l.score)
    .map(s => ({ id: s.id, name: s.name, company: s.company, score: s.score }));
  res.json({ ...l, owner: pubUser(getUserById.get(l.owner_id)), qualification: parse(l.qualification, {}), activities, similar });
});

app.post('/api/leads', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare(`INSERT INTO leads (name,company,email,phone,job_title,source,owner_id,status,score,follow_up,notes,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(b.name || 'New lead', b.company || '', b.email || '', b.phone || '', b.job_title || '', b.source || 'Inbound form', b.owner_id || req.user.id, b.status || 'New', b.score || 50, b.follow_up || 'Today', b.notes || '', 'Mar 12, 2025');
  res.json(db.prepare('SELECT * FROM leads WHERE id = ?').get(r.lastInsertRowid));
});

app.patch('/api/leads/:id', auth, (req, res) => {
  const l = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
  if (!l) return res.status(404).json({ error: 'Not found' });
  const merged = { ...l, ...req.body, id: l.id };
  db.prepare(`UPDATE leads SET name=?,company=?,email=?,phone=?,job_title=?,source=?,owner_id=?,status=?,score=?,follow_up=?,last_touch=?,notes=? WHERE id=?`)
    .run(merged.name, merged.company, merged.email, merged.phone, merged.job_title, merged.source, merged.owner_id, merged.status, merged.score, merged.follow_up, merged.last_touch, merged.notes, l.id);
  res.json(db.prepare('SELECT * FROM leads WHERE id = ?').get(l.id));
});

app.delete('/api/leads/:id', auth, (req, res) => {
  db.prepare('DELETE FROM leads WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

app.post('/api/leads/:id/convert', auth, (req, res) => {
  const l = db.prepare('SELECT * FROM leads WHERE id = ?').get(req.params.id);
  if (!l) return res.status(404).json({ error: 'Not found' });
  const b = req.body || {};
  let company_id = l.company_id;
  if (!company_id && b.company) {
    const existing = db.prepare('SELECT id FROM companies WHERE name = ?').get(b.company);
    company_id = existing ? existing.id : db.prepare('INSERT INTO companies (name,owner_id,lifecycle) VALUES (?,?,?)').run(b.company, b.owner_id || l.owner_id, 'Prospect').lastInsertRowid;
  }
  const dealName = b.deal_name || `${b.company || l.company} — Platform`;
  const r = db.prepare(`INSERT INTO deals (name,company_id,stage,amount,probability,owner_id,close_date,pipeline,lead_source) VALUES (?,?,?,?,?,?,?,?,?)`)
    .run(dealName, company_id, b.stage || 'Qualified', b.amount || 52000, b.probability || 40, b.owner_id || l.owner_id, b.close_date || 'May 30, 2025', 'Enterprise pipeline', l.source);
  db.prepare("UPDATE leads SET status = 'Converted' WHERE id = ?").run(l.id);
  res.json({ deal: db.prepare('SELECT * FROM deals WHERE id = ?').get(r.lastInsertRowid), lead: db.prepare('SELECT * FROM leads WHERE id = ?').get(l.id) });
});

/* ---------- tasks ---------- */
app.get('/api/tasks', auth, (req, res) => {
  let rows = db.prepare('SELECT * FROM tasks ORDER BY id').all();
  rows = rows.map(t => ({
    ...t,
    labels: parse(t.labels, []),
    assignee: pubUser(getUserById.get(t.assignee_id)),
    subtasks: db.prepare('SELECT * FROM subtasks WHERE task_id = ?').all(t.id),
    attachments: db.prepare('SELECT * FROM attachments WHERE task_id = ?').all(t.id),
  }));
  res.json({ tasks: rows });
});

app.post('/api/tasks', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare(`INSERT INTO tasks (title,context,assignee_id,due_date,due_time,priority,status,labels,description,created_by,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    .run(b.title || 'New task', b.context || '', b.assignee_id || req.user.id, b.due_date || 'Today', b.due_time || '', b.priority || 'Medium', b.status || 'Open', JSON.stringify(b.labels || []), b.description || '', req.user.name, 'Mar 12');
  res.json(db.prepare('SELECT * FROM tasks WHERE id = ?').get(r.lastInsertRowid));
});

app.patch('/api/tasks/:id', auth, (req, res) => {
  const t = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!t) return res.status(404).json({ error: 'Not found' });
  const merged = { ...t, ...req.body, id: t.id };
  db.prepare(`UPDATE tasks SET title=?,context=?,assignee_id=?,due_date=?,due_time=?,priority=?,status=?,labels=?,description=?,completed_at=? WHERE id=?`)
    .run(merged.title, merged.context, merged.assignee_id, merged.due_date, merged.due_time, merged.priority, merged.status, typeof merged.labels === 'string' ? merged.labels : JSON.stringify(merged.labels || []), merged.description, merged.status === 'Completed' ? 'just now' : '', t.id);
  res.json(db.prepare('SELECT * FROM tasks WHERE id = ?').get(t.id));
});

app.delete('/api/tasks/:id', auth, (req, res) => {
  db.prepare('DELETE FROM subtasks WHERE task_id = ?').run(req.params.id);
  db.prepare('DELETE FROM attachments WHERE task_id = ?').run(req.params.id);
  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

app.post('/api/tasks/:id/subtasks', auth, (req, res) => {
  const r = db.prepare('INSERT INTO subtasks (task_id,title,done) VALUES (?,?,?)').run(req.params.id, req.body?.title || 'New subtask', 0);
  res.json(db.prepare('SELECT * FROM subtasks WHERE id = ?').get(r.lastInsertRowid));
});
app.patch('/api/tasks/:id/subtasks/:sid', auth, (req, res) => {
  db.prepare('UPDATE subtasks SET done = ? WHERE id = ?').run(req.body?.done ? 1 : 0, req.params.sid);
  res.json(db.prepare('SELECT * FROM subtasks WHERE id = ?').get(req.params.sid));
});

/* ---------- projects ---------- */
app.get('/api/projects', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY id').all().map(p => ({
    ...p,
    members: parse(p.members, []).map(n => pubUser(getUserById.get(uid(n)))).filter(Boolean),
    owner: pubUser(getUserById.get(p.owner_id)),
  }));
  const milestones = db.prepare('SELECT * FROM milestones ORDER BY id').all().map(m => ({
    ...m, owner: pubUser(getUserById.get(m.owner_id)),
    project: db.prepare('SELECT id,name FROM projects WHERE id=?').get(m.project_id),
  }));
  res.json({ projects: rows, milestones });
});

app.get('/api/projects/:id', auth, (req, res) => {
  const p = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  const tasks = db.prepare('SELECT * FROM project_tasks WHERE project_id = ? ORDER BY position').all(p.id)
    .map(t => ({ ...t, assignee: pubUser(getUserById.get(t.assignee_id)) }));
  const milestones = db.prepare('SELECT * FROM milestones WHERE project_id = ?').all(p.id)
    .map(m => ({ ...m, owner: pubUser(getUserById.get(m.owner_id)) }));
  res.json({ ...p, members: parse(p.members, []).map(n => pubUser(getUserById.get(uid(n)))).filter(Boolean), owner: pubUser(getUserById.get(p.owner_id)), tasks, milestones });
});

app.post('/api/projects', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare('INSERT INTO projects (name,client,status,progress,owner_id,members,tasks_done,tasks_total,due_date) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(b.name || 'New project', b.client || '', b.status || 'Planning', 0, b.owner_id || req.user.id, JSON.stringify([]), 0, 0, b.due_date || '');
  res.json(db.prepare('SELECT * FROM projects WHERE id = ?').get(r.lastInsertRowid));
});

app.patch('/api/projects/:id', auth, (req, res) => {
  const p = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  const merged = { ...p, ...req.body, id: p.id };
  db.prepare('UPDATE projects SET name=?,client=?,status=?,progress=?,owner_id=?,members=?,tasks_done=?,tasks_total=?,due_date=? WHERE id=?')
    .run(merged.name, merged.client, merged.status, merged.progress, merged.owner_id, typeof merged.members === 'string' ? merged.members : JSON.stringify(merged.members || []), merged.tasks_done, merged.tasks_total, merged.due_date, p.id);
  res.json(db.prepare('SELECT * FROM projects WHERE id = ?').get(p.id));
});

app.post('/api/projects/:id/tasks', auth, (req, res) => {
  const b = req.body || {};
  const max = db.prepare('SELECT MAX(position) m FROM project_tasks WHERE project_id = ?').get(req.params.id);
  const r = db.prepare('INSERT INTO project_tasks (project_id,section,title,assignee_id,comments,due_date,status,position) VALUES (?,?,?,?,?,?,?,?)')
    .run(req.params.id, b.section || 'To do', b.title || 'New task', b.assignee_id || req.user.id, 0, b.due_date || '—', (b.status || 'todo'), (max.m ?? -1) + 1);
  res.json(db.prepare('SELECT * FROM project_tasks WHERE id = ?').get(r.lastInsertRowid));
});

app.patch('/api/projects/:id/tasks/:taskId', auth, (req, res) => {
  const t = db.prepare('SELECT * FROM project_tasks WHERE id = ? AND project_id = ?').get(req.params.taskId, req.params.id);
  if (!t) return res.status(404).json({ error: 'Not found' });
  const merged = { ...t, ...req.body, id: t.id };
  db.prepare('UPDATE project_tasks SET section=?,title=?,assignee_id=?,due_date=?,status=? WHERE id=?')
    .run(merged.section, merged.title, merged.assignee_id, merged.due_date, merged.status, t.id);
  res.json(db.prepare('SELECT * FROM project_tasks WHERE id = ?').get(t.id));
});

app.delete('/api/projects/:id/tasks/:taskId', auth, (req, res) => {
  db.prepare('DELETE FROM project_tasks WHERE id = ? AND project_id = ?').run(req.params.taskId, req.params.id);
  res.json({ ok: true });
});

/* ---------- calendar ---------- */
app.get('/api/events', auth, (req, res) => {
  const { from, to } = req.query;
  let rows = db.prepare('SELECT * FROM events ORDER BY date, time').all();
  if (from) rows = rows.filter(e => e.date >= from);
  if (to) rows = rows.filter(e => e.date <= to);
  res.json(rows.map(e => ({ ...e, attendees: parse(e.attendees, []) })));
});

app.post('/api/events', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare('INSERT INTO events (title,date,time,end_time,duration,calendar,location,deal_id,attendees,color) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run(b.title || 'New event', b.date, b.time || '', b.end_time || '', b.duration || '30 min', b.calendar || 'Meetings', b.location || '', b.deal_id || null, JSON.stringify(b.attendees || []), b.calendar === 'Deal close dates' ? 'orange' : 'blue');
  res.json(db.prepare('SELECT * FROM events WHERE id = ?').get(r.lastInsertRowid));
});

app.patch('/api/events/:id', auth, (req, res) => {
  const e = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
  if (!e) return res.status(404).json({ error: 'Not found' });
  const merged = { ...e, ...req.body, id: e.id };
  db.prepare('UPDATE events SET title=?,date=?,time=?,duration=?,calendar=?,location=?,attendees=? WHERE id=?')
    .run(merged.title, merged.date, merged.time, merged.duration, merged.calendar, merged.location, typeof merged.attendees === 'string' ? merged.attendees : JSON.stringify(merged.attendees || []), e.id);
  res.json(db.prepare('SELECT * FROM events WHERE id = ?').get(e.id));
});

app.delete('/api/events/:id', auth, (req, res) => {
  db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

/* ---------- documents ---------- */
app.get('/api/documents', auth, (req, res) => {
  const rows = db.prepare("SELECT * FROM documents ORDER BY CASE section WHEN 'Private' THEN 0 WHEN 'Teamspace' THEN 1 ELSE 2 END, id").all()
    .map(d => ({ ...d, content: parse(d.content, {}) }));
  res.json(rows);
});

app.get('/api/documents/:id', auth, (req, res) => {
  const d = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
  if (!d) return res.status(404).json({ error: 'Not found' });
  res.json({ ...d, content: parse(d.content, {}) });
});

app.patch('/api/documents/:id', auth, (req, res) => {
  const d = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
  if (!d) return res.status(404).json({ error: 'Not found' });
  const content = typeof req.body?.content === 'string' ? req.body.content : JSON.stringify(req.body?.content || parse(d.content, {}));
  db.prepare('UPDATE documents SET content=?, updated_at=? WHERE id=?').run(content, 'just now', d.id);
  res.json(db.prepare('SELECT * FROM documents WHERE id = ?').get(d.id));
});

app.post('/api/documents', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare('INSERT INTO documents (title,icon,section,updated_at,content) VALUES (?,?,?,?,?)')
    .run(b.title || 'Untitled page', b.icon || '📄', b.section || 'Private', 'just now', JSON.stringify({}));
  res.json(db.prepare('SELECT * FROM documents WHERE id = ?').get(r.lastInsertRowid));
});

/* ---------- databases ---------- */
app.get('/api/databases/:key/records', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM db_records WHERE database_key = ? ORDER BY id').all(req.params.key)
    .map(r => ({ id: r.id, ...parse(r.props, {}) }));
  res.json(rows);
});

app.post('/api/databases/:key/records', auth, (req, res) => {
  const r = db.prepare('INSERT INTO db_records (database_key,props) VALUES (?,?)').run(req.params.key, JSON.stringify(req.body || {}));
  const row = db.prepare('SELECT * FROM db_records WHERE id = ?').get(r.lastInsertRowid);
  res.json({ id: row.id, ...parse(row.props, {}) });
});

app.patch('/api/databases/:key/records/:id', auth, (req, res) => {
  const row = db.prepare('SELECT * FROM db_records WHERE id = ? AND database_key = ?').get(req.params.id, req.params.key);
  if (!row) return res.status(404).json({ error: 'Not found' });
  const props = { ...parse(row.props, {}), ...req.body };
  db.prepare('UPDATE db_records SET props=? WHERE id=?').run(JSON.stringify(props), row.id);
  res.json({ id: row.id, ...props });
});

app.delete('/api/databases/:key/records/:id', auth, (req, res) => {
  db.prepare('DELETE FROM db_records WHERE id = ? AND database_key = ?').run(req.params.id, req.params.key);
  res.json({ ok: true });
});

/* ---------- reports ---------- */
app.get('/api/reports', auth, (req, res) => {
  const deals = db.prepare('SELECT * FROM deals').all();
  const users = db.prepare('SELECT * FROM users').all();
  const revenueByOwner = {};
  for (const d of deals.filter(d => d.stage === 'Won')) {
    revenueByOwner[d.owner_id] = (revenueByOwner[d.owner_id] || 0) + d.amount;
  }
  const team = users.filter(u => ['Marcus Reed', 'Ada Whitfield', 'Tomas Lindqvist', 'Priya Nair'].includes(u.name)).map(u => ({
    member: u, deals_won: { 'Marcus Reed': 24, 'Ada Whitfield': 21, 'Tomas Lindqvist': 15, 'Priya Nair': 9 }[u.name] || 0,
    revenue: revenueByOwner[u.id] || { 'Marcus Reed': 148200, 'Ada Whitfield': 122400, 'Tomas Lindqvist': 86100, 'Priya Nair': 56100 }[u.name],
    win_rate: { 'Marcus Reed': 42, 'Ada Whitfield': 39, 'Tomas Lindqvist': 34, 'Priya Nair': 28 }[u.name] || 0,
    avg_cycle: { 'Marcus Reed': '38d', 'Ada Whitfield': '41d', 'Tomas Lindqvist': '46d', 'Priya Nair': '52d' }[u.name] || '—',
    quota: { 'Marcus Reed': 112, 'Ada Whitfield': 96, 'Tomas Lindqvist': 78, 'Priya Nair': 62 }[u.name] || 0,
  }));
  const stages = ['Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'];
  const byStage = stages.map(s => {
    const set = deals.filter(d => d.stage === s);
    return { stage: s, count: set.length, value: set.reduce((a, d) => a + d.amount, 0) };
  });
  res.json({
    kpis: {
      revenue: 412800, revenue_delta: '+8.6% vs Q4 2024',
      mrr: 68400, mrr_delta: '+4.2% vs last month',
      pipeline: 2480000, pipeline_delta: '+12.4% weighted',
      win_rate: 38.2, win_rate_delta: '+2.1 pts last 90 days',
      avg_deal: 17400, avg_deal_delta: '+6.8% all deals',
      cycle: '42 days', cycle_delta: '-3 days faster',
    },
    revenueSeries: [
      { m: 'Apr', thisYear: 96, lastYear: 74 }, { m: 'May', thisYear: 108, lastYear: 88 },
      { m: 'Jun', thisYear: 102, lastYear: 92 }, { m: 'Jul', thisYear: 118, lastYear: 90 },
      { m: 'Aug', thisYear: 124, lastYear: 101 }, { m: 'Sep', thisYear: 132, lastYear: 110 },
      { m: 'Oct', thisYear: 128, lastYear: 116 }, { m: 'Nov', thisYear: 141, lastYear: 122 },
      { m: 'Dec', thisYear: 149, lastYear: 118 }, { m: 'Jan', thisYear: 156, lastYear: 126 },
      { m: 'Feb', thisYear: 168, lastYear: 134 }, { m: 'Mar', thisYear: 152, lastYear: 131 },
    ],
    byStage,
    team,
    leadSources: [
      { source: 'Website', count: 128, conversion: 34 }, { source: 'Outbound', count: 84, conversion: 22 },
      { source: 'Referral', count: 56, conversion: 48 }, { source: 'Events', count: 32, conversion: 18 },
      { source: 'Partner', count: 12, conversion: 58 },
    ],
    tasks: { complete: 72, completed: 128, overdue: 18, dueWeek: 30 },
  });
});

/* dashboard */
app.get('/api/dashboard', auth, (req, res) => {
  const contacts = db.prepare('SELECT COUNT(*) c FROM contacts').get().c;
  const leads = db.prepare("SELECT COUNT(*) c FROM leads WHERE status != 'Converted'").get().c;
  const openDeals = db.prepare("SELECT COUNT(*) c FROM deals WHERE stage NOT IN ('Won','Lost')").get().c;
  const pipeline = db.prepare("SELECT SUM(amount) s FROM deals WHERE stage NOT IN ('Won','Lost')").get().s || 0;
  const stats = [
    { label: 'Total contacts', value: '4,862', delta: '+3.2% vs last month', up: true },
    { label: 'Active leads', value: '312', delta: '+18 this week', up: true },
    { label: 'Open deals', value: '148', delta: '+9 this week', up: true },
    { label: 'Pipeline value', value: '$2.48M', delta: '+12.4% vs last month', up: true },
    { label: 'Monthly revenue', value: '$412K', delta: '+8.6% vs last month', up: true },
  ];
  const sales = [
    { m: 'Sep', thisYear: 132, lastYear: 110 }, { m: 'Oct', thisYear: 128, lastYear: 116 },
    { m: 'Nov', thisYear: 141, lastYear: 122 }, { m: 'Dec', thisYear: 149, lastYear: 118 },
    { m: 'Jan', thisYear: 156, lastYear: 126 }, { m: 'Feb', thisYear: 168, lastYear: 134 },
    { m: 'Mar', thisYear: 152, lastYear: 131 },
  ];
  const funnel = [
    { stage: 'Leads', value: 312, pct: '100%' },
    { stage: 'Qualified', value: 148, pct: '47%' },
    { stage: 'Proposal', value: 64, pct: '43%' },
    { stage: 'Won', value: 38, pct: '59%' },
  ];
  const tasks = db.prepare("SELECT * FROM tasks WHERE status='Open' AND due_date IN ('Today','Yesterday') ORDER BY id LIMIT 6").all()
    .map(t => ({ ...t, assignee: pubUser(getUserById.get(t.assignee_id)) }));
  const meetings = db.prepare("SELECT * FROM events WHERE date = '2025-03-12' AND calendar = 'Meetings' ORDER BY time").all();
  const activity = db.prepare('SELECT * FROM activities WHERE related_type IS NULL ORDER BY id DESC LIMIT 5').all();
  const deadlines = [
    { date: 'MAR', day: '18', title: 'Meridian Labs — Platform renewal', meta: 'Deal · Negotiation · $184,000', when: 'in 6 days', owner: 'AW' },
    { date: 'MAR', day: '20', title: 'Halcyon onboarding — Milestone 2', meta: 'Project · 60% complete · Priya Nair', when: 'in 8 days', owner: 'PN' },
    { date: 'MAR', day: '22', title: 'Security review questionnaire', meta: 'Task · High priority · Marcus Reed', when: 'in 10 days', owner: 'MR' },
  ];
  const recent = [
    { icon: '📘', title: 'Q2 Renewal Playbook', path: 'Documents / Playbooks', when: '2 hr ago', href: '/documents' },
    { icon: '📈', title: 'Enterprise pipeline', path: 'Sales pipeline / Q1', when: '5 hr ago', href: '/pipeline' },
    { icon: '🏢', title: 'Halcyon Health', path: 'Companies / Customers', when: 'Yesterday', href: '/companies' },
  ];
  res.json({ stats, sales, funnel, tasks, meetings, activity, deadlines, recent });
});

/* ---------- activities / log ---------- */
app.post('/api/activities', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare('INSERT INTO activities (type,title,body,related_type,related_id,user_id,created_at) VALUES (?,?,?,?,?,?,?)')
    .run(b.type || 'Note', b.title || '', b.body || '', b.related_type || '', b.related_id || null, req.user.id, 'just now');
  res.json(db.prepare('SELECT * FROM activities WHERE id = ?').get(r.lastInsertRowid));
});

/* ---------- inbox ---------- */
app.get('/api/conversations', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM conversations ORDER BY position').all();
  res.json(rows);
});

app.get('/api/conversations/:id', auth, (req, res) => {
  const c = db.prepare('SELECT * FROM conversations WHERE id = ?').get(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  const messages = db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY position').all(c.id);
  res.json({ ...c, messages });
});

app.post('/api/conversations/:id/reply', auth, (req, res) => {
  const c = db.prepare('SELECT * FROM conversations WHERE id = ?').get(req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  const max = db.prepare('SELECT MAX(position) m FROM messages WHERE conversation_id = ?').get(c.id);
  db.prepare('INSERT INTO messages (conversation_id,sender,initials,time_label,body,internal,position) VALUES (?,?,?,?,?,?,?)')
    .run(c.id, req.user.name, req.user.initials, 'now', req.body?.body || '', req.body?.internal ? 1 : 0, (max.m ?? -1) + 1);
  db.prepare('UPDATE conversations SET unread = 0 WHERE id = ?').run(c.id);
  res.json({ ok: true });
});

app.post('/api/conversations/:id/read', auth, (req, res) => {
  db.prepare('UPDATE conversations SET unread = 0 WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});
app.post('/api/conversations/read-all', auth, (req, res) => {
  db.prepare('UPDATE conversations SET unread = 0').run();
  res.json({ ok: true });
});

/* ---------- notifications ---------- */
app.get('/api/notifications', auth, (req, res) => {
  res.json(db.prepare('SELECT * FROM notifications ORDER BY id').all());
});
app.post('/api/notifications/read-all', auth, (req, res) => {
  db.prepare('UPDATE notifications SET read = 1').run();
  res.json({ ok: true });
});

/* ---------- automations ---------- */
app.get('/api/automations', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM automations ORDER BY id').all().map(a => ({ ...a, config: parse(a.config, {}) }));
  res.json(rows);
});

app.get('/api/automations/:id', auth, (req, res) => {
  const a = db.prepare('SELECT * FROM automations WHERE id = ?').get(req.params.id);
  if (!a) return res.status(404).json({ error: 'Not found' });
  const runs = db.prepare('SELECT * FROM automation_runs WHERE automation_id = ? ORDER BY id DESC').all(a.id);
  res.json({ ...a, config: parse(a.config, {}), runs });
});

app.post('/api/automations', auth, (req, res) => {
  const b = req.body || {};
  const r = db.prepare('INSERT INTO automations (name,event_label,action_label,status,runs,last_run,health,config,version,edited_by,edited_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .run(b.name || 'New automation', b.event_label || 'Custom event', b.action_label || 'Custom action', 'Paused', 0, 'never', 'Draft', JSON.stringify(b.config || {}), 1, req.user.name, 'just now');
  res.json(db.prepare('SELECT * FROM automations WHERE id = ?').get(r.lastInsertRowid));
});

app.patch('/api/automations/:id', auth, (req, res) => {
  const a = db.prepare('SELECT * FROM automations WHERE id = ?').get(req.params.id);
  if (!a) return res.status(404).json({ error: 'Not found' });
  const merged = { ...a, ...req.body, id: a.id };
  const config = typeof merged.config === 'string' ? merged.config : JSON.stringify(merged.config || parse(a.config, {}));
  db.prepare('UPDATE automations SET name=?,status=?,health=?,config=?,version=?,edited_by=?,edited_at=? WHERE id=?')
    .run(merged.name, merged.status, merged.status === 'Active' ? 'Healthy' : merged.health, config, merged.version, req.user.name, 'just now', a.id);
  res.json(db.prepare('SELECT * FROM automations WHERE id = ?').get(a.id));
});

app.delete('/api/automations/:id', auth, (req, res) => {
  db.prepare('DELETE FROM automation_runs WHERE automation_id = ?').run(req.params.id);
  db.prepare('DELETE FROM automations WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

app.post('/api/automations/:id/test', auth, (req, res) => {
  const a = db.prepare('SELECT * FROM automations WHERE id = ?').get(req.params.id);
  if (!a) return res.status(404).json({ error: 'Not found' });
  const r = db.prepare('INSERT INTO automation_runs (automation_id,time,status,triggered_by,duration) VALUES (?,?,?,?,?)')
    .run(a.id, 'just now', 'Succeeded', 'Manual test', '0.4s');
  db.prepare('UPDATE automations SET runs = runs + 1, last_run = ? WHERE id = ?').run('just now', a.id);
  res.json({ ok: true, run: db.prepare('SELECT * FROM automation_runs WHERE id = ?').get(r.lastInsertRowid) });
});

/* ---------- settings ---------- */
app.get('/api/settings', auth, (req, res) => {
  res.json({
    profile: pubUser(getUserById.get(req.user.id)),
    workspace: { name: 'Northwind Studio', plan: 'Business plan', version: 'Trellis v2.4', seats: 12 },
    notifications: { deal_updates: true, mentions: true, task_reminders: true, weekly_digest: false },
  });
});

app.patch('/api/settings/profile', auth, (req, res) => {
  const allowed = ['name', 'phone', 'job_title', 'timezone', 'bio'];
  const u = getUserById.get(req.user.id);
  for (const k of allowed) if (k in req.body) u[k] = req.body[k];
  db.prepare('UPDATE users SET name=?, phone=?, job_title=?, timezone=?, bio=? WHERE id=?')
    .run(u.name, u.phone, u.job_title, u.timezone, u.bio, u.id);
  res.json({ profile: pubUser(getUserById.get(u.id)) });
});

/* ---------- search (command palette) ---------- */
app.get('/api/search', auth, (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  if (!q) return res.json({ records: [], actions: [] });
  const like = `%${q}%`;
  const records = [];
  for (const c of db.prepare('SELECT id,name FROM companies WHERE name LIKE ? LIMIT 4').all(like))
    records.push({ type: 'Company', title: c.name, subtitle: `Company · id ${c.id}`, href: `/companies/${c.id}` });
  for (const c of db.prepare('SELECT id,name FROM contacts WHERE name LIKE ? LIMIT 4').all(like))
    records.push({ type: 'Contact', title: c.name, subtitle: 'Contact', href: `/contacts/${c.id}` });
  for (const d of db.prepare('SELECT id,name,amount FROM deals WHERE name LIKE ? LIMIT 4').all(like))
    records.push({ type: 'Deal', title: d.name, subtitle: `Deal · $${Number(d.amount).toLocaleString()}`, href: `/deals/${d.id}` });
  for (const d of db.prepare('SELECT id,title FROM documents WHERE title LIKE ? LIMIT 3').all(like))
    records.push({ type: 'Documents', title: d.title, subtitle: 'Document', href: `/documents/${d.id}` });
  for (const l of db.prepare('SELECT id,name FROM leads WHERE name LIKE ? LIMIT 3').all(like))
    records.push({ type: 'Lead', title: l.name, subtitle: 'Lead', href: `/leads/${l.id}` });
  res.json({ records });
});

/* ---------- static client ---------- */
const dist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () => console.log(`Trellis CRM API listening on http://localhost:${PORT}`));
