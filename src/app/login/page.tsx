"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthField, AuthFrame, authInputClass } from "@/components/AuthFrame";
import { useAuth } from "@/lib/auth";
import { DEMO_LOGIN } from "@/lib/orgs";

export default function LoginPage() {
  const { ready, account, login } = useAuth();
  const router = useRouter();
  const [orgCode, setOrgCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ready && account) router.replace("/");
  }, [ready, account, router]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const message = login(orgCode, email, password);
    setError(message);
    if (!message) router.push("/");
  };

  if (!ready) return <div className="min-h-screen bg-canvas" />;
  if (account) return <div className="min-h-screen bg-canvas" />;

  return (
    <AuthFrame
      title="Sign in"
      subtitle="Use your organization code and analyst account to open the workspace."
      footer={
        <>
          Setting up a new team?{" "}
          <Link href="/signup" className="font-semibold text-accent hover:text-accent-strong">
            Create an organization
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="panel space-y-4 p-5">
        <AuthField label="Organization code">
          <input
            value={orgCode}
            onChange={(e) => setOrgCode(e.target.value)}
            autoComplete="organization"
            placeholder="northwind"
            className={authInputClass}
          />
        </AuthField>
        <AuthField label="Work email">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            placeholder="sarah.kim@northwind.example"
            className={authInputClass}
          />
        </AuthField>
        <AuthField label="Password">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="Password"
            className={authInputClass}
          />
        </AuthField>
        {error && <p className="rounded-lg bg-sev-red/10 px-3 py-2 text-[12.5px] text-sev-red">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-lg bg-accent px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-accent-strong"
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => {
            setOrgCode(DEMO_LOGIN.orgCode);
            setEmail(DEMO_LOGIN.email);
            setPassword(DEMO_LOGIN.password);
            setError(null);
          }}
          className="w-full rounded-lg border border-line px-4 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:bg-ink/[0.03]"
        >
          Fill demo analyst
        </button>
        <p className="text-[12px] leading-relaxed text-muted">
          Demo organization <span className="font-medium text-ink">{DEMO_LOGIN.orgName}</span> · code{" "}
          <span className="font-mono text-ink">{DEMO_LOGIN.orgCode}</span> · {DEMO_LOGIN.email} · password{" "}
          <span className="font-mono text-ink">{DEMO_LOGIN.password}</span>
        </p>
      </form>
    </AuthFrame>
  );
}
