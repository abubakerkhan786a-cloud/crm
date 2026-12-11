import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { Avatar, Popover, useClickOutside, Modal, Badge } from './ui.jsx';
import { useAuth } from '../lib/auth.jsx';
import { api } from '../lib/api.js';
import DialogHost, { DialogsCtx } from './dialogs.jsx';
import CommandPalette from './CommandPalette.jsx';
import ShortcutsModal from './ShortcutsModal.jsx';

const NAV = [
  { icon: 'home', label: 'Home', to: '/' },
  { icon: 'inbox', label: 'Inbox', to: '/inbox', badge: 18 },
  { label: 'CRM', group: true },
  { icon: 'users', label: 'Contacts', to: '/contacts' },
  { icon: 'building', label: 'Companies', to: '/companies' },
  { icon: 'deal', label: 'Deals', to: '/deals' },
  { icon: 'pipeline', label: 'Sales pipeline', to: '/pipeline' },
  { icon: 'target', label: 'Leads', to: '/leads' },
  { label: 'WORKSPACE', group: true },
  { icon: 'folder', label: 'Projects', to: '/projects' },
  { icon: 'check', label: 'Tasks', to: '/tasks' },
  { icon: 'calendar', label: 'Calendar', to: '/calendar' },
  { icon: 'doc', label: 'Documents', to: '/documents' },
  { icon: 'db', label: 'Databases', to: '/databases' },
  { label: 'INSIGHTS', group: true },
  { icon: 'chart', label: 'Reports', to: '/reports' },
  { icon: 'zap', label: 'Automations', to: '/automations' },
  { label: 'ADMIN', group: true },
  { icon: 'team', label: 'Team members', to: '/team' },
  { icon: 'gear', label: 'Settings', to: '/settings' },
];

