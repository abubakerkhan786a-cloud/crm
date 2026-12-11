import React from 'react';
import { Modal } from './ui.jsx';

const GROUPS = [
  ['NAVIGATION', [['Search anything', '⌘K'], ['Go to dashboard', 'G D'], ['Go to inbox', 'G I'], ['Go to deals', 'G E']]],
  ['CREATE & EDIT', [['Create record', 'C'], ['New task', 'T'], ['Edit field', 'E'], ['Save', '⌘⏎']]],
  ['GENERAL', [['Open shortcuts', '?'], ['Close overlay', 'esc'], ['Toggle sidebar', '⌘B'], ['Log activity', '⌘L']]],
];

export default function ShortcutsModal({ open, onClose }) {
  if (!open) return null;
  return (
    <Modal title="Keyboard shortcuts" sub="Account menu · Keyboard shortcuts · ⌘/" onClose={closeOn(onClose)}>
      {GROUPS.map(([label, rows]) => (
        <div key={label}>
          <div className="pop-label">{label}</div>
          {rows.map(([name, keys]) => (
            <div key={name} className="flex" style={{ justifyContent: 'space-between', padding: '6px 9px' }}>
              <span style={{ fontSize: 13.5 }}>{name}</span>
              <span className="kbd">{keys}</span>
            </div>
          ))}
        </div>
      ))}
    </Modal>
  );
}
function closeOn(fn) { return fn; }
