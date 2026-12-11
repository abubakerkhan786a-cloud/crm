import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';
import { Modal, Field, Badge, Avatar, StageBadge, toast } from './ui.jsx';
import { api } from '../lib/api.js';

export const DialogsCtx = createContext({ openDialog: () => {} });
export const useDialogs = () => useContext(DialogsCtx);

function useForm(initial) {
  const [form, setForm] = useState(initial);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  return [form, set, setForm];
}

const useLookups = () => {
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  useEffect(() => {
    api.get('/users').then(setUsers).catch(() => {});
    api.get('/companies').then(setCompanies).catch(() => {});
  }, []);
  return { users, companies };
};

/* ---------------- create menu ---------------- */
function CreateMenu({ close }) {
  const { openDialog } = useDialogs();
  const items = [
    ['New deal', 'deal', 'D'], ['New contact', 'users', ''], ['New company', 'building', ''],
    ['New lead', 'target', ''], ['New project', 'folder', ''], ['New task', 'check', 'T'],
    ['New page', 'doc', 'P'], ['Import CSV', 'import', ''],
  ];
  return (
    <Modal title="Create" sub="Choose what to create" onClose={close}>
      {items.map(([label, icon, kbd]) => (
        <button key={label} className="pop-item" style={{ padding: '10px 10px' }} onClick={() => { close(); openDialog(label); }}>
          <span className="pi-icon"><Icon name={icon} size={16} /></span>
          {label}
          {kbd && <span className="pi-kbd kbd">{kbd}</span>}
        </button>
      ))}
    </Modal>
  );
}

