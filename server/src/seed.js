import { openDb, createSchema } from './db.js';
import bcrypt from 'bcryptjs';

const db = openDb();
createSchema(db);

const existing = db.prepare('SELECT COUNT(*) c FROM users').get();
if (existing.c > 0) {
  console.log('Database already seeded.');
  process.exit(0);
}

const hash = bcrypt.hashSync('northwind', 10);

/* ---------------- users ---------------- */
const users = [
  ['Ada Whitfield', 'ada@northwind.studio', 'AW', 'Admin', 'Head of Revenue', 'RevOps, Sales', 'Active', '2 min ago'],
  ['Marcus Reed', 'marcus@northwind.studio', 'MR', 'Admin', 'Senior AE', 'Sales', 'Active', '12 min ago'],
  ['Priya Nair', 'priya@northwind.studio', 'PN', 'Member', 'SDR', 'Customer success', 'Active', '1 hour ago'],
  ['Tomas Lindqvist', 'tomas@northwind.studio', 'TL', 'Member', 'Solutions engineer', 'Solutions', 'Active', '3 hours ago'],
  ['Grace Whitmore', 'grace@northwind.studio', 'GW', 'Member', 'AE', 'Sales', 'Active', 'Yesterday'],
  ['Hana Sato', 'hana@northwind.studio', 'HS', 'Member', 'Support', 'Support', 'Active', 'Yesterday'],
  ['Mei Lin', 'mei@northwind.studio', 'ML', 'Member', 'Marketing', 'Marketing', 'Paused', '12 days ago'],
  ['Lucas Moreau', 'lucas@partner.io', 'LM', 'Guest', 'Partner', 'Partners', 'Active', '2 days ago'],
  ['Omar Haddad', 'omar@northwind.studio', 'OH', 'Member', 'Finance', 'Finance', 'Active', '5 days ago'],
  ['Sefa Aslan', 'sefa@northwind.studio', 'SA', 'Guest', 'Contractor', 'Contractor', 'Active', '5 days ago'],
  ['Astrid Berg', 'astrid@northwind.studio', 'AB', 'Member', 'Customer success', 'Customer success', 'Active', '3 days ago'],
];
const insUser = db.prepare('INSERT INTO users (name,email,password_hash,initials,role,job_title,teams,status,last_active,is_guest) VALUES (?,?,?,?,?,?,?,?,?,?)');
const uid = {};
for (const u of users) {
  const r = insUser.run(u[0], u[1], hash, u[2], u[3], u[4], u[5], u[6], u[7], u[3] === 'Guest' ? 1 : 0);
  uid[u[0]] = r.lastInsertRowid;
}

