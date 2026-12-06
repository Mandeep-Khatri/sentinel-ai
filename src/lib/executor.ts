import type { ActionId, Execution } from "./types";
import { ACTIONS } from "./bandit";
import type { Rng } from "./random";

/**
 * Action execution sits behind this adapter. The prototype ships a mock that never touches a
 * live system; a real connector can replace `mockExecutor` later without changing triage.
 */
export interface ActionExecutor {
  execute(action: ActionId, rng: Rng): Execution | undefined;
}

/** Remediations fail about 6% of the time and get one retry. Non-remediations are not executed. */
export const mockExecutor: ActionExecutor = {
  execute(action, rng) {
    if (ACTIONS[action].decision !== "REMEDIATED") return undefined;
    if (rng() > 0.06) return { status: "success", attempts: 1 };
    return rng() < 0.8 ? { status: "retried", attempts: 2 } : { status: "failed", attempts: 2 };
  },
};
