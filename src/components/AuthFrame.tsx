import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

const BEATS = [
  "Sign in to your organization's workspace",
  "Review the live queue, including a ticket waiting for approval",
  "Submit a report and watch classification plus the bandit's choice",
  "Approve a high-impact action and record whether it was right",
  "Check Analytics for the policy versus the fixed playbook",
];

export function AuthFrame({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="hidden flex-col justify-between bg-ink px-12 py-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <ShieldCheck className="size-5" strokeWidth={2.2} />
          </div>
          <div>
            <div className="text-[18px] font-bold tracking-tight">
              Sentinel<span className="text-cyan-300">AI</span>
            </div>
            <div className="text-[10px] font-semibold tracking-[0.16em] text-white/60">SECURITY OPERATIONS</div>
          </div>
        </div>
        <div className="max-w-md">
          <h2 className="text-[32px] leading-tight font-bold tracking-tight">An analyst workspace for one organization.</h2>
          <p className="mt-4 text-[14px] leading-relaxed text-white/70">
            Each organization has its own sign-in. After login you work the queue the way a security analyst would: triage,
            approve, and teach the response policy.
          </p>
          <ol className="mt-8 space-y-3">
            {BEATS.map((beat, index) => (
              <li key={beat} className="flex items-start gap-3 text-[13.5px] text-white/85">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/10 text-[11px] font-semibold text-cyan-200">
                  {index + 1}
                </span>
                {beat}
              </li>
            ))}
          </ol>
        </div>
        <p className="text-[12px] text-white/45">Classroom demo. Accounts stay in this browser and do not create a real SOC tenant.</p>
      </section>

      <section className="grid place-items-center bg-canvas px-6 py-10">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="grid size-10 place-items-center rounded-xl bg-accent/12 ring-1 ring-accent/30">
              <ShieldCheck className="size-5 text-accent" strokeWidth={2.2} />
            </div>
            <div className="text-[17px] font-bold tracking-tight text-ink">
              Sentinel<span className="text-accent">AI</span>
            </div>
          </div>
          <h1 className="text-[26px] font-bold tracking-tight text-ink">{title}</h1>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
          <div className="mt-5 text-[13px] text-muted">{footer}</div>
        </div>
      </section>
    </div>
  );
}

export function AuthField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}

export const authInputClass =
  "w-full rounded-lg border border-line bg-panel px-3 py-2.5 text-[13.5px] text-ink outline-none transition-colors placeholder:text-subtle focus:border-accent/50";
