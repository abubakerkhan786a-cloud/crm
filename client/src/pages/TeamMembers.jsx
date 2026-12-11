import React, { useState } from 'react';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, Checkbox, toast, useClickOutside } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';
import { useAuth } from '../lib/auth.jsx';
import { api } from '../lib/api.js';

function Menu({ open, onClose, onAction }) {
  const ref = useClickOutside(onClose);
  if (!open) return null;
  return (
    <div ref={ref} className="popover" style={{ position: 'absolute', top: 34, right: 0, zIndex: 30, width: 180 }}>
      {['Change role', 'Manage teams', 'Pause access', 'Copy email', 'Remove member'].map(a => (
        <div key={a} className={`pop-item ${a === 'Remove member' ? 'danger' : ''}`} style={a === 'Remove member' ? { color: 'var(--red)' } : null}
          onClick={() => { onAction(a); onClose(); }}>{a}</div>
      ))}
    </div>
  );
}

export default function TeamMembers() {
  const { data } = useFetch('/team');
  const { openDialog } = useDialogs();
  const { user } = useAuth();
  const [tab, setTab] = useState('Members');
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('All roles');
  const [teamFilter, setTeamFilter] = useState('All teams');
  const [menuFor, setMenuFor] = useState(null);
  const [selected, setSelected] = useState([]);

  if (!data) return null;
  const { members, stats } = data;
  const teams = [...new Set(members.flatMap(m => (m.teams || '').split(',').map(t => t.trim())).filter(Boolean))];
  const teamsList = ['All teams', ...teams];

  const filtered = members.filter(m => {
    if (q && !(`${m.name} ${m.email} ${m.teams}`.toLowerCase().includes(q.toLowerCase()))) return false;
    if (roleFilter !== 'All roles' && m.role !== roleFilter.replace(/s$/, '')) return false;
    if (teamFilter !== 'All teams' && !(m.teams || '').toLowerCase().includes(teamFilter.toLowerCase())) return false;
    if (tab === 'Invitations') return m.status === 'Invited';
    return true;
  });

  const toggleSel = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const act = async (a, m) => {
    if (a === 'Pause access') {
      const paused = m.status === 'Paused';
      await api.patch(`/users/${m.id}`, { status: paused ? 'Active' : 'Paused' });
      toast(paused ? `${m.name} reactivated` : `${m.name} paused`);
      window.dispatchEvent(new Event('trellis:refresh'));
    } else if (a === 'Remove member') {
      await api.del(`/users/${m.id}`);
      toast(`${m.name} removed`);
      window.dispatchEvent(new Event('trellis:refresh'));
    } else if (a === 'Copy email') {
      toast('Email copied');
    } else {
      toast(a);
    }
  };
  const roleChange = async (m, role) => {
    await api.patch(`/users/${m.id}`, { role });
    toast(`${m.name} is now ${role.toLowerCase()}`);
    window.dispatchEvent(new Event('trellis:refresh'));
  };

  const statusBadge = (m) => {
    if (m.status === 'Invited') return <Badge tone="blue">Invited</Badge>;
    if (m.status === 'Paused') return <Badge tone="orange">Paused</Badge>;
    return <Badge tone="green" dot>Active</Badge>;
  };

  return (
    <div className="page page-wide">
      <div className="page-header">
        <div>
          <div className="page-title">Team members</div>
          <div className="page-sub">11 members · 12 seats on the Business plan · 1 invitation pending</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={() => toast('Exported as CSV')}><Icon name="export" size={14} />Export</button>
          <button className="btn btn-primary" onClick={() => openDialog('Invite people')}><Icon name="plus" size={14} />Invite people</button>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-card" style={{ minWidth: 240 }}>
          <div className="stat-label">Seats in use</div>
          <div className="stat-value">11 of 12</div>
          <div className="stat-delta">1 seat available · renews 1 April 2025</div>
        </div>
        <div className="stat-card" style={{ minWidth: 110 }}><div className="stat-label">Admins</div><div className="stat-value">2</div></div>
        <div className="stat-card" style={{ minWidth: 110 }}><div className="stat-label">Members</div><div className="stat-value">6</div></div>
        <div className="stat-card" style={{ minWidth: 110 }}><div className="stat-label">Guests</div><div className="stat-value">2</div></div>
        <div className="stat-card" style={{ minWidth: 130 }}><div className="stat-label">Pending invites</div><div className="stat-value">1</div></div>
        <div className="stat-card" style={{ minWidth: 180 }}>
          <div className="stat-label">Business plan</div>
          <button className="link-btn" onClick={() => toast('Opening billing…')}>Manage billing →</button>
        </div>
      </div>

      <div className="tabs mt-3">
        {[['Members', members.length], ['Roles & permissions', null], ['Invitations', stats.pending], ['Audit log', null]].map(([t, c]) => (
          <div key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t}{c ? <span className="count">{c}</span> : null}
          </div>
        ))}
      </div>

      {tab === 'Members' && (
        <>
          <div className="toolbar mt-2">
            <div className="search-row"><Icon name="search" size={13} />
              <input className="input" placeholder="Search by name, email or team" value={q} onChange={e => setQ(e.target.value)} />
            </div>
            <div className="select-wrap">
              <select className="input" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
                {['All roles', 'Admin', 'Member', 'Guest'].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="select-wrap">
              <select className="input" value={teamFilter} onChange={e => setTeamFilter(e.target.value)}>
                {teamsList.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <span className="small muted">Sorted by last active</span>
            {selected.length > 0 && (
              <button className="btn btn-danger btn-sm" onClick={() => { toast(`${selected.length} members removed`); setSelected([]); }}>Remove {selected.length}</button>
            )}
          </div>

          <table className="table mt-2">
            <thead>
              <tr style={{ gridTemplateColumns: '28px 2.2fr 0.8fr 1.4fr 1fr 0.9fr 40px' }}>
                <th></th><th>Member</th><th>Role</th><th>Teams</th><th>Last active</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(m => (
                <tr key={m.id} style={{ gridTemplateColumns: '28px 2.2fr 0.8fr 1.4fr 1fr 0.9fr 40px' }}>
                  <td style={{ paddingTop: 12 }}><Checkbox checked={selected.includes(m.id)} onChange={() => toggleSel(m.id)} /></td>
                  <td>
                    <div className="flex" style={{ gap: 9 }}>
                      <Avatar name={m.initials || m.name} size={26} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{m.name}{m.email === user?.email && <span className="muted" style={{ fontWeight: 400 }}> · You</span>}</div>
                        <div className="small muted">{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <select className="input" style={{ padding: '3px 6px', fontSize: 12 }} value={m.role} disabled={m.email === user?.email}
                      onChange={e => roleChange(m, e.target.value)}>
                      {['Admin', 'Member', 'Guest'].map(r => <option key={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="small">{(m.teams || '').split(',').map(t => t.trim()).filter(Boolean).map(t => <span key={t} className="tag">{t}</span>)}</td>
                  <td className="small" style={{ color: 'var(--text-2)' }}>{m.last_active || '—'}</td>
                  <td>{statusBadge(m)}</td>
                  <td style={{ position: 'relative' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setMenuFor(menuFor === m.id ? null : m.id)}><Icon name="dots" size={14} /></button>
                    <Menu open={menuFor === m.id} onClose={() => setMenuFor(null)} onAction={(a) => act(a, m)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="table-footer">
            <span>11 of 12 seats assigned · Last synced with SCIM 4 minutes ago</span>
            <button className="link-btn" onClick={() => toast('Roles & permissions')}>Manage roles & permissions →</button>
          </div>
        </>
      )}

      {tab === 'Roles & permissions' && (
        <div className="card card-pad mt-2" style={{ maxWidth: 640 }}>
          <div className="card-title">Role capabilities</div>
          <table className="table mt-2">
            <thead><tr style={{ gridTemplateColumns: '1.4fr 1fr 1fr 1fr' }}><th>Capability</th><th>Admin</th><th>Member</th><th>Guest</th></tr></thead>
            <tbody>
              {[
                ['Manage members & seats', true, false, false],
                ['Edit deals & pipeline', true, true, false],
                ['Edit documents', true, true, false],
                ['View reports', true, true, false],
                ['Comment & mention', true, true, true],
              ].map(([c, a, m, g]) => (
                <tr key={c} style={{ gridTemplateColumns: '1.4fr 1fr 1fr 1fr' }}>
                  <td style={{ fontSize: 13 }}>{c}</td>
                  {[a, m, g].map((v, i) => <td key={i}>{v ? <Icon name="check" size={14} /> : <span className="muted">—</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Invitations' && (
        <div className="card mt-2" style={{ maxWidth: 640 }}>
          {members.filter(m => m.status === 'Invited').map(m => (
            <div key={m.id} className="flex card-pad" style={{ gap: 10, borderBottom: '1px solid var(--border)' }}>
              <Avatar name={m.initials || m.name} size={26} />
              <div className="grow">
                <div style={{ fontSize: 13, fontWeight: 600 }}>{m.name}</div>
                <div className="small muted">{m.email} · invited 2 days ago</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => toast('Invitation resent')}>Resend</button>
              <button className="btn btn-ghost btn-sm" onClick={() => act('Remove member', m)}><Icon name="x" size={14} /></button>
            </div>
          ))}
          {members.filter(m => m.status === 'Invited').length === 0 && <div className="card-pad muted">No pending invitations.</div>}
        </div>
      )}

      {tab === 'Audit log' && (
        <div className="card card-pad mt-2" style={{ maxWidth: 720 }}>
          {[
            ['Ada Whitfield invited Omar Haddad', '2 days ago'],
            ['Mei Lin paused access', '1 day ago'],
            ['Marcus Reed changed role for Lucas Moreau to Guest', '3 days ago'],
            ['SCIM sync completed · 11 seats provisioned', '4 minutes ago'],
          ].map(([t, w]) => (
            <div key={t} className="row-item"><span className="tl-icon" style={{ width: 28, height: 28 }}><Icon name="clock" size={13} /></span>
              <div className="grow"><div style={{ fontSize: 13 }}>{t}</div></div>
              <span className="small muted">{w}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