/* ---------------- companies ---------------- */
const companies = [
  ['Halcyon Health', 'halcyonhealth.com', 'Healthcare', 620, '$84M', 'Ada Whitfield', 'Active', '500 Harrison St, San Francisco, CA', 'San Francisco, CA', '$124K', 0, '', '92% of 480', '', 0, '2015', 'Platform, Clinical', 'Mar 22, 2025', '24 months', 'Net 30', ''],
  ['Meridian Labs', 'meridianlabs.com', 'Biotech', 480, '$62M', 'Ada Whitfield', 'Customer', '88 Howard St, San Francisco, CA', 'San Francisco, CA', '$412K', 82, '+6 vs last quarter', '92% of 480', '3 open · 1 escalated', 48, '2016', 'Platform, RevOps', 'Mar 28, 2025', '24 months', 'Net 30', 'Customer · 4 years'],
  ['Kestrel Logistics', 'kestrellogistics.com', 'Logistics', 1200, '', 'Tomas Lindqvist', 'Active', '', 'Gothenburg', '$72K', 0, '', '', '', 0, '', '', 'Mar 27, 2025', '', '', ''],
  ['Arcadia Group', 'arcadiagroup.com', 'Retail', 480, '', 'Ada Whitfield', 'New', '', '', '$54K', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Lumen Retail', 'lumenretail.com', 'Retail', 900, '', 'Marcus Reed', 'Customer', '', '', '$61K', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Northwind Studio', 'northwind.studio', 'Design', 45, '', 'Ada Whitfield', 'Customer', '', '', '$48K', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Brightline Media', 'brightline.media', 'Media', 150, '', 'Priya Nair', 'Active', '214 Harrison Street, San Francisco, CA', '', '$86K', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Cobalt Systems', 'cobaltsystems.io', 'Software', 220, '', 'Tomas Lindqvist', 'At risk', '', '', '$32K', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Fieldstone Foods', 'fieldstonefoods.com', 'Food & beverage', 760, '', 'Marcus Reed', 'New', '', '', '$44K', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Ridgeway Partners', 'ridgeway.co', 'Consulting', 210, '', 'Marcus Reed', 'Prospect', '', '', '$38K', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Atlas Bio', 'atlasbio.com', 'Biotech', 380, '', 'Ada Whitfield', 'Active', '', '', '$54K', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Seabright', 'seabright.io', 'SaaS', 120, '', 'Tomas Lindqvist', 'Active', '', '', '$46K', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Nordvik Supply', 'nordvik.com', 'Logistics', 240, '', 'Priya Nair', 'Prospect', '', 'Gothenburg', '', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Vantage Works', 'vantageworks.com', 'Facilities', 300, '', 'Tomas Lindqvist', 'Prospect', '', '', '', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Baltic Haulage', 'baltichaulage.eu', 'Logistics', 180, '', 'Priya Nair', 'Prospect', '', '', '', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Norrland Freight', 'norrlandfreight.se', 'Logistics', 210, '', 'Priya Nair', 'Prospect', '', '', '', 0, '', '', '', 0, '', '', '', '', '', ''],
  ['Costa Logistics', 'costalogistics.com', 'Logistics', 120, '', 'Priya Nair', 'Prospect', '', '', '', 0, '', '', '', 0, '', '', '', '', '', ''],
];
const insCo = db.prepare(`INSERT INTO companies (name,domain,industry,employees,annual_revenue,owner_id,lifecycle,address,city,arr,health_score,health_delta,seat_usage,open_tickets,nps,founded,teams,renewal_date,contract,payment_terms,lifecycle_years) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
const cid = {};
companies.forEach((c, i) => {
  const r = insCo.run(c[0], c[1], c[2], c[3], c[4], uid[c[5]] || uid['Ada Whitfield'], c[6], c[7], c[8], c[9], c[10], c[11], c[12], c[13], c[14], c[15], c[16], c[17], c[18], c[19], c[20]);
  cid[c[0]] = r.lastInsertRowid;
});

/* ---------------- contacts ---------------- */
const contacts = [
  ['Priya Nair', 'priya.nair@halcyonhealth.com', '+1 (415) 555-0134', 'Halcyon Health', 'Ada Whitfield', 'VP Operations', 'Conference · HLTH', 'Jan 14, 2024', '3 days ago', 'Call', 'San Francisco, CA', ['Champion', 'Decision maker', 'Enterprise', 'Security review'], 1, 1],
  ['Daniel Okafor', 'd.okafor@meridianlabs.com', '', 'Meridian Labs', 'Marcus Reed', 'Head of Revenue Ops', 'Referral', 'Nov 02, 2023', '1 day ago', 'Email', 'San Francisco, CA', ['Champion', 'Enterprise'], 1, 1],
  ['Sofia Bergström', 'sofia@kestrellogistics.com', '', 'Kestrel Logistics', 'Tomas Lindqvist', 'COO', 'Website', 'Dec 11, 2023', '5 days ago', 'Email', 'Gothenburg', ['Enterprise'], 0, 1],
  ['Elliot Chen', 'elliot.chen@arcadiagroup.com', '', 'Arcadia Group', 'Ada Whitfield', 'Head of Retail', 'Outbound', 'Feb 20, 2024', '2 days ago', 'Email', 'New York, NY', [], 0, 0],
  ['Amara Diallo', 'amara@lumenretail.com', '', 'Lumen Retail', 'Marcus Reed', 'VP Digital', 'Partner', 'Oct 30, 2023', '1 week ago', 'Call', 'Chicago, IL', ['Decision maker'], 0, 0],
  ['Hana Sato', 'hana.sato@brightline.media', '', 'Brightline Media', 'Tomas Lindqvist', 'Managing Partner', 'Event', 'Jan 25, 2024', '4 days ago', 'Meeting', 'Tokyo', [], 0, 0],
  ['Lucas Moreau', 'lucas@cobaltsystems.io', '', 'Cobalt Systems', 'Ada Whitfield', 'CTO', 'Inbound', 'Feb 05, 2024', '2 weeks ago', 'Email', 'Lyon', [], 0, 0],
  ['Isabel Ruiz', 'isabel@fieldstonefoods.com', '', 'Fieldstone Foods', 'Marcus Reed', 'Ops Director', 'Website', 'Feb 28, 2024', '6 days ago', 'Email', 'Madrid', [], 0, 0],
  ['Noah Fischer', 'noah@vantageworks.com', '', 'Vantage Works', 'Tomas Lindqvist', 'Operations lead', 'Outbound', 'Mar 01, 2024', '3 days ago', 'Call', 'Berlin', [], 0, 0],
  ['Mei Lin', 'mei.lin@atlasbio.com', '', 'Atlas Bio', 'Ada Whitfield', 'Lab Director', 'Conference', 'Feb 12, 2024', '8 days ago', 'Email', 'Boston, MA', [], 0, 0],
  ['Omar Haddad', 'omar@ridgeway.co', '', 'Ridgeway Partners', 'Marcus Reed', 'Partner', 'Referral', 'Jan 30, 2024', '1 day ago', 'Call', 'London', [], 0, 0],
  ['Grace Whitmore', 'grace@seabright.io', '', 'Seabright', 'Tomas Lindqvist', 'Founder', 'Inbound', 'Mar 03, 2024', '4 days ago', 'Email', 'Austin, TX', [], 0, 0],
  ['Elena Marsh', 'elena.marsh@meridianlabs.com', '', 'Meridian Labs', 'Ada Whitfield', 'Chief Financial Officer', 'Customer referral', 'Aug 2023', '1 day ago', 'Email', 'San Francisco, CA', ['Finance', 'Enterprise'], 0, 1],
  ['Jonas Weber', 'jonas.weber@nordvik.com', '+46 70 214 88 03', 'Nordvik Supply', 'Priya Nair', 'VP Operations', 'Inbound form · Demo', 'Mar 08, 2025', '2 days ago', 'Email', 'Gothenburg', [], 0, 0],
];
const insCo2 = db.prepare(`INSERT INTO contacts (name,email,phone,company_id,owner_id,job_title,lead_source,created_at,last_contacted,last_contacted_via,city,tags,champion,enterprise) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
const ctid = {};
for (const c of contacts) {
  const r = insCo2.run(c[0], c[1], c[2], cid[c[3]], uid[c[4]], c[5], c[6], c[7], c[8], c[9], c[10], JSON.stringify(c[11]), c[12], c[13]);
  ctid[c[0]] = r.lastInsertRowid;
}

/* ---------------- deals ---------------- */
const deals = [
  ['Meridian Labs — Platform renewal', 'Meridian Labs', 'Daniel Okafor', 'Negotiation', 148000, 75, 'Marcus Reed', 'Mar 28, 2025', 'Renewal', 'Customer success', 'CFO walkthrough', '24 months', 'Enterprise pipeline', 1, 'Renewal of the platform agreement with capped seat true-up at 10% for 24 months.'],
  ['Halcyon Health — 240 seats', 'Halcyon Health', 'Priya Nair', 'Proposal', 96400, 60, 'Ada Whitfield', 'Mar 22, 2025', 'Expansion', 'Conference · HLTH', 'Security questionnaire', '24 months', 'Enterprise pipeline', 1, ''],
  ['Kestrel Logistics — Annual', 'Kestrel Logistics', 'Sofia Bergström', 'Qualified', 72500, 40, 'Tomas Lindqvist', 'Apr 05, 2025', 'New business', 'Website', 'Proposal draft', '12 months', 'Enterprise pipeline', 0, ''],
  ['Northwind Studio — Expansion', 'Northwind Studio', 'Grace Whitmore', 'Won', 54000, 100, 'Priya Nair', 'Closed', 'Expansion', 'Partner', 'Kickoff scheduled', '12 months', 'Enterprise pipeline', 0, ''],
  ['Lumen Retail — Expansion', 'Lumen Retail', 'Amara Diallo', 'Negotiation', 48000, 70, 'Marcus Reed', 'Apr 19, 2025', 'Expansion', 'Partner', 'Legal review', '12 months', 'Enterprise pipeline', 0, ''],
  ['Ridgeway Partners — Annual', 'Ridgeway Partners', 'Omar Haddad', 'Proposal', 64000, 60, 'Marcus Reed', 'Apr 22, 2025', 'New business', 'Referral', 'Procurement review', '12 months', 'Enterprise pipeline', 0, ''],
  ['Arcadia Group — Pilot', 'Arcadia Group', 'Elliot Chen', 'Proposal', 36000, 55, 'Ada Whitfield', 'Apr 30, 2025', 'Pilot', 'Outbound', 'Pilot scope sign-off', '6 months', 'Enterprise pipeline', 0, ''],
  ['Brightline Media — Retainer', 'Brightline Media', 'Hana Sato', 'Qualified', 42000, 35, 'Tomas Lindqvist', 'May 08, 2025', 'Retainer', 'Event', 'Scope workshop', '12 months', 'Enterprise pipeline', 0, ''],
  ['Cobalt Systems — Pilot', 'Cobalt Systems', 'Lucas Moreau', 'Lost', 28000, 0, 'Priya Nair', 'Closed', 'Pilot', 'Inbound', '', '6 months', 'Enterprise pipeline', 0, ''],
  ['Fieldstone Foods — Annual', 'Fieldstone Foods', 'Isabel Ruiz', 'Proposal', 46000, 55, 'Priya Nair', 'May 02, 2025', 'New business', 'Website', 'Security review', '12 months', 'Enterprise pipeline', 0, ''],
  ['Atlas Bio — 120 seats', 'Atlas Bio', 'Mei Lin', 'Negotiation', 84000, 65, 'Tomas Lindqvist', 'Apr 26, 2025', 'New business', 'Conference', 'Procurement sign-off', '24 months', 'Enterprise pipeline', 0, ''],
  ['Seabright — Team', 'Seabright', 'Grace Whitmore', 'Qualified', 32000, 40, 'Ada Whitfield', 'May 15, 2025', 'New business', 'Inbound', 'Trial review', '12 months', 'Enterprise pipeline', 0, ''],
  ['Halcyon — Analytics add-on', 'Halcyon Health', 'Priya Nair', 'Discovery', 28000, 60, 'Priya Nair', 'Mar 30, 2025', 'Expansion', 'Conference · HLTH', 'Analytics demo', '12 months', 'Enterprise pipeline', 0, ''],
  ['Meridian Labs — Seat expansion', 'Meridian Labs', 'Daniel Okafor', 'Qualified', 42000, 40, 'Marcus Reed', 'Apr 30, 2025', 'Expansion', 'Customer success', 'Seat true-up model', '12 months', 'Enterprise pipeline', 0, ''],
  ['Northwind Studio — Annual', 'Northwind Studio', 'Ada Whitfield', 'Won', 48500, 100, 'Ada Whitfield', 'Closed', 'Renewal', 'Partner', '', '24 months', 'Enterprise pipeline', 0, ''],
  ['Brightline Retainer', 'Brightline Media', 'Hana Sato', 'Won', 32000, 100, 'Hana Sato', 'Closed', 'Retainer', 'Event', '', '12 months', 'Enterprise pipeline', 0, ''],
  ['Meridian Labs — Platform', 'Meridian Labs', 'Daniel Okafor', 'Proposal', 184000, 65, 'Daniel Okafor', 'Mar 18, 2025', 'Renewal', 'Customer success', 'Countersign', '24 months', 'Enterprise pipeline', 0, ''],
  ['Lumen Retail — Expansion deal', 'Lumen Retail', 'Amara Diallo', 'Proposal', 61000, 55, 'Amara Diallo', 'Mar 09, 2025', 'Expansion', 'Partner', 'Legal', '12 months', 'Enterprise pipeline', 0, ''],
  ['Halcyon — Analytics', 'Halcyon Health', 'Priya Nair', 'Negotiation', 28000, 70, 'Priya Nair', 'Mar 16, 2025', 'Expansion', 'Conference · HLTH', 'Countersign date', '12 months', 'Enterprise pipeline', 0, ''],
  ['Arcadia Group — Pipeline', 'Arcadia Group', 'Elliot Chen', 'New Lead', 54000, 25, 'Elliot Chen', '', 'Pilot', 'Outbound', 'Discovery call', '6 months', 'Enterprise pipeline', 0, ''],
  ['Brightline Media — Pipeline', 'Brightline Media', 'Hana Sato', 'New Lead', 86000, 15, 'Hana Sato', '', 'Retainer', 'Event', 'Qualify budget', '12 months', 'Enterprise pipeline', 0, ''],
  ['Seabright — New', 'Seabright', 'Grace Whitmore', 'New Lead', 46000, 20, 'Grace Whitmore', '', 'New business', 'Inbound', 'Intro call', '12 months', 'Enterprise pipeline', 0, ''],
  ['Kestrel — Contacted', 'Kestrel Logistics', 'Sofia Bergström', 'Contacted', 72000, 30, 'Sofia Bergström', '', 'New business', 'Website', 'Follow-up', '12 months', 'Enterprise pipeline', 0, ''],
  ['Fieldstone — Contacted', 'Fieldstone Foods', 'Isabel Ruiz', 'Contacted', 44000, 20, 'Isabel Ruiz', '', 'New business', 'Website', 'Discovery', '12 months', 'Enterprise pipeline', 0, ''],
  ['Atlas Bio — Qualified', 'Atlas Bio', 'Mei Lin', 'Qualified', 54000, 45, 'Mei Lin', '', 'New business', 'Conference', 'Technical review', '24 months', 'Enterprise pipeline', 0, ''],
  ['Cobalt — Qualified', 'Cobalt Systems', 'Lucas Moreau', 'Qualified', 32000, 35, 'Lucas Moreau', '', 'Pilot', 'Inbound', 'Scope', '6 months', 'Enterprise pipeline', 0, ''],
  ['Ridgeway — Negotiation', 'Ridgeway Partners', 'Omar Haddad', 'Negotiation', 38000, 60, 'Omar Haddad', '', 'New business', 'Referral', 'Pricing call', '12 months', 'Enterprise pipeline', 0, ''],
  ['Cobalt Pilot', 'Cobalt Systems', 'Lucas Moreau', 'Lost', 18000, 0, 'Lucas Moreau', '', 'Pilot', 'Inbound', '', '6 months', 'Enterprise pipeline', 0, ''],
];
const insDeal = db.prepare(`INSERT INTO deals (name,company_id,stage,amount,probability,owner_id,close_date,deal_type,lead_source,next_step,contract_term,pipeline,is_hot,description) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
const did = {};
for (const d of deals) {
  const r = insDeal.run(d[0], cid[d[1]], d[3], d[4], d[5], uid[d[6]], d[7], d[8], d[9], d[10], d[11], d[12], d[13], d[14]);
  did[d[0]] = r.lastInsertRowid;
}
// fix contact_id links for deals where a contact name matched
const linkDeal = db.prepare('UPDATE deals SET contact_id=(SELECT id FROM contacts WHERE name=?) WHERE id=?');
for (const d of deals) {
  if (ctid[d[2]]) linkDeal.run(d[2], did[d[0]]);
}
// Meridian deal contact is Daniel Okafor
db.prepare("UPDATE deals SET contact_id=(SELECT id FROM contacts WHERE name='Daniel Okafor') WHERE name='Meridian Labs — Platform renewal'").run();

/* line items for Meridian renewal */
const insLi = db.prepare('INSERT INTO line_items (deal_id,product,qty,unit) VALUES (?,?,?,?)');
insLi.run(did['Meridian Labs — Platform renewal'], 'Lattice Platform — Business', 240, 540);
insLi.run(did['Meridian Labs — Platform renewal'], 'Analytics add-on', 1, 12000);
insLi.run(did['Meridian Labs — Platform renewal'], 'Onboarding & migration', 1, 6400);

/* ---------------- leads ---------------- */
const leads = [
  ['Jonas Weber', 'Cobalt Systems', 'jonas@cobaltsystems.io', 'Website', 'Tomas Lindqvist', 'New', 84, 'Today', 4],
  ['Ava Lindberg', 'Brightline Media', 'ava@brightline.media', 'Event', 'Priya Nair', 'New', 78, 'Tomorrow', 4],
  ['Rafael Costa', 'Ridgeway Partners', 'rafael@ridgeway.co', 'Referral', 'Marcus Reed', 'Contacted', 74, 'Today', 5],
  ['Nina Petrova', 'Atlas Bio', 'nina@atlasbio.com', 'Outbound', 'Ada Whitfield', 'Qualified', 71, 'Mar 14', 5],
  ['Theo Marchand', 'Seabright', 'theo@seabright.io', 'Website', 'Tomas Lindqvist', 'New', 67, 'Mar 15', 5],
  ['Maya Rossi', 'Fieldstone Foods', 'maya@fieldstonefoods.com', 'Partner', 'Marcus Reed', 'Contacted', 61, 'Mar 16', 6],
  ['Samir Khan', 'Arcadia Group', 'samir@arcadiagroup.com', 'Conference', 'Ada Whitfield', 'Qualified', 58, 'Mar 18', 6],
  ['Lena Hoffmann', 'Kestrel Logistics', 'lena@kestrellogistics.com', 'Website', 'Tomas Lindqvist', 'New', 52, 'Mar 18', 6],
  ['Oscar Nilsson', 'Lumen Retail', 'oscar@lumenretail.com', 'Outbound', 'Marcus Reed', 'Unqualified', 46, '—', 7],
  ['Ivy Chen', 'Meridian Labs', 'ivy@meridianlabs.com', 'Referral', 'Priya Nair', 'Qualified', 89, 'Today', 3],
];
const insLead = db.prepare(`INSERT INTO leads (name,company,email,source,owner_id,status,score,follow_up,fit,engagement,intent,notes,qualification) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
const lid = {};
const qualJonas = JSON.stringify({
  Budget: { detail: '$40–60k approved for Q2', state: 'Confirmed' },
  Authority: { detail: 'Economic buyer · VP Operations', state: 'Confirmed' },
  Need: { detail: 'Replacing three spreadsheets', state: 'Confirmed' },
  Timeline: { detail: '"Before summer" — no date locked', state: 'Partial' },
});
for (const l of leads) {
  const fit = Math.min(99, l[6] + 4), eng = l[6] - 10, intent = l[6] + 7;
  const r = insLead.run(l[0], l[1], l[2], l[3], uid[l[4]], l[5], l[6], l[7], fit, eng, intent, '', l[0] === 'Jonas Weber' ? qualJonas : '{}');
  lid[l[0]] = r.lastInsertRowid;
}
db.prepare(`UPDATE leads SET email='jonas.weber@nordvik.com', phone='+46 70 214 88 03', company='Nordvik Supply', job_title='VP Operations', source='Inbound form · Demo', notes='Asked about warehouse throughput reporting in the demo form.', last_touch='2 days ago · email' WHERE name='Jonas Weber'`).run();

/* ---------------- tasks ---------------- */
const tasks = [
  ['Send security questionnaire', 'Halcyon Health', 'Ada Whitfield', 'Yesterday', '5:00 PM', 'High', 'Open', 'Halcyon renewal', ['Security', 'Renewal'], 'Send the completed vendor security questionnaire to Priya before the renewal call. Include SOC 2 report and the latest pen-test summary.', 'Marcus Reed', 'Mar 04'],
  ['Review renewal proposal', 'Meridian Labs', 'Ada Whitfield', 'Today', '4:30 PM', 'High', 'Open', 'Meridian renewal', ['Proposal'], '', 'Ada Whitfield', 'Mar 10'],
  ['Follow up with Kestrel intro', 'Kestrel Logistics', 'Ada Whitfield', 'Today', '5:00 PM', 'Medium', 'Open', '', ['Follow-up'], '', 'Ada Whitfield', 'Mar 10'],
  ['Prep onboarding kickoff', 'Northwind Studio', 'Ada Whitfield', 'Today', '6:00 PM', 'Low', 'Open', '', ['Onboarding'], '', 'Ada Whitfield', 'Mar 11'],
  ['Send Q2 proposal', 'Brightline Media', 'Ada Whitfield', 'Today', '', 'Medium', 'Open', '', ['Proposal'], '', 'Ada Whitfield', 'Mar 11'],
  ['Draft investor update', 'Internal ops', 'Ada Whitfield', 'Tomorrow', '', 'Medium', 'Open', '', ['Finance'], '', 'Ada Whitfield', 'Mar 11'],
  ['Security review sync', 'Halcyon Health', 'Ada Whitfield', 'Tomorrow', '11:00 AM', 'High', 'Open', 'Halcyon renewal', ['Security'], '', 'Marcus Reed', 'Mar 11'],
  ['Renewal forecast review', 'Revenue ops', 'Ada Whitfield', 'Thu', '', 'Low', 'Open', '', ['Forecast'], '', 'Ada Whitfield', 'Mar 08'],
  ['1:1 with Marcus', 'Internal ops', 'Ada Whitfield', 'Fri', '', 'Medium', 'Open', '', ['Team'], '', 'Ada Whitfield', 'Mar 08'],
  ['Update pipeline stages', 'Enterprise pipeline', 'Ada Whitfield', 'Fri', '', 'Low', 'Open', '', ['Pipeline'], '', 'Ada Whitfield', 'Mar 09'],
  ['Log call notes — Priya Nair', 'Halcyon Health', 'Ada Whitfield', '', '', 'Low', 'Completed', '', ['Notes'], '', 'Ada Whitfield', 'Mar 12'],
  ['Update lead scoring rules', 'Revenue ops', 'Ada Whitfield', '', '', 'Low', 'Completed', '', ['Scoring'], '', 'Ada Whitfield', 'Mar 12'],
];
const insTask = db.prepare(`INSERT INTO tasks (title,context,assignee_id,due_date,due_time,priority,status,project_id,labels,description,created_by,created_at,completed_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
const tid = {};
for (const t of tasks) {
  const r = insTask.run(t[0], t[1], uid[t[2]], t[3], t[4], t[5], t[6], null, JSON.stringify(t[8]), t[9], t[10], t[11], t[6] === 'Completed' ? '9:12 AM' : '');
  tid[t[0]] = r.lastInsertRowid;
}
db.prepare(`UPDATE tasks SET completed_at='9:12 AM' WHERE title='Log call notes — Priya Nair'`).run();
db.prepare(`UPDATE tasks SET completed_at='8:40 AM' WHERE title='Update lead scoring rules'`).run();
// link task to Halcyon renewal project below after projects insert

const insSub = db.prepare('INSERT INTO subtasks (task_id,title,done) VALUES (?,?,?)');
insSub.run(tid['Send security questionnaire'], 'Attach SOC 2 report', 1);
insSub.run(tid['Send security questionnaire'], 'Complete vendor form', 1);
insSub.run(tid['Send security questionnaire'], 'Get legal sign-off', 0);
const insAtt = db.prepare('INSERT INTO attachments (task_id,name,size) VALUES (?,?,?)');
insAtt.run(tid['Send security questionnaire'], 'SOC2-Report-2024.pdf', '2.4 MB');
insAtt.run(tid['Send security questionnaire'], 'pen-test-summary.pdf', '840 KB');

/* ---------------- projects ---------------- */
const projects = [
  ['Meridian renewal onboarding', 'Meridian Labs', 'On track', 72, 'Ada Whitfield', ['Marcus Reed', 'Ada Whitfield', 'Tomas Lindqvist'], 18, 25, '12 Apr', 1],
  ['Halcyon 240-seat rollout', 'Halcyon Health', 'At risk', 45, 'Ada Whitfield', ['Ada Whitfield', 'Priya Nair'], 9, 20, '30 Apr', 1],
  ['Kestrel annual migration', 'Kestrel Logistics', 'On track', 88, 'Tomas Lindqvist', ['Tomas Lindqvist', 'Priya Nair'], 21, 24, '05 Apr', 1],
  ['Q2 renewal playbook', 'Internal · RevOps', 'On track', 60, 'Ada Whitfield', ['Ada Whitfield', 'Marcus Reed'], 12, 20, '18 Apr', 1],
  ['Northwind workspace setup', 'Northwind Studio', 'Planning', 20, 'Priya Nair', ['Priya Nair'], 4, 18, '20 May', 1],
  ['Arcadia pilot launch', 'Arcadia Group', 'At risk', 35, 'Marcus Reed', ['Marcus Reed', 'Ada Whitfield'], 6, 16, '26 Apr', 1],
  ['Enterprise data cleanup', 'Internal · Operations', 'Planning', 40, 'Tomas Lindqvist', ['Tomas Lindqvist', 'Marcus Reed'], 11, 28, '15 Apr', 1],
  ['Brightline retainer kickoff', 'Brightline Media', 'Planning', 15, 'Ada Whitfield', ['Ada Whitfield'], 3, 14, '02 Jun', 1],
  ['Lumen expansion project', 'Lumen Retail', 'Done', 100, 'Marcus Reed', ['Marcus Reed', 'Tomas Lindqvist'], 14, 14, '28 Mar', 1],
];
const insProj = db.prepare(`INSERT INTO projects (name,client,status,progress,owner_id,members,tasks_done,tasks_total,due_date) VALUES (?,?,?,?,?,?,?,?,?)`);
const pid = {};
for (const p of projects) {
  const r = insProj.run(p[0], p[1], p[2], p[3], uid[p[4]], JSON.stringify(p[5]), p[6], p[7], p[8]);
  pid[p[0]] = r.lastInsertRowid;
}
db.prepare(`UPDATE tasks SET project_id=${pid['Meridian renewal onboarding']} WHERE title='Send security questionnaire' OR title='Security review sync'`).run();

const ptasks = [
  ['To do', 'Legal', 'Send CFO agenda', 'Marcus Reed', 2, 'Tomorrow'],
  ['To do', 'Pricing', 'Confirm seat true-up model', 'Ada Whitfield', 1, '08 Apr'],
  ['To do', 'Docs', 'Draft onboarding plan', 'Tomas Lindqvist', 3, '10 Apr'],
  ['To do', 'Legal', 'Schedule legal kickoff', 'Ada Whitfield', 0, '11 Apr'],
  ['To do', 'Docs', 'Collect CFO questions', 'Tomas Lindqvist', 1, '09 Apr'],
  ['To do', 'Finance', 'Set invoicing schedule', 'Marcus Reed', 2, '12 Apr'],
  ['To do', 'Security', 'Confirm workspace SSO', 'Ada Whitfield', 0, '14 Apr'],
  ['In progress', 'Contract', 'Countersign addendum v3', 'Ada Whitfield', 4, 'Today'],
  ['In progress', 'Forecast', 'Update pipeline + forecast', 'Marcus Reed', 2, '09 Apr'],
  ['In progress', 'Data', 'Prepare QBR data pull', 'Tomas Lindqvist', 1, '10 Apr'],
  ['In progress', 'Data', 'Review seat usage report', 'Marcus Reed', 3, '09 Apr'],
  ['In progress', 'Docs', 'Prepare exec summary', 'Ada Whitfield', 1, '11 Apr'],
  ['In review', 'Security', 'Security review summary', 'Tomas Lindqvist', 5, 'Today'],
  ['In review', 'Pricing', 'Pricing comparison sheet', 'Ada Whitfield', 2, '08 Apr'],
  ['In review', 'Legal', 'Addendum redlines', 'Ada Whitfield', 2, 'Today'],
  ['In review', 'Docs', 'Onboarding checklist v2', 'Tomas Lindqvist', 0, '09 Apr'],
  ['In review', 'Docs', 'Success plan draft', 'Marcus Reed', 1, '12 Apr'],
  ['Done', 'Contract', 'Platform addendum drafted', 'Ada Whitfield', 1, '28 Mar'],
  ['Done', 'Intro', 'CFO intro call', 'Marcus Reed', 0, '26 Mar'],
  ['Done', 'Data', 'Usage report exported', 'Tomas Lindqvist', 2, '25 Mar'],
  ['Done', 'Setup', 'Renewal playbook created', 'Ada Whitfield', 0, '04 Mar'],
  ['Done', 'Setup', 'Workspace audit complete', 'Tomas Lindqvist', 1, '20 Mar'],
  ['Done', 'Pricing', 'Pricing approved internally', 'Ada Whitfield', 0, '18 Mar'],
  ['Done', 'Research', 'Stakeholder map built', 'Marcus Reed', 2, '12 Mar'],
];
const insPT = db.prepare('INSERT INTO project_tasks (project_id,section,title,assignee_id,comments,due_date,status,position) VALUES (?,?,?,?,?,?,?,?)');
let pos = 0;
for (const t of ptasks) {
  insPT.run(pid['Meridian renewal onboarding'], t[1], t[2], uid[t[3]], t[4], t[5], t[6] === 'Done' ? 'done' : t[6] === 'In progress' ? 'in_progress' : t[6] === 'In review' ? 'in_review' : 'todo', pos++);
}

const insMs = db.prepare('INSERT INTO milestones (project_id,name,owner_id,due,status) VALUES (?,?,?,?,?)');
insMs.run(pid['Meridian renewal onboarding'], 'Signature review', 'Marcus Reed', '12 Apr', 'On track');
insMs.run(pid['Halcyon 240-seat rollout'], 'Security sign-off', 'Ada Whitfield', '30 Apr', 'At risk');
insMs.run(pid['Kestrel annual migration'], 'Data import cutover', 'Tomas Lindqvist', '05 Apr', 'On track');
insMs.run(pid['Q2 renewal playbook'], 'Playbook v2 review', 'Ada Whitfield', '18 Apr', 'On track');
insMs.run(pid['Arcadia pilot launch'], 'Pilot scope sign-off', 'Marcus Reed', '26 Apr', 'Planning');

/* ---------------- events ---------------- */
const events = [
  ['Q1 pipeline review', '2025-03-03', '10:00', 'Meetings', '', 'Google Meet'],
  ['Meridian renewal call', '2025-03-03', '14:00', 'Meetings', 'Google Meet'],
  ['Halcyon security sync', '2025-03-04', '11:30', 'Meetings', 'Google Meet'],
  ['Kestrel proposal due', '2025-03-06', '', 'Tasks'],
  ['Northwind onboarding', '2025-03-10', '', 'Milestones'],
  ['Sales standup', '2025-03-11', '09:00', 'Meetings', 'Google Meet'],
  ['Halcyon QBR', '2025-03-12', '14:00', 'Meetings', 'Google Meet'],
  ['Send Q2 proposal', '2025-03-12', '', 'Tasks'],
  ['Arcadia demo', '2025-03-13', '15:00', 'Meetings', 'Google Meet'],
  ['Lumen close date', '2025-03-14', '', 'Deal close dates'],
  ['Brightline review', '2025-03-17', '10:00', 'Meetings', 'Google Meet'],
  ['Meridian close date', '2025-03-18', '', 'Deal close dates'],
  ['Security questionnaire due', '2025-03-19', '', 'Tasks'],
  ['Onboarding milestone 2', '2025-03-20', '', 'Milestones'],
  ['Team offsite', '2025-03-21', '', 'Meetings'],
  ['Pipeline review', '2025-03-24', '10:00', 'Meetings', 'Google Meet'],
  ['Atlas Bio demo', '2025-03-25', '13:00', 'Meetings', 'Google Meet'],
  ['Kestrel close date', '2025-03-27', '', 'Deal close dates'],
  ['Renewal forecast', '2025-03-28', '', 'Meetings'],
  ['Q1 close', '2025-03-31', '', 'Meetings'],
  ['Q1 pipeline review', '2025-04-02', '10:00', 'Meetings', 'Google Meet'],
];
const insEv = db.prepare('INSERT INTO events (title,date,time,calendar,location,attendees,color) VALUES (?,?,?,?,?,?,?)');
for (const e of events) {
  const color = e[3] === 'Deal close dates' ? 'orange' : 'blue';
  insEv.run(e[0], e[1], e[2], e[3], e[4] || '', '[]', color);
}

/* ---------------- documents ---------------- */
const playbookContent = JSON.stringify({
  intro: 'Renewals start 90 days before term end. This playbook covers the sequence, the data to pull, and the pricing conversation for every enterprise renewal this quarter.',
  meta: 'Owner: Ada Whitfield — Review this playbook every quarter with the revenue team. 4 pages link here — update the source, not the copies.',
  sections: [
    {
      title: '1. 90 days before term end',
      body: 'Confirm the champion is still in role, review adoption against the original success plan, and book the executive check-in before pricing is discussed.',
      todos: ['Pull the last 6 months of usage from Meridian', 'Send the value summary to Priya Nair', 'Book executive check-in with the COO'],
    },
    {
      title: '2. Usage review',
      body: '',
      table: {
        head: ['Account', 'Seats', 'Active users', 'Health'],
        rows: [
          ['Halcyon Health', '240', '212', 'Strong'],
          ['Meridian Labs', '180', '171', 'Strong'],
          ['Kestrel Logistics', '96', '64', 'At risk'],
        ],
      },
    },
    {
      title: '3. The pricing conversation',
      body: 'Anchor on expansion, not discount. Lead with the seats added since onboarding and the modules the team now depends on. Escalate any ask above 12% to the sales manager.',
    },
  ],
  linked: {
    title: 'Renewals',
    subtitle: 'Linked view',
    rows: [
      ['Halcyon Health — 240 seats', 'Negotiation', '$96,400', 'Mar 22'],
      ['Meridian Labs — Platform', 'Proposal', '$184,000', 'Mar 18'],
      ['Kestrel Logistics — Annual', 'Qualified', '$72,000', 'Mar 27'],
    ],
  },
});
const docsMeta = [
  ['Q2 Renewal Playbook', '📘', 'Private', '2 hr ago', '12 min read', playbookContent],
  ['Sales playbook', '📗', 'Private', '1 day ago', ''],
  ['Customer onboarding', '📗', 'Private', '3 days ago', ''],
  ['Discovery questions', '📄', 'Private', '1 week ago', ''],
  ['Meeting notes', '📄', 'Private', '1 week ago', ''],
  ['Product specs', '🛠', 'Teamspace', '2 days ago', ''],
  ['Q1 roadmap', '🗓', 'Teamspace', '5 days ago', ''],
  ['Brand guidelines', '🎨', 'Teamspace', '2 weeks ago', ''],
  ['Renewal forecast — board', '📊', 'Shared', 'Yesterday', ''],
  ['Pricing experiments', '🧪', 'Shared', '6 days ago', ''],
];
const insDoc = db.prepare('INSERT INTO documents (title,icon,section,updated_at,read_time,content) VALUES (?,?,?,?,?,?)');
for (const d of docsMeta) insDoc.run(d[0], d[1], d[2], d[3], d[4], d[5] || '{}');

/* ---------------- renewals database ---------------- */
const renewals = [
  ['Halcyon Health — 240 seats', 'Enterprise · 3 contacts', 'Negotiation', 'Priya Nair', '$96,400', 'Mar 22', 'Medium', '92% seats active', 'CFO sign-off on the addendum'],
  ['Meridian Labs — Platform', 'Enterprise · 3 contacts', 'Proposal', 'Daniel Okafor', '$184,000', 'Mar 18', 'Low', '88% seats active', 'Countersign and start date'],
  ['Kestrel Logistics — Annual', 'Enterprise · 3 contacts', 'Qualified', 'Sofia Bergström', '$72,000', 'Mar 27', 'High', '54% seats active', 'Adoption recovery plan'],
  ['Lumen Retail — Expansion', 'Enterprise · 3 contacts', 'Won', 'Amara Diallo', '$61,000', 'Mar 08', 'Low', '76% seats active', 'Kickoff scheduled'],
  ['Northwind Studio — Annual', 'Enterprise · 3 contacts', 'Won', 'Ada Whitfield', '$48,500', 'Feb 28', 'Low', '81% seats active', 'Renewed for 24 months'],
  ['Arcadia Group — Pilot', 'Enterprise · 3 contacts', 'Discovery', 'Elliot Chen', '$54,000', 'Apr 04', 'Medium', '41% seats active', 'Pilot scope sign-off'],
  ['Atlas Bio — 120 seats', 'Enterprise · 3 contacts', 'Proposal', 'Mei Lin', '$54,000', 'Mar 30', 'Low', '67% seats active', 'Security questionnaire'],
  ['Ridgeway Partners', 'Enterprise · 3 contacts', 'Qualified', 'Omar Haddad', '$38,000', 'Apr 12', 'Medium', '58% seats active', 'Procurement review'],
  ['Cobalt Systems', 'Enterprise · 3 contacts', 'Discovery', 'Lucas Moreau', '$32,000', 'Apr 18', 'High', '33% seats active', 'Executive escalation'],
  ['Brightline Media', 'Enterprise · 3 contacts', 'Negotiation', 'Hana Sato', '$86,000', 'Mar 25', 'Low', '72% seats active', 'Final pricing call'],
  ['Seabright — Team', 'Enterprise · 3 contacts', 'Qualified', 'Grace Whitmore', '$46,000', 'Apr 02', 'Medium', '49% seats active', 'Trial conversion review'],
  ['Fieldstone Foods', 'Enterprise · 3 contacts', 'Discovery', 'Isabel Ruiz', '$44,000', 'Apr 20', 'High', '38% seats active', 'Champion re-engagement'],
];
const insRec = db.prepare('INSERT INTO db_records (database_key,props) VALUES (?,?)');
for (const r of renewals) {
  insRec.run('renewals', JSON.stringify({
    Account: r[0], Meta: r[1], Stage: r[2], Owner: r[3], ARR: r[4],
    Renewal: r[5], Risk: r[6], Usage: r[7], 'Next step': r[8],
  }));
}

/* ---------------- automations ---------------- */
const autos = [
  ['Deal won', 'Create onboarding project', 'When a deal moves to Won → create project and notify #customer-success', 'Active', 2480, '4 min ago', 'Healthy', 'Deal moves to Won', 'Pipeline · Enterprise', 'ARR over $50,000', 'Onboarding project', 'Template v3 · owner: AE', '#customer-success', 'Mention deal owner'],
  ['New lead', 'Assign owner & first touch', 'When a lead is created → assign round-robin owner and create a follow-up', 'Active', 1208, '12 min ago', 'Healthy', '', '', '', '', '', '', ''],
  ['Task overdue', 'Notify task owner', 'When a task is overdue → notify owner and post to #revenue-ops', 'Active', 384, '1 hr ago', 'Healthy', '', '', '', '', '', '', ''],
  ['Contact added', 'Start follow-up sequence', 'When a contact is added → create reminder in 3 days', 'Paused', 96, '2 days ago', 'Paused', '', '', '', '', '', '', ''],
  ['Negotiation reached', 'Alert sales manager', 'When stage becomes Negotiation → notify manager if ARR ≥ $50K', 'Active', 42, '3 hrs ago', 'Healthy', '', '', '', '', '', '', ''],
  ['Invoice paid', 'Update finance fields', 'When an invoice is paid → set Deal status and notify finance', 'Active', 1920, '18 min ago', 'Healthy', '', '', '', '', '', '', ''],
  ['Meeting booked', 'Log activity on record', 'When a meeting is booked → log activity and create prep task', 'Active', 640, '2 hrs ago', 'Healthy', '', '', '', '', '', '', ''],
];
const insAuto = db.prepare('INSERT INTO automations (name,event_label,action_label,trigger_desc,status,runs,last_run,health,config) VALUES (?,?,?,?,?,?,?,?,?)');
const aid = {};
for (const a of autos) {
  const config = JSON.stringify({
    when: a[8], whenScope: a[9], condition: a[10],
    thenCreate: a[11], thenNotify: a[12], thenExtra: a[13],
  });
  const r = insAuto.run(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], config);
  aid[a[0]] = r.lastInsertRowid;
}
const insRun = db.prepare('INSERT INTO automation_runs (automation_id,time,status,triggered_by,duration) VALUES (?,?,?,?,?)');
const runs = [
  ['Today · 10:42', 'Succeeded', 'Meridian Labs · $184,000', '1.2s'],
  ['Today · 09:18', 'Succeeded', 'Northwind Studio · $48,500', '0.9s'],
  ['Yesterday · 17:04', 'Failed', 'Halcyon Health · $96,400', '2.4s'],
  ['Yesterday · 14:22', 'Succeeded', 'Arcadia Group · $54,000', '1.1s'],
  ['Yesterday · 11:05', 'Succeeded', 'Lumen Retail · $61,000', '0.8s'],
];
for (const r of runs) insRun.run(aid['Deal won'], r[0], r[1], r[2], r[3]);

/* ---------------- activities ---------------- */
const insAct = db.prepare('INSERT INTO activities (type,title,body,related_type,related_id,user_id,created_at) VALUES (?,?,?,?,?,?,?)');
const acts = [
  ['Stage', 'Moved Meridian Labs to Negotiation', '', 'deal', did['Meridian Labs — Platform renewal'], 'Marcus Reed', '12 min ago'],
  ['Email', 'Replied to Halcyon renewal thread', '', 'contact', ctid['Priya Nair'], 'Priya Nair', '1 hr ago'],
  ['Lead', 'New lead captured from website', 'Arcadia Group', 'lead', null, 'Elliot Chen', '2 hrs ago'],
  ['Task', 'Completed "Send Q2 proposal"', '', 'task', null, 'Ada Whitfield', '3 hrs ago'],
  ['Automation', 'Automation created onboarding project', 'Lumen Retail', 'automation', null, null, '4 hrs ago'],
];
for (const a of acts) insAct.run(a[0], a[1], a[2], a[3], a[4], a[5], a[6]);

/* contact timeline for Priya Nair */
const insAct2 = db.prepare('INSERT INTO activities (type,title,body,related_type,related_id,user_id,created_at) VALUES (?,?,?,?,?,?,?)');
insAct2.run('Email', 'Replied to renewal terms', '"We can move forward at 240 seats if security is cleared this week."', 'contact', ctid['Priya Nair'], 'Priya Nair', 'Today · 09:42');
insAct2.run('Call', 'Security review walkthrough', '22 min · with Priya Nair and Marcus Reed', 'contact', ctid['Priya Nair'], 'Marcus Reed', 'Yesterday · 14:10');
insAct2.run('Meeting', 'Quarterly business review', 'Reviewed adoption, roadmap and expansion plans', 'contact', ctid['Priya Nair'], 'Ada Whitfield', 'Mar 08');
insAct2.run('Note', 'Budget confirmed', 'Champion confirmed $120K budget for 2024 expansion', 'contact', ctid['Priya Nair'], 'Ada Whitfield', 'Mar 04');

/* deal timeline */
insAct2.run('Email', 'Daniel Okafor replied to renewal terms', 'Asked to cap the seat true-up at 10% — addendum v3 sent.', 'deal', did['Meridian Labs — Platform renewal'], 'Daniel Okafor', '12 min ago');
insAct2.run('File', 'Addendum v3 shared with legal', 'Tomas Lindqvist attached the countersigned redline.', 'deal', did['Meridian Labs — Platform renewal'], 'Tomas Lindqvist', '1 hour ago');
insAct2.run('Meeting', 'CFO walkthrough booked', 'Thursday 4pm · Daniel Okafor, Elena Marsh, Marcus Reed.', 'deal', did['Meridian Labs — Platform renewal'], 'Marcus Reed', '2 hours ago');
insAct2.run('Stage', 'Stage moved to Negotiation', 'Automation updated the forecast and notified the deal team.', 'deal', did['Meridian Labs — Platform renewal'], 'Marcus Reed', '20 Mar');
insAct2.run('Email', 'Quote v3 sent to procurement', 'Elena Marsh received the capped pricing sheet and countersign plan.', 'deal', did['Meridian Labs — Platform renewal'], 'Ada Whitfield', '19 Mar');
insAct2.run('Note', 'Deal created from renewal playbook', 'Automation copied the renewal checklist and assigned Marcus Reed.', 'deal', did['Meridian Labs — Platform renewal'], 'Marcus Reed', '04 Mar');

/* company timeline for Meridian */
insAct2.run('Email', 'Daniel Okafor asked to cap the true-up', 'Renewal thread · addendum v3 shared with procurement.', 'company', cid['Meridian Labs'], 'Daniel Okafor', '12 min ago');
insAct2.run('File', 'Security review completed', 'SOC 2 Type II and pen-test summary accepted by our team.', 'company', cid['Meridian Labs'], 'Tomas Lindqvist', 'Yesterday');
insAct2.run('Meeting', 'QBR with Meridian leadership', 'Reviewed seat usage and the analytics roadmap for H2.', 'company', cid['Meridian Labs'], 'Ada Whitfield', '18 Mar');
insAct2.run('Signal', 'Expansion signal detected', 'Active seats up 22% in 30 days across the platform team.', 'company', cid['Meridian Labs'], null, '15 Mar');
insAct2.run('Automation', 'Renewal playbook started', 'Automation created the deal, tasks and onboarding checklist.', 'company', cid['Meridian Labs'], null, '04 Mar');

/* lead timeline for Jonas */
insAct2.run('Email', 'Jonas replied to the demo follow-up', 'Asked whether the analytics add-on covers warehouse throughput.', 'lead', lid['Jonas Weber'], 'Jonas Weber', '2 days ago');
insAct2.run('Call', 'Discovery call completed', 'Priya Nair · 24 min · Three current tools mapped, budget confirmed.', 'lead', lid['Jonas Weber'], 'Priya Nair', '3 days ago');
insAct2.run('Form', 'Demo request submitted', 'Inbound form from nordvik.com · score 74 at capture.', 'lead', lid['Jonas Weber'], null, '4 days ago');
insAct2.run('Automation', 'Lead enriched and scored', 'Clearbit matched 240 employees; automation raised score to 82.', 'lead', lid['Jonas Weber'], null, '4 days ago');
insAct2.run('Automation', 'Lead assigned to Priya Nair', 'Round-robin rule · Nordic logistics accounts.', 'lead', lid['Jonas Weber'], null, '4 days ago');

/* ---------------- inbox ---------------- */
const convs = [
  ['Daniel Okafor', 'Meridian Labs', 'Re: platform renewal terms', 'Would Thursday 4pm work for the…', '12m', 1, 'Negotiation'],
  ['Priya Nair', 'Halcyon Health', 'Analytics add-on quote', 'Approved internally — sending over…', '1h', 1, ''],
  ['Tomas Lindqvist', 'Internal', 'Security review is unblocked', 'Legal signed off this morning.', '2h', 1, ''],
  ['Sofia Bergström', 'Kestrel Logistics', 'Kestrel annual order form', 'Redlines attached, three comments.', '4h', 1, ''],
  ['Marcus Reed', 'Internal', 'Forecast call notes', 'Sharing what we agreed on the…', 'Yesterday', 1, ''],
  ['Elliot Chen', 'Arcadia Group', 'Trial extension request', 'Could we push the evaluation…', 'Yesterday', 1, ''],
  ['Grace Whitmore', 'Seabright', 'Arcadia pilot kickoff', 'Intro deck for the team is ready.', '2d', 0, ''],
  ['Nina Petrova', 'Atlas Bio', 'Warehouse pilot question', 'Is the pilot limited to one site?', '3h', 0, ''],
  ['Rafael Costa', 'Ridgeway Partners', 'Re: onboarding timeline', 'We can start on the 14th instead.', 'Yesterday', 0, ''],
  ['Ava Lindberg', 'Brightline Media', 'Pricing for 60 seats', 'Can you send the seat breakdown?', '2d', 0, ''],
  ['Theo Marchand', 'Seabright', 'Renewal and add-ons', 'Also interested in the analytics tier.', '3d', 0, ''],
];
const insConv = db.prepare('INSERT INTO conversations (contact_name,company,subject,snippet,updated_label,unread,deal_context,position) VALUES (?,?,?,?,?,?,?,?)');
const cvid = {};
convs.forEach((c, i) => {
  const r = insConv.run(c[0], c[1], c[2], c[3], c[4], c[5], c[6], i);
  cvid[c[0]] = r.lastInsertRowid;
});
const cv = cvid['Daniel Okafor'];
const insMsg = db.prepare('INSERT INTO messages (conversation_id,sender,initials,sender_label,time_label,body,attachment,attachment_meta,internal,position) VALUES (?,?,?,?,?,?,?,?,?,?)');
insMsg.run(cv, 'Daniel Okafor', 'DK', '', '11:42', 'Ada — thanks for the revised terms. Board approved the platform budget on Monday, so we can move on a Q2 start provided the seat true-up language is capped at 10%.', '', '', 0, 0);
insMsg.run(cv, 'Ada Whitfield', 'AW', '', '11:58', 'Great news. I have sent the addendum with the 10% cap written into section 4.2. It also locks the $148k annual rate for 24 months.', 'Meridian_Renewal_Addendum_v3.pdf', 'PDF · 248 KB · signed by legal', 0, 1);
insMsg.run(cv, 'Tomas Lindqvist', 'TL', 'Internal note', '12:04', 'FYI — legal already reviewed the cap language, no redlines. We can countersign same day.', '', '', 1, 2);
insMsg.run(cv, 'Daniel Okafor', 'DK', '', '12:12', 'Perfect. Would Thursday 4pm work for a final walkthrough with our CFO?', '', '', 0, 3);
insMsg.run(cv, 'Ada Whitfield', 'AW', '', '12:18', "Thursday works. I'll bring the countersign plan and the seat true-up model so your CFO can see the capped scenario side by side with the current contract.", '', '', 0, 4);
insMsg.run(cv, 'Marcus Reed', 'MR', '', '12:24', "Looping in — if they sign this week we can still book it in Q1. I'll join the CFO call and cover the expansion roadmap.", '', '', 0, 5);
insMsg.run(cv, 'Daniel Okafor', 'DK', '', '12:26', 'Great, invite sent. Our CFO may ask about invoicing terms — quarterly in advance works for us.', '', '', 0, 6);

/* ---------------- notifications ---------------- */
const insNotif = db.prepare('INSERT INTO notifications (title,body,time_label,read,kind) VALUES (?,?,?,?,?)');
insNotif.run('Meridian Labs moved to Negotiation', 'Marcus Reed updated the stage', '12m', 0, 'stage');
insNotif.run('Priya mentioned you in Inbox', '"@Ada can you confirm the cap?"', '1h', 0, 'mention');
insNotif.run('Renewal closes in 5 days', 'Kestrel Logistics · $72,500', '3h', 0, 'deadline');
insNotif.run('Omar Haddad accepted your invite', 'Joined as Member', 'Yesterday', 0, 'team');

console.log('Seed complete.');
console.log('Login: ada@northwind.studio / northwind');
