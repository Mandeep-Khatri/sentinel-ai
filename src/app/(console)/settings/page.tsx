"use client";

import { useEffect, useState } from "react";
import { Building2, Database, Settings, Sparkles } from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { useSimulation } from "@/lib/simulation";
import { useAnalyst } from "@/lib/auth";

export default function SettingsPage() {
  const { savedFeedback, resetLearning } = useSimulation();
  const analyst = useAnalyst();
  const [classifier, setClassifier] = useState<{ provider: string | null; model: string | null } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/classify")
      .then((res) => res.json())
      .then((data) => {
        if (active) setClassifier({ provider: data.provider ?? null, model: data.model ?? null });
      })
      .catch(() => {
        if (active) setClassifier({ provider: null, model: null });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <TopBar title="Settings" subtitle="Classifier, saved learning, and how feedback is judged." />
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel p-5 lg:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <Building2 className="size-4 text-accent" />
            <h2 className="text-[15px] font-semibold text-ink">Organization</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Workspace</div>
              <div className="mt-1 text-[14px] font-semibold text-ink">{analyst.orgName}</div>
            </div>
            <div>
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Sign-in code</div>
              <div className="mt-1 font-mono text-[14px] text-ink">{analyst.orgCode}</div>
            </div>
            <div>
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Signed in as</div>
              <div className="mt-1 text-[14px] font-semibold text-ink">{analyst.name}</div>
              <div className="text-[12px] text-muted">{analyst.role} · {analyst.email}</div>
            </div>
          </div>
        </section>
        <section className="panel p-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="size-4 text-accent" />
            <h2 className="text-[15px] font-semibold text-ink">Report classifier</h2>
          </div>
          <p className="text-[13px] leading-relaxed text-muted">
            Submitted reports use Gemini when <span className="font-mono text-[12px] text-ink">GEMINI_API_KEY</span> is set, otherwise
            OpenAI when <span className="font-mono text-[12px] text-ink">OPENAI_API_KEY</span> is set. With neither key, reports stay on
            the offline rules. A failed model call is escalated to an analyst. Identical reports are cached for one hour.
          </p>
          <p className="mt-3 text-[13px] text-ink">
            {classifier === null
              ? "Checking…"
              : classifier.provider
                ? `Active: ${classifier.provider} · ${classifier.model}`
                : "Active: offline rules (no API key on this server)"}
          </p>
        </section>

        <section className="panel p-5">
          <div className="mb-3 flex items-center gap-2">
            <Database className="size-4 text-accent" />
            <h2 className="text-[15px] font-semibold text-ink">Saved analyst feedback</h2>
          </div>
          <p className="text-[13px] leading-relaxed text-muted">
            Judgments you submit are stored in this browser and replayed onto the policy after a refresh. The simulated ticket feed
            still starts fresh. Nothing is sent to a database.
          </p>
          <p className="mt-3 text-[13px] text-ink">
            {savedFeedback === 1 ? "1 saved update in this browser." : `${savedFeedback} saved updates in this browser.`}
          </p>
          <button
            type="button"
            onClick={resetLearning}
            className="mt-4 rounded-lg border border-line px-3 py-1.5 text-[12.5px] font-semibold text-muted transition-colors hover:text-ink"
          >
            Clear saved feedback and restart session
          </button>
        </section>

        <section className="panel p-5 lg:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <Settings className="size-4 text-accent" />
            <h2 className="text-[15px] font-semibold text-ink">What “correct” means</h2>
          </div>
          <p className="max-w-3xl text-[13px] leading-relaxed text-muted">
            A response is correct when it is the appropriate action for the incident: the right containment, escalation, or closure.
            A fast decision is not automatically a correct one. Wrong-action feedback names the action that should have been taken,
            and wrong-category feedback names the threat type. Each judgment is attributed to the analyst using the dashboard and timestamped.
          </p>
        </section>
      </div>
    </>
  );
}
