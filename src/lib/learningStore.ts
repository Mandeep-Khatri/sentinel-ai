import type { ActionId, FeedbackKind } from "./types";
import { updateBandit, type BanditState } from "./bandit";

/** Analyst judgments kept in this browser so the bandit's scores survive a refresh. */
export interface LearningUpdate {
  ctx: string;
  action: ActionId;
  reward: 0 | 1;
  at: number;
  by: string;
  ticketId: string;
  kind: FeedbackKind;
}

const KEY = "sentinel-ai.analyst-learning.v1";
const MAX_UPDATES = 400;

const ACTIONS: readonly ActionId[] = [
  "quarantine_email",
  "reset_credentials",
  "revoke_session",
  "isolate_host",
  "block_ip",
  "block_transfer",
  "escalate",
  "watchlist",
  "close_benign",
];

function valid(u: unknown): u is LearningUpdate {
  if (!u || typeof u !== "object") return false;
  const o = u as LearningUpdate;
  return (
    typeof o.ctx === "string" &&
    ACTIONS.includes(o.action) &&
    (o.reward === 0 || o.reward === 1) &&
    typeof o.at === "number" &&
    typeof o.ticketId === "string"
  );
}

export function loadLearning(): LearningUpdate[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { updates?: unknown[] };
    if (!Array.isArray(parsed.updates)) return [];
    return parsed.updates.filter(valid).slice(-MAX_UPDATES);
  } catch {
    return [];
  }
}

export function saveLearning(updates: LearningUpdate[]) {
  window.localStorage.setItem(KEY, JSON.stringify({ updates: updates.slice(-MAX_UPDATES) }));
}

export function appendLearning(updates: LearningUpdate[]) {
  const next = [...loadLearning(), ...updates].slice(-MAX_UPDATES);
  saveLearning(next);
  return next;
}

export function clearLearning() {
  window.localStorage.removeItem(KEY);
}

/** Replay saved analyst judgments on top of a freshly warm-started policy. */
export function applyLearning(bandit: BanditState, updates: LearningUpdate[]): BanditState {
  return updates.reduce((state, u) => updateBandit(state, u.ctx, u.action, u.reward), bandit);
}
