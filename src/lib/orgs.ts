/** Classroom-demo directory. Accounts stay in this browser. This is not production authentication. */

export type AnalystRole = "Security Analyst" | "Org Admin";

export interface Organization {
  id: string;
  name: string;
  code: string;
  createdAt: number;
}

export interface OrgAccount {
  id: string;
  orgId: string;
  name: string;
  email: string;
  role: AnalystRole;
  password: string;
}

export interface Directory {
  orgs: Organization[];
  accounts: OrgAccount[];
}

export interface SessionAccount {
  id: string;
  name: string;
  email: string;
  role: AnalystRole;
  orgId: string;
  orgName: string;
  orgCode: string;
}

const DIRECTORY_KEY = "sentinel-ai.orgs.v1";
const SESSION_KEY = "sentinel-ai.session.v1";

export const DEMO_LOGIN = {
  orgName: "Northwind Security",
  orgCode: "northwind",
  name: "Sarah Kim",
  email: "sarah.kim@northwind.example",
  password: "sentinel",
  role: "Security Analyst" as AnalystRole,
};

const DEMO_ORG_ID = "org-northwind";
const DEMO_ACCOUNT_ID = "acct-sarah-kim";

function emptyDirectory(): Directory {
  return { orgs: [], accounts: [] };
}

function withDemo(dir: Directory): Directory {
  const orgs = dir.orgs.some((o) => o.code === DEMO_LOGIN.orgCode)
    ? dir.orgs
    : [
        { id: DEMO_ORG_ID, name: DEMO_LOGIN.orgName, code: DEMO_LOGIN.orgCode, createdAt: 0 },
        ...dir.orgs,
      ];
  const accounts = dir.accounts.some((a) => a.id === DEMO_ACCOUNT_ID || (a.orgId === DEMO_ORG_ID && a.email === DEMO_LOGIN.email))
    ? dir.accounts
    : [
        {
          id: DEMO_ACCOUNT_ID,
          orgId: DEMO_ORG_ID,
          name: DEMO_LOGIN.name,
          email: DEMO_LOGIN.email,
          role: DEMO_LOGIN.role,
          password: DEMO_LOGIN.password,
        },
        ...dir.accounts,
      ];
  return { orgs, accounts };
}

export function loadDirectory(): Directory {
  if (typeof window === "undefined") return withDemo(emptyDirectory());
  try {
    const raw = window.localStorage.getItem(DIRECTORY_KEY);
    const parsed = raw ? (JSON.parse(raw) as Directory) : emptyDirectory();
    const dir = withDemo({
      orgs: Array.isArray(parsed.orgs) ? parsed.orgs : [],
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
    });
    window.localStorage.setItem(DIRECTORY_KEY, JSON.stringify(dir));
    return dir;
  } catch {
    const dir = withDemo(emptyDirectory());
    window.localStorage.setItem(DIRECTORY_KEY, JSON.stringify(dir));
    return dir;
  }
}

function saveDirectory(dir: Directory) {
  window.localStorage.setItem(DIRECTORY_KEY, JSON.stringify(dir));
}

export function toSession(dir: Directory, accountId: string): SessionAccount | null {
  const account = dir.accounts.find((a) => a.id === accountId);
  if (!account) return null;
  const org = dir.orgs.find((o) => o.id === account.orgId);
  if (!org) return null;
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    orgId: org.id,
    orgName: org.name,
    orgCode: org.code,
  };
}

export function loadSession(dir: Directory): SessionAccount | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { accountId?: string };
    return parsed.accountId ? toSession(dir, parsed.accountId) : null;
  } catch {
    return null;
  }
}

export function persistSession(accountId: string | null) {
  if (!accountId) {
    window.localStorage.removeItem(SESSION_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify({ accountId }));
}

export function normalizeCode(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32);
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function login(dir: Directory, orgCode: string, email: string, password: string): { account: SessionAccount } | { error: string } {
  const code = normalizeCode(orgCode);
  const org = dir.orgs.find((o) => o.code === code);
  if (!org) return { error: "No organization uses that code." };
  const account = dir.accounts.find((a) => a.orgId === org.id && a.email === normalizeEmail(email));
  if (!account) return { error: "No analyst with that email is in this organization." };
  if (account.password !== password) return { error: "Password does not match." };
  const session = toSession(dir, account.id);
  if (!session) return { error: "Could not open that account." };
  persistSession(account.id);
  return { account: session };
}

export interface SignupInput {
  orgName: string;
  orgCode: string;
  name: string;
  email: string;
  role: AnalystRole;
  password: string;
  confirm: string;
}

export function signup(dir: Directory, input: SignupInput): { directory: Directory; account: SessionAccount } | { error: string } {
  const name = input.orgName.trim().replace(/\s+/g, " ");
  const code = normalizeCode(input.orgCode);
  const analyst = input.name.trim().replace(/\s+/g, " ");
  const email = normalizeEmail(input.email);
  if (name.length < 2) return { error: "Enter the organization name." };
  if (code.length < 3) return { error: "Organization code needs at least 3 letters or numbers." };
  if (dir.orgs.some((o) => o.code === code)) return { error: "That organization code is already in use." };
  if (analyst.length < 2) return { error: "Enter the analyst's name." };
  if (!email.includes("@") || email.startsWith("@") || email.endsWith("@")) return { error: "Enter a work email." };
  if (input.password.length < 6) return { error: "Use a password of at least 6 characters." };
  if (input.password !== input.confirm) return { error: "Passwords do not match." };

  const org: Organization = { id: `org-${crypto.randomUUID()}`, name, code, createdAt: Date.now() };
  const account: OrgAccount = {
    id: `acct-${crypto.randomUUID()}`,
    orgId: org.id,
    name: analyst,
    email,
    role: input.role,
    password: input.password,
  };
  const directory: Directory = { orgs: [...dir.orgs, org], accounts: [...dir.accounts, account] };
  saveDirectory(directory);
  persistSession(account.id);
  const session = toSession(directory, account.id);
  if (!session) return { error: "Could not open the new workspace." };
  return { directory, account: session };
}