/* ---------------- new deal ---------------- */
function NewDeal({ close }) {
  const { users, companies } = useLookups();
  const [form, set] = useForm({ name: 'Meridian Labs — Platform renewal', company_id: '', stage: 'Negotiation', amount: '148000', close_date: 'Mar 28, 2025', owner_id: '', pipeline: 'Enterprise pipeline', description: 'Renewal of the platform agreement with capped seat true-up at 10%.' });
  const submit = async () => {
    await api.post('/deals', { ...form, amount: Number(form.amount) || 0, probability: 75 });
    toast('Deal created');
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="New deal" sub="Deals · Sales pipeline · top bar Create" onClose={close}
      footer={<>
        <span className="hint form-hint">Deal will be linked to {companies.find(c => String(c.id) === String(form.company_id))?.name || 'the selected company'}</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Create deal</button>
      </>}>
      <Field label="Deal name"><input className="input" value={form.name} onChange={set('name')} /></Field>
      <Field label="Company">
        <select className="select" value={form.company_id} onChange={set('company_id')}>
          <option value="">Select company…</option>
          {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <div className="form-row">
        <Field label="Amount"><input className="input" type="number" value={form.amount} onChange={set('amount')} /></Field>
        <Field label="Stage">
          <select className="select" value={form.stage} onChange={set('stage')}>
            {['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'].map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row">
        <Field label="Close date"><input className="input" value={form.close_date} onChange={set('close_date')} /></Field>
        <Field label="Owner">
          <select className="select" value={form.owner_id} onChange={set('owner_id')}>
            <option value="">Select owner…</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Pipeline">
        <select className="select" value={form.pipeline} onChange={set('pipeline')}>
          <option>Enterprise pipeline</option><option>SMB</option><option>Renewals</option><option>Partnerships</option>
        </select>
      </Field>
      <Field label="Description"><textarea className="textarea" value={form.description} onChange={set('description')} /></Field>
    </Modal>
  );
}

/* ---------------- new lead ---------------- */
function NewLead({ close }) {
  const { users, companies } = useLookups();
  const [form, set] = useForm({ name: 'Jonas Weber', company: 'Nordvik Supply', email: 'jonas.weber@nordvik.com', phone: '+46 70 214 88 03', source: 'Inbound form', owner_id: '', notes: 'Asked about warehouse throughput reporting in the demo form.' });
  const submit = async () => {
    await api.post('/leads', { ...form, score: 50 });
    toast('Lead created · auto-scoring runs on save');
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="New lead" sub="Leads · header button" onClose={close}
      footer={<>
        <span className="hint form-hint">Auto-scoring runs on save</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Create lead</button>
      </>}>
      <div className="form-row">
        <Field label="Full name"><input className="input" value={form.name} onChange={set('name')} /></Field>
        <Field label="Company"><input className="input" list="dl-companies" value={form.company} onChange={set('company')} />
          <datalist id="dl-companies">{companies.map(c => <option key={c.id} value={c.name} />)}</datalist>
        </Field>
      </div>
      <div className="form-row">
        <Field label="Email"><input className="input" value={form.email} onChange={set('email')} /></Field>
        <Field label="Phone"><input className="input" value={form.phone} onChange={set('phone')} /></Field>
      </div>
      <div className="form-row">
        <Field label="Source">
          <select className="select" value={form.source} onChange={set('source')}>
            {['Inbound form', 'Website', 'Referral', 'Outbound', 'Event', 'Conference', 'Partner'].map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Owner">
          <select className="select" value={form.owner_id} onChange={set('owner_id')}>
            <option value="">Select owner…</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Notes"><textarea className="textarea" value={form.notes} onChange={set('notes')} /></Field>
    </Modal>
  );
}

/* ---------------- new contact ---------------- */
function NewContact({ close }) {
  const { users, companies } = useLookups();
  const [form, set] = useForm({ first: 'Elena', last: 'Marsh', email: 'elena.marsh@meridianlabs.com', job_title: 'Chief Financial Officer', company_id: '', owner_id: '', lead_source: 'Customer referral', tags: 'Champion, Finance, Enterprise' });
  const submit = async () => {
    await api.post('/contacts', { ...form, name: `${form.first} ${form.last}`.trim(), tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) });
    toast('Duplicate check passed · contact created');
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="New contact" sub="Contacts · header button" onClose={close}
      footer={<>
        <span className="hint form-hint">Duplicate check runs automatically</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Create contact</button>
      </>}>
      <div className="form-row">
        <Field label="First name"><input className="input" value={form.first} onChange={set('first')} /></Field>
        <Field label="Last name"><input className="input" value={form.last} onChange={set('last')} /></Field>
      </div>
      <Field label="Email"><input className="input" value={form.email} onChange={set('email')} /></Field>
      <div className="form-row">
        <Field label="Job title"><input className="input" value={form.job_title} onChange={set('job_title')} /></Field>
        <Field label="Company">
          <select className="select" value={form.company_id} onChange={set('company_id')}>
            <option value="">Select company…</option>
            {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row">
        <Field label="Owner">
          <select className="select" value={form.owner_id} onChange={set('owner_id')}>
            <option value="">Select owner…</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
        <Field label="Lead source">
          <select className="select" value={form.lead_source} onChange={set('lead_source')}>
            {['Customer referral', 'Website', 'Conference', 'Outbound', 'Event', 'Partner', 'Inbound'].map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Tags"><input className="input" value={form.tags} onChange={set('tags')} /></Field>
    </Modal>
  );
}

/* ---------------- new company ---------------- */
function NewCompany({ close }) {
  const { users } = useLookups();
  const [form, set] = useForm({ name: 'Brightline Media', domain: 'brightline.media', industry: 'Media & publishing', employees: '120', annual_revenue: '$18M', owner_id: '', lifecycle: 'Prospect', address: '214 Harrison Street, San Francisco, CA' });
  const submit = async () => {
    await api.post('/companies', { ...form, employees: Number(form.employees) || 0 });
    toast('Company created');
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="New company" sub="Companies · header button" onClose={close}
      footer={<>
        <span className="hint form-hint">Logo and firmographics auto-filled</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Create company</button>
      </>}>
      <div className="form-row">
        <Field label="Company name"><input className="input" value={form.name} onChange={set('name')} /></Field>
        <Field label="Domain"><input className="input" value={form.domain} onChange={set('domain')} /></Field>
      </div>
      <div className="form-row">
        <Field label="Industry"><input className="input" value={form.industry} onChange={set('industry')} /></Field>
        <Field label="Employees"><input className="input" type="number" value={form.employees} onChange={set('employees')} /></Field>
      </div>
      <div className="form-row">
        <Field label="Annual revenue"><input className="input" value={form.annual_revenue} onChange={set('annual_revenue')} /></Field>
        <Field label="Owner">
          <select className="select" value={form.owner_id} onChange={set('owner_id')}>
            <option value="">Select owner…</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row">
        <Field label="Lifecycle">
          <select className="select" value={form.lifecycle} onChange={set('lifecycle')}>
            {['Prospect', 'New', 'Active', 'Customer', 'At risk'].map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Address"><input className="input" value={form.address} onChange={set('address')} /></Field>
      </div>
    </Modal>
  );
}

/* ---------------- new project ---------------- */
function NewProject({ close }) {
  const { users, companies } = useLookups();
  const [form, set] = useForm({ name: 'Kestrel annual migration', client: 'Kestrel Logistics', owner_id: '', start_date: '01 Apr 2025', due_date: '05 Apr 2025', template: '' });
  const submit = async () => {
    await api.post('/projects', form);
    toast('Project created');
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="New project" sub="Projects · header + project board" onClose={close}
      footer={<>
        <span className="hint form-hint">Adds project to the {form.client || 'Internal'} account</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Create project</button>
      </>}>
      <Field label="Project name"><input className="input" value={form.name} onChange={set('name')} /></Field>
      <div className="form-row">
        <Field label="Client">
          <select className="select" value={form.client} onChange={set('client')}>
            <option value="">Internal</option>
            {companies.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Owner">
          <select className="select" value={form.owner_id} onChange={set('owner_id')}>
            <option value="">Select owner…</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row">
        <Field label="Start date"><input className="input" value={form.start_date} onChange={set('start_date')} /></Field>
        <Field label="Due date"><input className="input" value={form.due_date} onChange={set('due_date')} /></Field>
      </div>
      <Field label="Start from">
        <div style={{ display: 'grid', gap: 6 }}>
          {[['Blank', 'Empty project'], ['Renewal playbook', '6 stages, 18 tasks'], ['Onboarding', '4 stages, 12 tasks']].map(([t, s]) => (
            <label key={t} className="row-item" style={{ border: `1px solid ${form.template === t ? 'var(--text)' : 'var(--border-2)'}`, borderRadius: 8, cursor: 'pointer' }}>
              <input type="radio" checked={form.template === t} onChange={() => set(f => ({ ...f, template: t }))} />
              <span><b style={{ fontSize: 13 }}>{t}</b><span className="small muted" style={{ marginLeft: 8 }}>{s}</span></span>
            </label>
          ))}
        </div>
      </Field>
    </Modal>
  );
}

/* ---------------- new task ---------------- */
function NewTask({ close, projectId, section, onDone }) {
  const { users } = useLookups();
  const [projects_, setProjects_] = useState([]);
  useEffect(() => { api.get('/projects').then(d => setProjects_(d.projects)).catch(() => {}); }, []);
  const [form, set] = useForm({ title: 'Send security questionnaire', project_id: projectId || '', assignee_id: '', due_date: '12 Apr 2025', priority: 'High', status: 'In progress', description: 'Attach SOC 2 and pen-test summary before the CFO review.' });
  const submit = async () => {
    if (projectId) {
      await api.post(`/projects/${projectId}/tasks`, {
        title: form.title,
        section: section || 'To do',
        status: section ? ({ 'To do': 'todo', 'In progress': 'inprogress', 'In review': 'inreview', 'Done': 'done' }[section] || 'todo') : 'todo',
        assignee_id: form.assignee_id || undefined,
        due_date: form.due_date,
      });
      toast('Task added to board');
      close();
      if (onDone) onDone(); else window.dispatchEvent(new Event('trellis:refresh'));
      return;
    }
    await api.post('/tasks', form);
    toast('Task created · assignee notified in Inbox');
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="New task" sub="Tasks · board column · project detail" onClose={close}
      footer={<>
        <span className="hint form-hint">Notifies the assignee in Inbox</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Create task</button>
      </>}>
      <Field label="Task title"><input className="input" value={form.title} onChange={set('title')} /></Field>
      <div className="form-row">
        <Field label="Project">
          <select className="select" value={form.project_id} onChange={set('project_id')}>
            <option value="">No project</option>
            {projects_.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Assignee">
          <select className="select" value={form.assignee_id} onChange={set('assignee_id')}>
            <option value="">Select assignee…</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row">
        <Field label="Due date"><input className="input" value={form.due_date} onChange={set('due_date')} /></Field>
        <Field label="Priority">
          <select className="select" value={form.priority} onChange={set('priority')}>
            {['High', 'Medium', 'Low'].map(p => <option key={p}>{p}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row">
        <Field label="Status">
          <select className="select" value={form.status} onChange={set('status')}>
            {['Open', 'In progress', 'Done'].map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Linked record"><input className="input" placeholder="e.g. Meridian Labs — Platform renewal" /></Field>
      </div>
      <Field label="Description"><textarea className="textarea" value={form.description} onChange={set('description')} /></Field>
    </Modal>
  );
}

/* ---------------- new event ---------------- */
function NewEvent({ close }) {
  const { users } = useLookups();
  const [form, set] = useForm({ title: 'Meridian renewal call', date: '2025-03-14', time: '16:00', duration: '45 min', calendar: 'Deals', location: 'Google Meet', agenda: 'Countersign plan, seat true-up cap, invoicing terms.', attendees: ['Marcus Reed'] });
  const toggle = (name) => set(f => ({ ...f, attendees: f.attendees.includes(name) ? f.attendees.filter(a => a !== name) : [...f.attendees, name] }));
  const submit = async () => {
    await api.post('/events', form);
    toast('Invites sent · added to Deals calendar');
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="New event" sub="Calendar · New event · task due dates" onClose={close}
      footer={<>
        <span className="hint form-hint">Sends invites and adds to Deals calendar</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Create event</button>
      </>}>
      <Field label="Event title"><input className="input" value={form.title} onChange={set('title')} /></Field>
      <div className="form-row">
        <Field label="Date"><input className="input" type="date" value={form.date} onChange={set('date')} /></Field>
        <Field label="Start time"><input className="input" type="time" value={form.time} onChange={set('time')} /></Field>
      </div>
      <div className="form-row">
        <Field label="Duration">
          <select className="select" value={form.duration} onChange={set('duration')}>
            {['15 min', '30 min', '45 min', '1 hr'].map(d => <option key={d}>{d}</option>)}
          </select>
        </Field>
        <Field label="Calendar">
          <select className="select" value={form.calendar} onChange={set('calendar')}>
            {['Meetings', 'Deals', 'Tasks', 'Milestones'].map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Location"><input className="input" value={form.location} onChange={set('location')} /></Field>
      <Field label="Attendees">
        <div className="flex wrap">
          {users.slice(0, 6).map(u => (
            <label key={u.id} className={`chip-btn ${form.attendees.includes(u.name) ? 'on' : ''}`} style={{ cursor: 'pointer' }}>
              <input type="checkbox" checked={form.attendees.includes(u.name)} onChange={() => toggle(u.name)} style={{ display: 'none' }} />
              <Avatar name={u.name} size="sm" /> {u.name}
            </label>
          ))}
        </div>
      </Field>
      <Field label="Agenda"><textarea className="textarea" value={form.agenda} onChange={set('agenda')} /></Field>
    </Modal>
  );
}

/* ---------------- new db record ---------------- */
function NewRecord({ close }) {
  const { users } = useLookups();
  const [form, set] = useForm({ Account: 'Halcyon Health — 240 seats', Stage: 'Negotiation', Owner: 'Ada Whitfield', ARR: '$96,000', Renewal: '12 Apr 2025', Risk: 'Medium', Usage: '92% seats active', 'Next step': 'CFO sign-off on the addendum' });
  const submit = async () => {
    await api.post('/databases/renewals/records', form);
    toast('Record saved to Renewals');
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="New record" sub="Databases · Add record · Renewals table" onClose={close}
      footer={<>
        <span className="hint form-hint">Saves to the Renewals database</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Add record</button>
      </>}>
      {Object.entries(form).map(([k, v]) => (
        <Field key={k} label={k}><input className="input" value={v} onChange={e => set(f => ({ ...f, [k]: e.target.value }))} /></Field>
      ))}
    </Modal>
  );
}

/* ---------------- new page ---------------- */
function NewPage({ close }) {
  const nav = useNavigate();
  const [form, set] = useForm({ title: 'Q2 pricing experiments', location: 'Teamspaces / Product specs', visibility: 'Team', template: '' });
  const submit = async () => {
    const d = await api.post('/documents', { title: form.title, icon: '📄', section: form.location.includes('Teamspace') ? 'Teamspace' : 'Private' });
    toast('Page created · draft saves automatically');
    close();
    nav(`/documents/${d.id}`);
  };
  return (
    <Modal title="New page" sub="Documents · New page · sidebar" onClose={close}
      footer={<>
        <span className="hint form-hint">Draft saves automatically</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Create page</button>
      </>}>
      <Field label="Page title"><input className="input" value={form.title} onChange={set('title')} /></Field>
      <Field label="Location"><input className="input" value={form.location} onChange={set('location')} /></Field>
      <Field label="Visibility">
        <select className="select" value={form.visibility} onChange={set('visibility')}>
          <option>Team</option><option>Private</option><option>Shared</option>
        </select>
      </Field>
      <Field label="Start with">
        <div style={{ display: 'grid', gap: 6 }}>
          {[['Blank page', 'Empty canvas'], ['Meeting notes', 'Agenda + actions'], ['Playbook', 'Sections + steps']].map(([t, s]) => (
            <label key={t} className="row-item" style={{ border: `1px solid ${form.template === t ? 'var(--text)' : 'var(--border-2)'}`, borderRadius: 8, cursor: 'pointer' }}>
              <input type="radio" checked={form.template === t} onChange={() => set(f => ({ ...f, template: t }))} />
              <span><b style={{ fontSize: 13 }}>{t}</b><span className="small muted" style={{ marginLeft: 8 }}>{s}</span></span>
            </label>
          ))}
        </div>
      </Field>
    </Modal>
  );
}

/* ---------------- invite people ---------------- */
function InvitePeople({ close }) {
  const [emails, setEmails] = useState(['omar@northwind.studio', 'sefa@northwind.studio']);
  const [role, setRole] = useState('Member');
  const [teams, setTeams] = useState('Customer success');
  const [message, setMessage] = useState('Welcome aboard — your workspace is ready, start with the sales playbook.');
  const submit = async () => {
    const r = await api.post('/users/invite', { emails, role, teams });
    toast(`${r.invited} invite${r.invited === 1 ? '' : 's'} sent · expires in 7 days`);
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="Invite people" sub="Team members · Invite people · sidebar seat card" onClose={close}
      footer={<>
        <span className="hint form-hint">2 invites will use your last 2 of 12 seats. Billing updates on 1 April. Invites expire after 7 days.</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Send invites</button>
      </>}>
      <Field label="Email addresses">
        <textarea className="textarea" value={emails.join('\n')} onChange={e => setEmails(e.target.value.split('\n'))} placeholder="Add another email…" />
      </Field>
      <div className="form-row">
        <Field label="Role">
          <select className="select" value={role} onChange={e => setRole(e.target.value)}>
            <option>Member</option><option>Admin</option><option>Guest</option>
          </select>
        </Field>
        <Field label="Teams"><input className="input" value={teams} onChange={e => setTeams(e.target.value)} /></Field>
      </div>
      <Field label="Message"><textarea className="textarea" value={message} onChange={e => setMessage(e.target.value)} /></Field>
    </Modal>
  );
}

/* ---------------- new automation ---------------- */
function NewAutomation({ close }) {
  const [name, setName] = useState('Renewal kickoff for $100k+ deals');
  const [when, setWhen] = useState('Deal won');
  const [then, setThen] = useState(['Create project from renewal playbook', 'Notify #renewals in Slack', 'Assign owner as task lead']);
  const triggers = { 'Deal won': 'Stage changes to Won', 'New lead': 'Form submitted', 'Task overdue': '24h past due' };
  const submit = async () => {
    await api.post('/automations', { name, event_label: when, action_label: then[0] || 'Custom action', config: { when, actions: then } });
    toast('Automation created · starts inactive');
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="New automation" sub="Automations · New automation · project board" onClose={close}
      footer={<>
        <span className="hint form-hint">Starts inactive — test before enabling</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Create automation</button>
      </>}>
      <Field label="Automation name"><input className="input" value={name} onChange={e => setName(e.target.value)} /></Field>
      <Field label="When this happens">
        <div style={{ display: 'grid', gap: 6 }}>
          {Object.entries(triggers).map(([t, s]) => (
            <label key={t} className="row-item" style={{ border: `1px solid ${when === t ? 'var(--text)' : 'var(--border-2)'}`, borderRadius: 8, cursor: 'pointer' }}>
              <input type="radio" checked={when === t} onChange={() => setWhen(t)} />
              <span><b style={{ fontSize: 13 }}>{t}</b><span className="small muted" style={{ marginLeft: 8 }}>{s}</span></span>
            </label>
          ))}
        </div>
      </Field>
      <Field label="Then do this">
        <div style={{ display: 'grid', gap: 6 }}>
          {then.map((a, i) => (
            <div key={i} className="flex">
              <input className="input" value={a} onChange={e => setThen(t => t.map((x, j) => j === i ? e.target.value : x))} />
              <button className="btn-ghost btn" onClick={() => setThen(t => t.filter((_, j) => j !== i))}><Icon name="x" size={14} /></button>
            </div>
          ))}
          <button className="link-btn" style={{ textAlign: 'left' }} onClick={() => setThen(t => [...t, ''])}>+ Add action</button>
        </div>
      </Field>
    </Modal>
  );
}

/* ---------------- import csv ---------------- */
function ImportCsv({ close }) {
  const [file, setFile] = useState('contacts_export_march.csv · 1,284 rows');
  const [dest, setDest] = useState('Contacts');
  const [dupes, setDupes] = useState('Skip and flag');
  const [drag, setDrag] = useState(false);
  return (
    <Modal title="Import CSV" sub="Contacts · Import CSV · Databases" onClose={close}
      footer={<>
        <span className="hint form-hint">You will see a preview before saving</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" disabled={!file} onClick={() => { toast('Import queued · 1,284 rows'); close(); }}>Import</button>
      </>}>
      <div
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) setFile(`${f.name} · ${(f.size / 1024).toFixed(0)} KB`); }}
        style={{ border: `1.5px dashed ${drag ? 'var(--text)' : 'var(--border-2)'}`, borderRadius: 10, padding: '34px 16px', textAlign: 'center', color: 'var(--text-3)', marginBottom: 14 }}>
        <Icon name="upload" size={22} />
        <div style={{ marginTop: 8, fontWeight: 500, color: 'var(--text)' }}>Drag a CSV here, or choose a file</div>
        <div className="small mt-1">Up to 50,000 rows · UTF-8</div>
        <input type="file" accept=".csv" style={{ display: 'none' }} id="csv-input" onChange={e => { const f = e.target.files[0]; if (f) setFile(`${f.name} · ${(f.size / 1024).toFixed(0)} KB`); }} />
        <button className="btn btn-secondary btn-sm mt-2" onClick={() => document.getElementById('csv-input').click()}>Choose file</button>
        {file && <div className="small mt-2" style={{ color: 'var(--text)' }}>📎 {file}</div>}
      </div>
      <div className="form-row">
        <Field label="Destination">
          <select className="select" value={dest} onChange={e => setDest(e.target.value)}>
            <option>Contacts</option><option>Companies</option><option>Leads</option>
          </select>
        </Field>
        <Field label="Duplicates">
          <select className="select" value={dupes} onChange={e => setDupes(e.target.value)}>
            <option>Skip and flag</option><option>Update existing</option><option>Import anyway</option>
          </select>
        </Field>
      </div>
    </Modal>
  );
}

/* ---------------- convert lead ---------------- */
function ConvertLead({ close, lead }) {
  const { users } = useLookups();
  const nav = useNavigate();
  const [form, set] = useForm({ deal_name: `${lead?.company || 'New company'} — Platform`, amount: '52000', stage: 'Qualified', owner_id: lead?.owner_id || '', close_date: '30 May 2025' });
  if (!lead) return null;
  const submit = async () => {
    const r = await api.post(`/leads/${lead.id}/convert`, { ...form, amount: Number(form.amount), company: lead.company });
    toast('Lead converted · deal created');
    close();
    nav(`/deals/${r.deal.id}`);
  };
  return (
    <Modal title="Convert lead to deal" sub="Lead detail · Convert to deal · row action" onClose={close}
      footer={<>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Convert lead</button>
      </>}>
      <div className="flex" style={{ marginBottom: 14 }}>
        <Avatar name={lead.name} />
        <div>
          <b style={{ fontSize: 13.5 }}>{lead.name} · {lead.company}</b>
          <div className="small muted">{lead.job_title || 'VP Operations'} · score {lead.score} · {lead.source?.toLowerCase()}</div>
        </div>
      </div>
      <Field label="Deal name"><input className="input" value={form.deal_name} onChange={set('deal_name')} /></Field>
      <div className="form-row">
        <Field label="Amount"><input className="input" type="number" value={form.amount} onChange={set('amount')} /></Field>
        <Field label="Stage">
          <select className="select" value={form.stage} onChange={set('stage')}>
            {['New Lead', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation'].map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>
      <div className="form-row">
        <Field label="Owner">
          <select className="select" value={form.owner_id} onChange={set('owner_id')}>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
        <Field label="Close date"><input className="input" value={form.close_date} onChange={set('close_date')} /></Field>
      </div>
      <div className="card card-pad" style={{ background: 'var(--bg-2)' }}>
        <div className="small" style={{ fontWeight: 600, marginBottom: 6 }}>What gets created</div>
        {['Deal record with all lead fields mapped', 'Company link and contact record', 'Onboarding project from the renewal playbook', 'Notify the deal team in Slack'].map(t => (
          <div key={t} className="flex small" style={{ gap: 7, padding: '2px 0' }}><Icon name="check" size={13} />{t}</div>
        ))}
        <div className="small muted mt-1">Lead is archived after conversion</div>
      </div>
    </Modal>
  );
}

/* ---------------- log activity ---------------- */
function LogActivity({ close, related, relatedId, relatedType }) {
  const [tab, setTab] = useState('Note');
  const [details, setDetails] = useState('Confirmed Thursday 4pm with their CFO. Cap on seat true-up agreed at 10%.');
  const [date, setDate] = useState('11 Mar · 12:24');
  const [relTo, setRelTo] = useState(related || 'Platform renewal');
  const [visibility, setVisibility] = useState('Deal team only');
  const submit = async () => {
    await api.post('/activities', { type: tab, title: `${tab} · ${relTo}`, body: details, related_type: relatedType || 'deal', related_id: relatedId });
    toast('Activity logged');
    close(); window.dispatchEvent(new Event('trellis:refresh'));
  };
  return (
    <Modal title="Log activity" sub="Contact · deal · company · Log activity button" onClose={close}
      footer={<>
        <span className="hint form-hint">Appears in the record timeline</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={submit}>Log activity</button>
      </>}>
      <div className="tabs" style={{ marginBottom: 14 }}>
        {['Note', 'Call', 'Email', 'Meeting'].map(t => (
          <div key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</div>
        ))}
      </div>
      <Field label="Details"><textarea className="textarea" value={details} onChange={e => setDetails(e.target.value)} /></Field>
      <div className="form-row">
        <Field label="Date & time"><input className="input" value={date} onChange={e => setDate(e.target.value)} /></Field>
        <Field label="Related to"><input className="input" value={relTo} onChange={e => setRelTo(e.target.value)} /></Field>
      </div>
      <div className="form-row">
        <Field label="Visibility">
          <select className="select" value={visibility} onChange={e => setVisibility(e.target.value)}>
            <option>Deal team only</option><option>Whole workspace</option>
          </select>
        </Field>
        <Field label="Follow-up task">
          <select className="select"><option>None</option><option>Tomorrow</option><option>Next week</option></select>
        </Field>
      </div>
      <button className="chip-btn"><Icon name="attach" size={13} /> Attach a file or link a document</button>
    </Modal>
  );
}

/* ---------------- delete confirm ---------------- */
function DeleteConfirm({ close, label, kind, onDeleted }) {
  const submit = async () => { await onDeleted?.(); toast('Deleted'); close(); };
  return (
    <Modal title={`Delete "${label}"?`} sub="Row menu ⋯ · Delete · bulk actions" onClose={close}
      footer={<>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-danger" onClick={submit}>Delete {kind || 'record'}</button>
      </>}>
      <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>
        The {kind || 'record'}, its 3 linked tasks and 12 activity entries will be permanently removed. This cannot be undone.
      </p>
      <p className="small muted mt-2">Archive it instead to keep history and reporting.</p>
    </Modal>
  );
}

/* ---------------- compose email ---------------- */
function ComposeEmail({ close, to }) {
  const [to_, setTo_] = useState(to || 'Daniel Okafor');
  const [cc, setCc] = useState('');
  const [subject, setSubject] = useState('Renewal addendum — countersign next steps');
  const [body, setBody] = useState(`Hi Daniel,\n\nThanks for the call today. As agreed, the addendum caps the seat true-up at 10% and locks the annual rate for 24 months. I have attached v3 with legal's sign-off.\n\nHappy to walk your CFO through it on Thursday.\n\nBest,\nAda`);
  const [attachment, setAttachment] = useState('Renewal_Addendum_v3.pdf');
  return (
    <Modal wide title="Compose email" sub="Contact · deal · company · Email button" onClose={close}
      footer={<>
        <span className="hint form-hint">Logs to the deal timeline automatically</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={() => { toast(`Email sent to ${to_}`); close(); }}>Send</button>
      </>}>
      <Field label="To"><input className="input" value={to_} onChange={e => setTo_(e.target.value)} /></Field>
      <div className="form-row">
        <Field label="From"><input className="input" defaultValue="ada@northwind.studio" readOnly /></Field>
        <Field label="Cc"><input className="input" value={cc} onChange={e => setCc(e.target.value)} /></Field>
      </div>
      <Field label="Subject"><input className="input" value={subject} onChange={e => setSubject(e.target.value)} /></Field>
      <Field label="Message"><textarea className="textarea" style={{ minHeight: 170 }} value={body} onChange={e => setBody(e.target.value)} /></Field>
      {attachment && (
        <div className="flex small" style={{ gap: 6 }}>
          <Icon name="attach" size={14} /> {attachment}
          <button className="link-btn" onClick={() => setAttachment('')}><Icon name="x" size={12} /></button>
        </div>
      )}
      <button className="chip-btn mt-1" onClick={() => setAttachment('Renewal_Addendum_v3.pdf')}><Icon name="attach" size={13} /> Attach</button>
    </Modal>
  );
}

/* ---------------- share ---------------- */
function Share({ close }) {
  const people = [
    ['Ada Whitfield (you)', 'Owner'],
    ['Marcus Reed', 'Can edit'],
    ['Priya Nair', 'Can view'],
    ['Tomas Lindqvist', 'Can comment'],
  ];
  return (
    <Modal title="Share" sub="Documents · deal · report · Share button" onClose={close}
      footer={<>
        <span className="hint form-hint">4 people have access</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={() => { toast('Sharing updated'); close(); }}>Done</button>
      </>}>
      <Field label="Add people"><input className="input" placeholder="name@company.com" /></Field>
      <div style={{ display: 'grid', gap: 2, marginBottom: 10 }}>
        {people.map(([name, role]) => (
          <div key={name} className="row-item">
            <Avatar name={name.replace(' (you)', '')} />
            <span className="ri-title">{name}</span>
            <span className="small muted" style={{ marginLeft: 'auto' }}>{role}</span>
          </div>
        ))}
      </div>
      <div className="flex" style={{ justifyContent: 'space-between', border: '1px solid var(--border-2)', borderRadius: 8, padding: '9px 12px' }}>
        <span className="small">Anyone with the link can view<br /><span className="muted">northwind.studio/playbook/q2-renewal</span></span>
        <button className="btn btn-secondary btn-sm" onClick={() => toast('Link copied')}>Copy</button>
      </div>
    </Modal>
  );
}

/* ---------------- upgrade ---------------- */
function Upgrade({ close }) {
  return (
    <Modal title="Upgrade to Business" sub="Sidebar trial card · Settings → Billing" onClose={close}
      footer={<>
        <span className="hint form-hint">Billed annually · cancel anytime</span>
        <button className="btn btn-ghost" onClick={close}>Cancel</button>
        <button className="btn btn-primary" onClick={() => { toast('Upgrade started — Business plan'); close(); }}>Upgrade — $1,440/yr</button>
      </>}>
      <p className="small" style={{ color: 'var(--text-2)', marginBottom: 14 }}>Your trial ends in 9 days — keep automations and unlimited databases running.</p>
      <div className="form-row">
        <div className="card card-pad" style={{ textAlign: 'center' }}>
          <div className="small muted">Team</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>$72</div>
          <div className="small muted">6 seats · billed monthly</div>
        </div>
        <div className="card card-pad" style={{ textAlign: 'center', border: '1.5px solid var(--text)' }}>
          <div className="flex" style={{ justifyContent: 'center' }}><div className="small muted">Business</div><Badge tone="dark">Recommended</Badge></div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>$120</div>
          <div className="small muted">per seat · billed annually</div>
        </div>
      </div>
      {['Unlimited databases, views and pages', '5,000 automation runs per month', 'Advanced reporting and exports', 'Roles, permissions and guests'].map(f => (
        <div key={f} className="flex small" style={{ padding: '3px 0' }}><Icon name="check" size={14} />{f}</div>
      ))}
    </Modal>
  );
}

/* ---------------- customize dashboard ---------------- */
export function CustomizeDashboard({ close, widgets, setWidgets }) {
  const all = ['Pipeline overview', 'Tasks due today', 'Upcoming meetings', 'Recent activity', 'Recently viewed', 'Deal velocity', 'Win-loss breakdown'];
  return (
    <Modal title="Customize panel" sub="Dashboard · Customize button" onClose={close}
      footer={<>
        <button className="btn btn-ghost" onClick={() => setWidgets(all.slice(0, 5))}>Reset</button>
        <span className="hint form-hint">{widgets.length} of {all.length} widgets shown</span>
        <button className="btn btn-primary" onClick={() => { toast('Dashboard updated'); close(); }}>Done</button>
      </>}>
      {all.map(w => (
        <div key={w} className="row-item">
          <input type="checkbox" checked={widgets.includes(w)} onChange={() => setWidgets(ws => ws.includes(w) ? ws.filter(x => x !== w) : [...ws, w])} />
          <span className="ri-title">{w}</span>
        </div>
      ))}
    </Modal>
  );
}

/* ---------------- filter panel ---------------- */
export function FilterPanel({ value, onChange, fields }) {
  const [filters, setFilters] = useState(value?.length ? value : [{ field: fields[0], op: 'is', val: '' }]);
  return (
    <div style={{ minWidth: 300 }}>
      <div className="pop-label">Filters</div>
      {filters.map((f, i) => (
        <div key={i} className="flex" style={{ padding: '4px 9px' }}>
          <select className="select" style={{ width: 110 }} value={f.field} onChange={e => setFilters(fs => fs.map((x, j) => j === i ? { ...x, field: e.target.value } : x))}>
            {fields.map(f2 => <option key={f2}>{f2}</option>)}
          </select>
          <select className="select" style={{ width: 84 }} value={f.op} onChange={e => setFilters(fs => fs.map((x, j) => j === i ? { ...x, op: e.target.value } : x))}>
            {['is', 'is not', 'contains'].map(o => <option key={o}>{o}</option>)}
          </select>
          <input className="input" style={{ flex: 1 }} value={f.val} onChange={e => setFilters(fs => fs.map((x, j) => j === i ? { ...x, val: e.target.value } : x))} />
          <button className="btn-ghost btn" onClick={() => setFilters(fs => fs.filter((_, j) => j !== i))}><Icon name="x" size={13} /></button>
        </div>
      ))}
      <button className="pop-item" onClick={() => setFilters(fs => [...fs, { field: fields[0], op: 'is', val: '' }])}>
        <span className="pi-icon"><Icon name="plus" size={14} /></span>Add filter
      </button>
      <div className="pop-sep" />
      <div className="flex" style={{ padding: '0 9px 4px', justifyContent: 'flex-end', gap: 8 }}>
        <button className="link-btn" onClick={() => { setFilters([]); onChange([]); }}>Clear all</button>
        <button className="btn btn-primary btn-sm" onClick={() => onChange(filters)}>Apply</button>
      </div>
    </div>
  );
}

/* ---------------- host ---------------- */
const REGISTRY = {
  'create-menu': CreateMenu, 'New deal': NewDeal, 'New lead': NewLead, 'New contact': NewContact,
  'New company': NewCompany, 'New project': NewProject, 'New task': NewTask, 'New event': NewEvent,
  'New record': NewRecord, 'New page': NewPage, 'Invite people': InvitePeople,
  'New automation': NewAutomation, 'Import CSV': ImportCsv, 'Compose email': ComposeEmail,
  'Share': Share, 'Upgrade': Upgrade, 'Log activity': LogActivity,
};

export default function DialogHost({ dialog, close }) {
  if (!dialog) return null;
  const { name, props } = dialog;
  if (name === 'Delete confirmation') return <DeleteConfirm close={close} {...props} />;
  if (name === 'Convert lead to deal') return <ConvertLead close={close} {...props} />;
  const Cmp = REGISTRY[name];
  return Cmp ? <Cmp close={close} {...props} /> : null;
}
