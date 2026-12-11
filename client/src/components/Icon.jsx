import React from 'react';

const P = {
  home: 'M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5',
  inbox: 'M4 5h16v14H4zM4 12h5l2 3h2l2-3h5',
  users: 'M16 19c0-2.5-2-4-4.5-4S7 16.5 7 19M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm7 7c0-2-1.3-3.4-3-3.9M15.5 5.2a3 3 0 0 1 0 5.6',
  building: 'M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 9h5a1 1 0 0 1 1 1v11M4 21h17M8 8h2M8 12h2M8 16h2M17 13h1M17 17h1',
  deal: 'M4 7h16M4 7l5 5h6l5-5M4 7v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7M4 7V5',
  pipeline: 'M4 4h16v5H4zM4 10h16v5H4zM4 16h16v4H4z',
  target: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0',
  folder: 'M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z',
  check: 'M20 6 9 17l-5-5',
  calendar: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6',
  db: 'M12 4c4.4 0 8 1.1 8 2.5S16.4 9 12 9 4 7.9 4 6.5 7.6 4 12 4zM4 6.5v11C4 19 7.6 20 12 20s8-1 8-2.5v-11M4 12c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5',
  chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3',
  zap: 'M13 2 4 14h6l-1 8 9-12h-6z',
  team: 'M12 3 3 7l9 4 9-4zM7 11v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8-3a8 8 0 0 0-.2-1.6l2-1.5-2-3.4-2.3 1a8 8 0 0 0-2.8-1.6L14.3 2h-4l-.4 2.3a8 8 0 0 0-2.8 1.6l-2.3-1-2 3.4 2 1.5A8 8 0 0 0 4 12c0 .5.1 1.1.2 1.6l-2 1.5 2 3.4 2.3-1a8 8 0 0 0 2.8 1.6l.4 2.3h4l.4-2.3a8 8 0 0 0 2.8-1.6l2.3 1 2-3.4-2-1.5c.1-.5.2-1.1.2-1.6z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-5.2-5.2',
  bell: 'M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6M10 20a2 2 0 0 0 4 0',
  plus: 'M12 5v14M5 12h14',
  caret: 'M6 9l6 6 6-6',
  right: 'M9 6l6 6-6 6',
  left: 'M15 6l-6 6 6 6',
  x: 'M6 6l12 12M18 6 6 18',
  dots: 'M12 5.5a1 1 0 1 0 0 .01M12 12a1 1 0 1 0 0 .01M12 18.5a1 1 0 1 0 0 .01',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  phone: 'M6 3h3l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z',
  filter: 'M4 5h16l-6 7v5l-4 2v-7z',
  export: 'M12 15V4M8 7l4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  import: 'M12 4v11M8 12l4 4 4-4M4 5v3M20 5v3',
  edit: 'M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17zM13.5 6.5l3 3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  dup: 'M8 8V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-3M4 9a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v5l3 3',
  attach: 'M8 12l6-6a3 3 0 0 1 4 4l-8 8a4 4 0 0 1-6-6l7-7',
  note: 'M5 4h14v11l-5 5H5zM14 20v-5h5',
  meeting: 'M4 8h16v10H4zM9 8V5h6v3M12 12v2',
  link: 'M9 15l6-6M8 12l-2 2a3 3 0 0 0 4 4l2-2M16 12l2-2a3 3 0 0 0-4-4l-2 2',
  bolt: 'M13 2 4 14h6l-1 8 9-12h-6z',
  logout: 'M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M14 8l4 4-4 4M8 12h10',
  settings2: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M16 4v4M10 10v4M18 16v4',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  arrowUpRight: 'M7 17 17 7M9 7h8v8',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  board: 'M4 4h6v16H4zM14 4h6v10h-6z',
  timeline: 'M4 6h8M4 12h12M4 18h6M18 6h2M20 12h0M14 18h6',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19',
  moon: 'M20 13A8 8 0 1 1 11 4a6.5 6.5 0 0 0 9 9z',
  monitor: 'M4 5h16v10H4zM12 15v4M8 19h8',
  copy: 'M8 8V5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-3M4 9a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z',
  archive: 'M3 5h18v4H3zM5 9v10h14V9M10 13h4',
  arrowRight: 'M4 12h16M14 6l6 6-6 6',
  sparkles: 'M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4zM19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9z',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8c0-3.5 3-5.5 7-5.5s7 2 7 5.5',
  briefcase: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  flag: 'M6 21V4m0 0h11l-2.5 4L17 12H6',
  external: 'M14 4h6v6M20 4 11 13M9 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4',
};

export default function Icon({ name, size = 16, style, className }) {
  const d = P[name] || P.dots;
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d.split('M').filter(Boolean).map((seg, i) => <path key={i} d={`M${seg}`} />)}
    </svg>
  );
}
