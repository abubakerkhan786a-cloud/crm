import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = path.join(__dirname, '..', 'crm.db');

export function openDb() {
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

export function createSchema(db) {
  db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    initials TEXT NOT NULL,
    role TEXT DEFAULT 'Member',
    job_title TEXT DEFAULT '',
    teams TEXT DEFAULT '',
    status TEXT DEFAULT 'Active',
    last_active TEXT DEFAULT '',
    is_guest INTEGER DEFAULT 0,
    phone TEXT DEFAULT '',
    timezone TEXT DEFAULT 'Pacific Time (PT)',
    bio TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    domain TEXT DEFAULT '',
    industry TEXT DEFAULT '',
    employees INTEGER DEFAULT 0,
    annual_revenue TEXT DEFAULT '',
    owner_id INTEGER,
    lifecycle TEXT DEFAULT 'Prospect',
    address TEXT DEFAULT '',
    city TEXT DEFAULT '',
    arr TEXT DEFAULT '',
    health_score INTEGER DEFAULT 0,
    health_delta TEXT DEFAULT '',
    seat_usage TEXT DEFAULT '',
    open_tickets TEXT DEFAULT '',
    nps INTEGER DEFAULT 0,
    founded TEXT DEFAULT '',
    teams TEXT DEFAULT '',
    renewal_date TEXT DEFAULT '',
    contract TEXT DEFAULT '',
    payment_terms TEXT DEFAULT '',
    lifecycle_years TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    company_id INTEGER,
    owner_id INTEGER,
    job_title TEXT DEFAULT '',
    lead_source TEXT DEFAULT '',
    created_at TEXT DEFAULT '',
    last_contacted TEXT DEFAULT '',
    last_contacted_via TEXT DEFAULT '',
    city TEXT DEFAULT '',
    tags TEXT DEFAULT '[]',
    champion INTEGER DEFAULT 0,
    enterprise INTEGER DEFAULT 0,
    linkedin TEXT DEFAULT '',
    twitter TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS deals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    company_id INTEGER,
    contact_id INTEGER,
    stage TEXT DEFAULT 'Qualified',
    amount REAL DEFAULT 0,
    probability INTEGER DEFAULT 0,
    owner_id INTEGER,
    close_date TEXT DEFAULT '',
    deal_type TEXT DEFAULT '',
    lead_source TEXT DEFAULT '',
    next_step TEXT DEFAULT '',
    contract_term TEXT DEFAULT '',
    pipeline TEXT DEFAULT 'Enterprise pipeline',
    is_hot INTEGER DEFAULT 0,
    description TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    closed_at TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS line_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    deal_id INTEGER NOT NULL,
    product TEXT DEFAULT '',
    qty INTEGER DEFAULT 1,
    unit REAL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    company TEXT DEFAULT '',
    company_id INTEGER,
    job_title TEXT DEFAULT '',
    source TEXT DEFAULT '',
    owner_id INTEGER,
    status TEXT DEFAULT 'New',
    score INTEGER DEFAULT 0,
    fit INTEGER DEFAULT 0,
    engagement INTEGER DEFAULT 0,
    intent INTEGER DEFAULT 0,
    follow_up TEXT DEFAULT '',
    created_at TEXT DEFAULT '',
    last_touch TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    qualification TEXT DEFAULT '{}'
  );
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    context TEXT DEFAULT '',
    assignee_id INTEGER,
    due_date TEXT DEFAULT '',
    due_time TEXT DEFAULT '',
    priority TEXT DEFAULT 'Medium',
    status TEXT DEFAULT 'Open',
    project_id INTEGER,
    labels TEXT DEFAULT '[]',
    description TEXT DEFAULT '',
    created_by TEXT DEFAULT '',
    created_at TEXT DEFAULT '',
    completed_at TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS subtasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL,
    title TEXT DEFAULT '',
    done INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS attachments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER,
    name TEXT DEFAULT '',
    size TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    client TEXT DEFAULT '',
    status TEXT DEFAULT 'On track',
    progress INTEGER DEFAULT 0,
    owner_id INTEGER,
    members TEXT DEFAULT '[]',
    tasks_done INTEGER DEFAULT 0,
    tasks_total INTEGER DEFAULT 0,
    due_date TEXT DEFAULT '',
    health TEXT DEFAULT 'On track'
  );
  CREATE TABLE IF NOT EXISTS project_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    section TEXT DEFAULT '',
    title TEXT DEFAULT '',
    assignee_id INTEGER,
    comments INTEGER DEFAULT 0,
    due_date TEXT DEFAULT '',
    status TEXT DEFAULT 'todo',
    position INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS milestones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    name TEXT DEFAULT '',
    owner_id INTEGER,
    due TEXT DEFAULT '',
    status TEXT DEFAULT 'On track'
  );
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT DEFAULT '',
    end_time TEXT DEFAULT '',
    duration TEXT DEFAULT '',
    calendar TEXT DEFAULT 'Meetings',
    location TEXT DEFAULT '',
    deal_id INTEGER,
    attendees TEXT DEFAULT '[]',
    color TEXT DEFAULT 'blue'
  );
  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    icon TEXT DEFAULT '',
    section TEXT DEFAULT '',
    teamspace TEXT DEFAULT 'Teamspaces · Northwind Studio',
    owner TEXT DEFAULT 'Ada Whitfield',
    updated_at TEXT DEFAULT '',
    read_time TEXT DEFAULT '',
    content TEXT DEFAULT '{}'
  );
  CREATE TABLE IF NOT EXISTS db_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    database_key TEXT DEFAULT 'renewals',
    props TEXT DEFAULT '{}'
  );
  CREATE TABLE IF NOT EXISTS automations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    event_label TEXT DEFAULT '',
    action_label TEXT DEFAULT '',
    trigger_desc TEXT DEFAULT '',
    status TEXT DEFAULT 'Active',
    runs INTEGER DEFAULT 0,
    last_run TEXT DEFAULT '',
    health TEXT DEFAULT 'Healthy',
    version INTEGER DEFAULT 1,
    edited_by TEXT DEFAULT '',
    edited_at TEXT DEFAULT '',
    config TEXT DEFAULT '{}'
  );
  CREATE TABLE IF NOT EXISTS automation_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    automation_id INTEGER NOT NULL,
    time TEXT DEFAULT '',
    status TEXT DEFAULT 'Succeeded',
    triggered_by TEXT DEFAULT '',
    duration TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT DEFAULT 'Note',
    title TEXT DEFAULT '',
    body TEXT DEFAULT '',
    related_type TEXT DEFAULT '',
    related_id INTEGER,
    user_id INTEGER,
    created_at TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_name TEXT DEFAULT '',
    company TEXT DEFAULT '',
    subject TEXT DEFAULT '',
    snippet TEXT DEFAULT '',
    updated_label TEXT DEFAULT '',
    unread INTEGER DEFAULT 0,
    deal_context TEXT DEFAULT '',
    position INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL,
    sender TEXT DEFAULT '',
    initials TEXT DEFAULT '',
    sender_label TEXT DEFAULT '',
    time_label TEXT DEFAULT '',
    body TEXT DEFAULT '',
    attachment TEXT DEFAULT '',
    attachment_meta TEXT DEFAULT '',
    internal INTEGER DEFAULT 0,
    position INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT DEFAULT '',
    body TEXT DEFAULT '',
    time_label TEXT DEFAULT '',
    read INTEGER DEFAULT 0,
    kind TEXT DEFAULT 'activity'
  );
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    related_type TEXT DEFAULT '',
    related_id INTEGER,
    body TEXT DEFAULT '',
    author TEXT DEFAULT '',
    created_at TEXT DEFAULT ''
  );
  `);
}
