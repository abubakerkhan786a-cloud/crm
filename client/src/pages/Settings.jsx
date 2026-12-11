import React, { useEffect, useState } from 'react';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Toggle, toast } from '../components/ui.jsx';
import { api } from '../lib/api.js';

const NAV = [
  ['PERSONAL', ['Profile', 'Notifications', 'Appearance']],
  ['WORKSPACE', ['General', 'Members & roles', 'Billing']],
  ['SECURITY', ['Security', 'Integrations', 'Data export']],
];

function Kv({ label, children }) {
  return (
    <div className="kv"><span>{label}</span><b>{children}</b></div>
  );
}

export default function Settings() {
  const { data } = useFetch('/settings');
  const [section, setSection] = useState('Profile');
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(true);
  const [notif, setNotif] = useState(null);
  const [theme, setTheme] = useState('Light');
  const [density, setDensity] = useState('Comfortable');

  useEffect(() => {
    if (data && !form) {
      setForm({ first: data.profile.name.split(' ')[0], last: data.profile.name.split(' ').slice(1).join(' '), email: data.profile.email, phone: data.profile.phone || '+1 (415) 555-0177', title: data.profile.job_title || '', timezone: data.profile.timezone || 'Pacific Time (PT)', bio: data.profile.bio || '' });
    }
    if (data && !notif) setNotif(data.notifications);
  }, [data]);

  if (!data || !form || !notif) return null;
  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setSaved(false); };

  const save = async () => {
    await api.patch('/settings/profile', { name: `${form.first} ${form.last}`.trim(), phone: form.phone, job_title: form.title, timezone: form.timezone, bio: form.bio });
    toast('Profile saved');
    setSaved(true);
    window.dispatchEvent(new Event('trellis:refresh'));
  };

  const toggleNotif = async (k) => {
    setNotif({ ...notif, [k]: !notif[k] });
    toast('Notification preference updated');
  };

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Settings</div>
          <div className="page-sub">Manage your profile, workspace and notification preferences</div>
        </div>
        <span className="badge" style={{ gap: 6 }}><span className="dot" style={{ background: 'var(--green)' }} />{saved ? 'All changes saved' : 'Unsaved changes'}</span>
      </div>

      <div className="settings-grid mt-2">
        <div className="settings-nav">
          {NAV.map(([group, items]) => (
            <React.Fragment key={group}>
              <div className="nav-group">{group}</div>
              {items.map(item => (
                <div key={item} className={`nav-item ${section === item ? 'active' : ''}`} onClick={() => setSection(item)}>
                  {item === 'Profile' && <Icon name="user" size={14} />}
                  {item === 'Notifications' && <Icon name="bell" size={14} />}
                  {item === 'Appearance' && <Icon name="sun" size={14} />}
                  {item === 'General' && <Icon name="gear" size={14} />}
                  {item === 'Members & roles' && <Icon name="team" size={14} />}
                  {item === 'Billing' && <Icon name="briefcase" size={14} />}
                  {item === 'Security' && <Icon name="shield" size={14} />}
                  {item === 'Integrations' && <Icon name="globe" size={14} />}
                  {item === 'Data export' && <Icon name="export" size={14} />}
                  {item}
                </div>
              ))}
            </React.Fragment>
          ))}
          <div className="small muted" style={{ padding: '18px 8px' }}>Trellis v2.4 · Business plan</div>
        </div>

        <div>
          {section === 'Profile' && (
            <div className="card card-pad" style={{ maxWidth: 620 }}>
              <div className="card-title">Profile</div>
              <div className="small muted">This is how you appear across the workspace</div>
              <div className="badge mt-2" tone="gray" style={{ display: 'inline-flex' }}>Workspace visible</div>

              <div className="flex mt-3" style={{ gap: 12 }}>
                <Avatar name={data.profile.initials} size={48} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{form.first} {form.last}</div>
                  <div className="small muted">JPG or PNG · 2 MB max</div>
                  <div className="flex mt-1" style={{ gap: 6 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => toast('Choose a file to upload')}>Upload</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => toast('Avatar removed')}>Remove</button>
                  </div>
                </div>
              </div>

              <div className="form-row mt-3">
                <div className="field"><label>First name</label><input className="input" value={form.first} onChange={set('first')} /></div>
                <div className="field"><label>Last name</label><input className="input" value={form.last} onChange={set('last')} /></div>
              </div>
              <div className="field"><label>Email</label><input className="input" value={form.email} disabled /></div>
              <div className="form-row">
                <div className="field"><label>Phone</label><input className="input" value={form.phone} onChange={set('phone')} /></div>
                <div className="field"><label>Job title</label><input className="input" value={form.title} onChange={set('title')} /></div>
              </div>
              <div className="field">
                <label>Timezone</label>
                <select className="input" value={form.timezone} onChange={set('timezone')}>
                  {['Pacific Time (PT)', 'Mountain Time (MT)', 'Central Time (CT)', 'Eastern Time (ET)', 'CET'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="field"><label>Bio</label><textarea className="textarea" rows={3} value={form.bio} onChange={set('bio')} /></div>

              <div className="form-actions">
                <span className="small muted">Last updated 2 days ago</span>
                <button className="btn btn-primary" onClick={save}>Save changes</button>
              </div>
            </div>
          )}

          {section === 'Notifications' && (
            <div className="card card-pad" style={{ maxWidth: 560 }}>
              <div className="card-title">Notifications</div>
              <div className="flex"><span className="small muted">Manage all</span></div>
              {[
                ['deal_updates', 'Deal updates', 'Stage changes and new deals'],
                ['mentions', 'Mentions & comments', 'When someone @mentions you'],
                ['task_reminders', 'Task reminders', 'Due dates and overdue tasks'],
                ['weekly_digest', 'Weekly digest', 'Monday summary of your pipeline'],
              ].map(([k, t, s]) => (
                <div key={k} className="row-item">
                  <div className="grow">
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{t}</div>
                    <div className="small muted">{s}</div>
                  </div>
                  <Toggle on={notif[k]} onChange={() => toggleNotif(k)} />
                </div>
              ))}
              <div className="divider" />
              <div className="flex">
                <span className="small" style={{ color: 'var(--text-2)' }}>Email notifications are on</span>
                <button className="link-btn" onClick={() => toast('Email settings')}>Manage email →</button>
              </div>
            </div>
          )}

          {section === 'Appearance' && (
            <div className="card card-pad" style={{ maxWidth: 560 }}>
              <div className="card-title">Appearance</div>
              <div className="small muted">Applies to this device</div>
              <div className="flex mt-3" style={{ gap: 8 }}>
                {[['Light', 'sun'], ['Dark', 'moon'], ['System', 'monitor']].map(([t, ic]) => (
                  <button key={t} className={`btn ${theme === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setTheme(t); toast(`Theme set to ${t}`); }}>
                    <Icon name={ic} size={14} />{t}
                  </button>
                ))}
              </div>
              <div className="field mt-3"><label>Accent color</label>
                <div className="flex" style={{ gap: 8 }}>
                  {['#0F7B5F', '#48607A', '#6940A5', '#B45309', '#B3382C'].map(c => (
                    <button key={c} onClick={() => toast('Accent updated')} style={{ width: 24, height: 24, borderRadius: 6, background: c, border: '2px solid transparent', cursor: 'pointer' }} />
                  ))}
                </div>
                <div className="form-hint">Used for actions and selections</div>
              </div>
              <div className="field"><label>Interface density</label>
                <div className="flex" style={{ gap: 8 }}>
                  {['Comfortable', 'Compact'].map(t => (
                    <button key={t} className={`btn ${density === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => { setDensity(t); toast(`Density: ${t}`); }}>{t}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'General' && (
            <div className="card card-pad" style={{ maxWidth: 560 }}>
              <div className="card-title">General</div>
              <Kv label="Workspace name">{data.workspace.name}</Kv>
              <Kv label="Plan">{data.workspace.plan}</Kv>
              <Kv label="Seats">{data.workspace.seats}</Kv>
              <Kv label="Version">{data.workspace.version}</Kv>
            </div>
          )}

          {section === 'Members & roles' && (
            <div className="card card-pad" style={{ maxWidth: 560 }}>
              <div className="card-title">Members & roles</div>
              <div className="small muted mb-2">Roles and seat management live with the rest of the team.</div>
              <a className="link-btn" href="/team">Open team members →</a>
            </div>
          )}

          {section === 'Billing' && (
            <div className="card card-pad" style={{ maxWidth: 560 }}>
              <div className="card-title">Billing</div>
              <Kv label="Plan">Business · $24 / seat / month</Kv>
              <Kv label="Seats in use">11 of 12</Kv>
              <Kv label="Next invoice">1 April 2025</Kv>
              <button className="btn btn-secondary mt-2" onClick={() => toast('Opening billing portal…')}>Manage billing</button>
            </div>
          )}

          {section === 'Security' && (
            <div className="card card-pad" style={{ maxWidth: 560 }}>
              <div className="card-title">Security</div>
              {[['Enforce SSO for all members', true], ['Require 2FA', true], ['SCIM provisioning', true]].map(([t, on]) => (
                <div key={t} className="row-item">
                  <div className="grow" style={{ fontSize: 13 }}>{t}</div>
                  <Toggle on={on} onChange={() => toast('Security setting updated')} />
                </div>
              ))}
            </div>
          )}

          {section === 'Integrations' && (
            <div className="card card-pad" style={{ maxWidth: 560 }}>
              <div className="card-title">Integrations</div>
              {['Slack', 'Google Workspace', 'Zoom', 'HubSpot import'].map(t => (
                <div key={t} className="row-item">
                  <span className="tl-icon" style={{ width: 30, height: 30 }}><Icon name="globe" size={14} /></span>
                  <div className="grow" style={{ fontSize: 13, fontWeight: 600 }}>{t}</div>
                  <button className="btn btn-secondary btn-sm" onClick={() => toast(`${t} connected`)}>Connect</button>
                </div>
              ))}
            </div>
          )}

          {section === 'Data export' && (
            <div className="card card-pad" style={{ maxWidth: 560 }}>
              <div className="card-title">Data export</div>
              <div className="small muted mb-2">Export workspace data as CSV or JSON archives.</div>
              <div className="flex" style={{ gap: 8 }}>
                <button className="btn btn-secondary" onClick={() => toast('CSV export started')}><Icon name="export" size={14} />Export CSV</button>
                <button className="btn btn-secondary" onClick={() => toast('JSON export started')}><Icon name="export" size={14} />Export JSON</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
