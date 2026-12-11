import React, { useState } from 'react';
import useFetch from '../lib/useFetch.js';
import Icon from '../components/Icon.jsx';
import { Avatar, Badge, toast } from '../components/ui.jsx';
import { useDialogs } from '../components/dialogs.jsx';
import { api } from '../lib/api.js';

const SUGGESTED = ['Thursday 4pm works', 'Share CFO agenda', 'Confirm countersign date'];

export default function Inbox() {
  const { data: convs, reload } = useFetch('/conversations');
  const [selId, setSelId] = useState(null);
  const [tab, setTab] = useState('All 18');
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState('');
  const [openThread, setOpenThread] = useState(null);
  const { openDialog } = useDialogs();

  React.useEffect(() => {
    if (convs && convs.length && selId === null) setSelId(convs[0].id);
  }, [convs, selId]);

  const { data: thread } = useFetch(selId ? `/conversations/${selId}` : null, [selId]);

  if (!convs) return null;
  const unread = convs.filter(c => c.unread).length;

  const pick = async (c) => {
    setSelId(c.id);
    setDraft('');
    if (c.unread) {
      await api.post(`/conversations/${c.id}/read`);
      reload();
    }
  };

  const markAll = async () => {
    await api.post('/conversations/read-all');
    toast('All conversations marked as read');
    reload();
  };

  const send = async () => {
    if (!draft.trim() || !selId) return;
    await api.post(`/conversations/${selId}/reply`, { body: draft.trim() });
    setDraft('');
    toast('Reply sent');
    reload();
  };

  const filtered = convs.filter(c => {
    if (tab === 'Mentions 4' && !c.subject.toLowerCase().includes('re:') && !c.unread) return false;
    if (tab === 'Assigned 6' && !['Daniel Okafor', 'Sofia Bergström', 'Elliot Chen', 'Nina Petrova', 'Ava Lindberg', 'Theo Marchand'].includes(c.contact_name)) return false;
    if (q && !`${c.contact_name} ${c.subject} ${c.snippet}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page page-wide" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="page-header">
        <div>
          <div className="page-title">Inbox</div>
          <div className="page-sub">18 unread · 4 conversations need a reply today</div>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary" onClick={markAll}>Mark all read</button>
          <button className="btn btn-secondary" onClick={() => toast('Inbox rules')}>Rules</button>
          <button className="btn btn-primary" onClick={() => openDialog('Compose email')}><Icon name="plus" size={14} />Compose</button>
        </div>
      </div>

      <div className="inbox-grid mt-2">
        <div className="inbox-list">
          <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
            <div className="search-row"><Icon name="search" size={13} />
              <input className="input" placeholder="Search messages" value={q} onChange={e => setQ(e.target.value)} />
            </div>
            <div className="tabs mt-2" style={{ marginBottom: 0 }}>
              {['All 18', 'Mentions 4', 'Assigned 6'].map(t => (
                <div key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</div>
              ))}
            </div>
          </div>

          {filtered.map(c => (
            <div key={c.id} className={`conv-item ${c.unread ? 'unread' : ''} ${selId === c.id ? 'sel' : ''}`} onClick={() => pick(c)}>
              <div className="conv-top">
                <Avatar name={c.contact_name} size={22} />
                <span className="conv-name">{c.contact_name}</span>
                <span className="conv-time">{c.updated_label}</span>
              </div>
              <div className="conv-subject">{c.subject}</div>
              <div className="conv-snippet">{c.snippet}</div>
            </div>
          ))}
          <div className="table-footer" style={{ padding: '10px 14px' }}>
            <span>{convs.length} conversations</span>
            <button className="link-btn" onClick={() => toast('Archive')}>View archive</button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          {thread && (
            <>
              <div style={{ padding: '14px 22px', borderBottom: '1px solid var(--border)' }}>
                <div className="flex">
                  <b style={{ fontSize: 14 }}>{thread.contact_name} {thread.company && thread.company !== 'Internal' ? `· ${thread.company}` : ''}</b>
                  {thread.deal_context && <Badge tone="orange">{thread.deal_context}</Badge>}
                  <span className="spacer" />
                  <button className="btn btn-ghost btn-sm" onClick={() => toast('Conversation archived')}><Icon name="archive" size={14} /></button>
                </div>
                <div className="small mt-1" style={{ fontWeight: 600, color: 'var(--text-2)' }}>{thread.subject} — Q2 start date</div>
              </div>

              <div className="thread grow">
                {thread.messages.length > 7 && <div className="small muted" style={{ textAlign: 'center', marginBottom: 16 }}>{thread.messages.length - 7} earlier messages</div>}
                {thread.messages.slice(-7).map((m, i) => (
                  m.internal ? (
                    <div key={i} className="msg-internal">
                      <div className="msg-head"><span className="msg-sender">{m.sender}</span><span className="msg-time">{m.time_label}</span><span className="msg-label">Internal note</span></div>
                      <div className="msg-body">{m.body}</div>
                      <div className="vis">Visible to your team only</div>
                    </div>
                  ) : (
                    <div key={i} className="msg">
                      <Avatar name={m.initials || m.sender} size={26} />
                      <div className="msg-main">
                        <div className="msg-head"><span className="msg-sender">{m.sender}</span><span className="msg-time">{m.time_label}</span></div>
                        <div className="msg-body">{m.body}</div>
                        {m.attachment && (
                          <div className="row-item mt-1" style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px', maxWidth: 380 }}>
                            <Icon name="attach" size={14} />
                            <div className="grow">
                              <div style={{ fontSize: 12.5, fontWeight: 600 }}>{m.attachment}</div>
                              <div className="small muted">{m.attachment_meta}</div>
                            </div>
                            <Icon name="external" size={13} />
                          </div>
                        )}
                      </div>
                    </div>
                  )
                ))}
              </div>

              <div className="composer">
                <div className="sugg">
                  <span className="small muted">Suggested</span>
                  {SUGGESTED.map(s => <button key={s} onClick={() => setDraft(s)}>{s}</button>)}
                </div>
                <textarea value={draft} onChange={e => setDraft(e.target.value)} placeholder={`Reply to ${thread.contact_name.split(' ')[0]}…`}
                  onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(); }} />
                <div className="composer-foot">
                  <button className="btn btn-ghost btn-sm" onClick={() => toast('Attach a file')}><Icon name="attach" size={14} /></button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { api.post(`/conversations/${thread.id}/reply`, { body: draft.trim(), internal: true }).then(() => { setDraft(''); toast('Internal note added'); reload(); }); }}><Icon name="note" size={14} /></button>
                  <span className="spacer" />
                  <span className="small muted">⌘⏎ to send</span>
                  <button className="btn btn-primary" onClick={send}>Send</button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