const CRUMB_LABEL = {
  '/': ['Northwind Studio', 'Dashboard'],
  '/inbox': ['Northwind Studio', 'Inbox'],
  '/contacts': ['Northwind Studio', 'Contacts'],
  '/companies': ['Northwind Studio', 'Companies'],
  '/deals': ['Northwind Studio', 'Deals'],
  '/pipeline': ['Northwind Studio', 'Sales pipeline'],
  '/leads': ['Northwind Studio', 'Leads'],
  '/projects': ['Northwind Studio', 'Projects'],
  '/tasks': ['Northwind Studio', 'Tasks'],
  '/calendar': ['Northwind Studio', 'Calendar'],
  '/documents': ['Northwind Studio', 'Documents'],
  '/databases': ['Northwind Studio', 'Databases'],
  '/reports': ['Northwind Studio', 'Reports & analytics'],
  '/automations': ['Northwind Studio', 'Automations'],
  '/team': ['Northwind Studio', 'Team members'],
  '/settings': ['Northwind Studio', 'Settings'],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [dialogs, setDialogs] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [wsOpen, setWsOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useClickOutside(() => setNotifOpen(false));
  const accountRef = useClickOutside(() => setAccountOpen(false));
  const wsRef = useClickOutside(() => setWsOpen(false));
  const createRef = useClickOutside(() => setCreateOpen(false));
  const openDialog = useCallback((name, props = {}) => setDialogs({ name, props }), []);

  useEffect(() => { api.get('/notifications').then(setNotifications).catch(() => {}); }, [loc.pathname]);
  useEffect(() => { setMobileOpen(false); }, [loc.pathname]);

  useEffect(() => {
    const h = (e) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen(true); }
      if (meta && e.key.toLowerCase() === 'b') { e.preventDefault(); setCollapsed(c => !c); }
      if (e.key === '?' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); setShortcutsOpen(true); }
      if (meta && e.key === '/') { e.preventDefault(); setShortcutsOpen(true); }
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);

  const unreadN = notifications.filter(n => !n.read).length;
  const crumb = CRUMB_LABEL[loc.pathname] || [null, null];
  const isDetail = /\d+$/.test(loc.pathname) && crumb[1];
  const detailCrumb = isDetail
    ? ({ '/contacts/': 'Contacts', '/companies/': 'Companies', '/deals/': 'Deals', '/leads/': 'Leads', '/projects/': 'Projects', '/documents/': 'Documents' }[loc.pathname.replace(/\d+\/?$/, '')] || crumb[1])
    : null;

  const CREATE_ITEMS = [
    ['New deal', 'deal', 'D'], ['New contact', 'users', ''], ['New company', 'building', ''],
    ['New lead', 'target', ''], ['New project', 'folder', ''], ['New task', 'check', 'T'],
    ['New page', 'doc', 'P'], ['Import CSV', 'import', ''],
  ];

  return (
    <DialogsCtx.Provider value={{ openDialog }}>
      <div className={`app ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
          <div className="sidebar-scroll">
            <div className="ws-header">
              <button className="ws-button" onClick={() => setWsOpen(true)}>
                <span className="ws-icon">NS</span>
                <span className="grow" style={{ textAlign: 'left' }}>
                  <span className="ws-name" style={{ display: 'block' }}>Northwind Studio</span>
                  <span className="ws-sub">Business · 9 seats</span>
                </span>
                <Icon name="caret" size={13} />
              </button>
            </div>
            <div className="search-row" onClick={() => setPaletteOpen(true)}>
              <Icon name="search" size={14} />
              <span>Search</span>
              <span className="kbd">⌘K</span>
            </div>
            <nav>
              {NAV.map((item, i) => item.group ? (
                <div className="nav-section" key={i}>{item.label}</div>
              ) : (
                <Link key={item.to} to={item.to}
                  className={`nav-item ${loc.pathname === item.to || (item.to !== '/' && loc.pathname.startsWith(item.to + '/')) ? 'active' : ''}`}>
                  <span className="nav-icon"><Icon name={item.icon} size={16} /></span>
                  {item.label}
                  {item.badge ? <span className="badge gray">{item.badge}</span> : null}
                </Link>
              ))}
            </nav>
            <div className="trial-card">
              <div className="t-title"><span>Business trial</span><span>9 days left</span></div>
              <div className="trial-bar"><div /></div>
              <div className="t-body">Upgrade to keep automations running.</div>
            </div>
          </div>
          <div className="user-card" onClick={() => setAccountOpen(true)} ref={undefined}>
            <Avatar name={user?.name || 'Ada Whitfield'} />
            <span className="u-meta">
              <span className="u-name" style={{ display: 'block' }}>{user?.name || 'Ada Whitfield'}</span>
              <span className="u-role">{user?.role || 'Admin'}</span>
            </span>
            <Icon name="dots" size={15} />
          </div>
        </aside>

        <main className="main">
          <div className="topbar">
            <button className="btn-ghost btn" style={{ padding: 4 }} onClick={() => setMobileOpen(o => !o)}>
              <Icon name="list" size={17} />
            </button>
            <div className="crumbs">
              {detailCrumb ? (
                <>
                  <Link className="crumb" to={loc.pathname.replace(/\d+\/?$/, '')}>{detailCrumb}</Link>
                  <span className="sep">/</span>
                  <span className="crumb">{crumb[1]}</span>
                </>
              ) : (
                <span className="crumb">{crumb[1]}</span>
              )}
            </div>
            <div className="topbar-right">
              <button className="topbar-search" onClick={() => setPaletteOpen(true)}>
                <Icon name="search" size={14} />
                <span>Search or jump to…</span>
                <span className="kbd">⌘K</span>
              </button>
              <div className="btn-split" ref={createRef} style={{ position: 'relative' }}>
                <button className="btn btn-primary btn-main" onClick={() => openDialog('create-menu')} style={{ borderRadius: '6px 0 0 6px' }}>Create</button>
                <button className="btn btn-primary btn-caret" onClick={() => setCreateOpen(o => !o)} style={{ background: 'var(--text)' }}>
                  <Icon name="caret" size={13} />
                </button>
                {createOpen && (
                  <Popover open onClose={() => setCreateOpen(false)} style={{ top: 36, right: 0, width: 200 }}>
                    <div className="pop-label">Create</div>
                    {CREATE_ITEMS.map(([label, icon, kbd]) => (
                      <button key={label} className="pop-item" onClick={() => { setCreateOpen(false); openDialog(label); }}>
                        <span className="pi-icon"><Icon name={icon} size={15} /></span>
                        {label}
                        {kbd && <span className="pi-kbd kbd">{kbd}</span>}
                      </button>
                    ))}
                  </Popover>
                )}
              </div>
              <button className="btn-ghost btn" style={{ padding: 5, position: 'relative' }} onClick={() => setNotifOpen(o => !o)} ref={notifRef}>
                <Icon name="bell" size={17} />
                {unreadN > 0 && <span style={{ position: 'absolute', top: 2, right: 2, width: 7, height: 7, borderRadius: '50%', background: 'var(--blue)' }} />}
              </button>
              <button onClick={() => setAccountOpen(o => !o)} style={{ borderRadius: '50%' }} ref={accountRef}>
                <Avatar name={user?.name || 'Ada Whitfield'} />
              </button>
            </div>
          </div>
          <div className="content">
            <Outlet />
          </div>
        </main>

        {notifOpen && <NotificationsPop notifRef={notifRef} items={notifications} onRead={() => setNotifications(ns => ns.map(n => ({ ...n, read: 1 })))} onClose={() => setNotifOpen(false)} />}
        {accountOpen && (
          <AccountPop
            anchor={accountRef} user={user} onClose={() => setAccountOpen(false)}
            onAction={(a) => {
              setAccountOpen(false);
              if (a === 'logout') logout();
              if (a === 'settings') nav('/settings');
              if (a === 'profile') nav('/settings');
              if (a === 'shortcuts') setShortcutsOpen(true);
              if (a === 'invite') openDialog('Invite people');
              if (a === 'notifications') nav('/settings');
            }}
          />
        )}
        {wsOpen && <WorkspacePop onClose={() => setWsOpen(false)} onSettings={() => { setWsOpen(false); nav('/settings'); }} />}
        <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
        <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
        <DialogHost dialog={dialogs} close={() => setDialogs(null)} />
      </div>
    </DialogsCtx.Provider>
  );
}

function NotificationsPop({ notifRef, items, onRead, onClose }) {
  const nav = useNavigate();
  return (
    <Popover open onClose={onClose} anchorRef={notifRef} style={{ top: 44, right: 14, width: 340, padding: 0 }}>
      <div className="pop-head" style={{ padding: '12px 14px 6px' }}>
        <b style={{ fontSize: 13.5 }}>Notifications</b>
        <button className="link-btn" style={{ marginLeft: 'auto' }} onClick={async () => { await api.post('/notifications/read-all'); onRead(); }}>Mark all read</button>
      </div>
      <div style={{ display: 'flex', gap: 10, padding: '0 14px 8px', borderBottom: '1px solid var(--border)' }}>
        {['All 18', 'Mentions 4', 'Assigned 6'].map((t, i) => (
          <span key={t} className={`small ${i === 0 ? '' : 'muted'}`} style={{ fontWeight: i === 0 ? 600 : 400 }}>{t}</span>
        ))}
      </div>
      <div style={{ maxHeight: 300, overflowY: 'auto' }}>
        {items.map(n => (
          <div key={n.id} className="row-item" style={{ alignItems: 'flex-start' }} onClick={() => { onClose(); nav(n.kind === 'team' ? '/team' : n.kind === 'deadline' ? '/pipeline' : '/inbox'); }}>
            <span className="dot" style={{ background: n.read ? 'var(--border-2)' : 'var(--blue)', marginTop: 5 }} />
            <span className="ri-main">
              <span className="ri-title" style={{ display: 'block' }}>{n.title}</span>
              <span className="ri-sub">{n.body}</span>
            </span>
            <span className="small muted">{n.time_label}</span>
          </div>
        ))}
      </div>
      <div className="pop-sep" />
      <button className="pop-item" onClick={() => { onClose(); nav('/'); }}><span className="pi-icon"><Icon name="clock" size={14} /></span>View all activity</button>
    </Popover>
  );
}

function AccountPop({ anchor, user, onClose, onAction }) {
  return (
    <Popover open onClose={onClose} anchorRef={anchor} style={{ top: 44, right: 14, width: 230 }}>
      <div className="pop-head">
        <Avatar name={user?.name} size="lg" />
        <span className="grow">
          <b style={{ fontSize: 13.5, display: 'block' }}>{user?.name}</b>
          <span className="small muted">{user?.email}</span>
        </span>
      </div>
      <div className="pop-sep" />
      <button className="pop-item" onClick={() => onAction('profile')}><span className="pi-icon"><Icon name="user" size={15} /></span>Profile</button>
      <button className="pop-item" onClick={() => onAction('notifications')}><span className="pi-icon"><Icon name="gear" size={15} /></span>Preferences</button>
      <button className="pop-item" onClick={() => onAction('shortcuts')}><span className="pi-icon"><Icon name="grid" size={15} /></span>Keyboard shortcuts<span className="pi-kbd kbd">⌘/</span></button>
      <div className="pop-item" style={{ cursor: 'default' }}>
        <span className="pi-icon"><Icon name="bell" size={15} /></span>Notifications
        <span className="pi-kbd badge green">On</span>
      </div>
      <div className="pop-sep" />
      <button className="pop-item" onClick={() => onAction('invite')}><span className="pi-icon"><Icon name="team" size={15} /></span>Invite teammates</button>
      <button className="pop-item" onClick={() => onAction('logout')}><span className="pi-icon"><Icon name="logout" size={15} /></span>Sign out</button>
    </Popover>
  );
}

function WorkspacePop({ onClose, onSettings }) {
  const workspaces = [
    ['NS', 'Northwind Studio', 'Business · 12 seats', true],
    ['HH', 'Halcyon Health', 'Team · 6 seats', false],
    ['AG', 'Arcadia Group', 'Business · 4 seats', false],
  ];
  return (
    <div className="overlay" style={{ justifyContent: 'flex-start', alignItems: 'flex-start', padding: '10px 0 0 12px', background: 'transparent' }} onMouseDown={onClose}>
      <div className="popover" style={{ position: 'static', width: 260 }} onMouseDown={e => e.stopPropagation()}>
        <div className="pop-label">Find a workspace</div>
        <div style={{ padding: '0 6px 4px' }}><input className="input" placeholder="Search workspaces…" autoFocus /></div>
        {workspaces.map(([abbr, name, meta, cur]) => (
          <button key={name} className="pop-item" onClick={onClose}>
            <span className="ws-icon">{abbr}</span>
            <span className="grow">
              <b style={{ fontSize: 13, display: 'block' }}>{name}</b>
              <span className="small muted">{meta}</span>
            </span>
            {cur && <Badge tone="green">Current</Badge>}
          </button>
        ))}
        <div className="pop-sep" />
        <button className="pop-item" onClick={onSettings}><span className="pi-icon"><Icon name="gear" size={15} /></span>Workspace settings</button>
        <button className="pop-item"><span className="pi-icon"><Icon name="plus" size={15} /></span>Create workspace</button>
      </div>
    </div>
  );
}
