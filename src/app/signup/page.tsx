"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthField, AuthFrame, authInputClass } from "@/components/AuthFrame";
import { useAuth } from "@/lib/auth";
import type { AnalystRole } from "@/lib/orgs";

export default function SignupPage() {
  const { ready, account, signup } = useAuth();
  const router = useRouter();
  const [orgName, setOrgName] = useState("");
  const [orgCode, setOrgCode] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AnalystRole>("Security Analyst");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ready && account) router.replace("/");
  }, [ready, account, router]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const message = signup({ orgName, orgCode, name, email, role, password, confirm });
    setError(message);
    if (!message) router.push("/");
  };

  if (!ready) return <div className="min-h-screen bg-canvas" />;
  if (account) return <div className="min-h-screen bg-canvas" />;

  return (
    <AuthFrame
      title="Create an organization"
      subtitle="This sets up the workspace and the first analyst account. You can sign out and sign back in with these details."
      footer={
        <>
          Already have an organization?{" "}
          <Link href="/login" className="font-semibold text-accent hover:text-accent-strong">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="panel space-y-4 p-5">
        <AuthField label="Organization name">
          <input value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Harbor Mutual" className={authInputClass} />
        </AuthField>
        <AuthField label="Organization code">
          <input
            value={orgCode}
            onChange={(e) => setOrgCode(e.target.value)}
            placeholder="harbor"
            autoCapitalize="none"
            className={authInputClass}
          />
        </AuthField>
        <AuthField label="Your name">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" className={authInputClass} />
        </AuthField>
        <AuthField label="Work email">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex.rivera@harbor.example"
            className={authInputClass}
          />
        </AuthField>
        <AuthField label="Role">
          <select value={role} onChange={(e) => setRole(e.target.value as AnalystRole)} className={authInputClass}>
            <option>Security Analyst</option>
            <option>Org Admin</option>
          </select>
        </AuthField>
        <div className="grid grid-cols-2 gap-3">
          <AuthField label="Password">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={authInputClass} />
          </AuthField>
          <AuthField label="Confirm">
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={authInputClass} />
          </AuthField>
        </div>
        {error && <p className="rounded-lg bg-sev-red/10 px-3 py-2 text-[12.5px] text-sev-red">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-lg bg-accent px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-accent-strong"
        >
          Create organization
        </button>
        <p className="text-[12px] leading-relaxed text-muted">
          Saved only in this browser. The code and email are what you will type on the sign-in page.
        </p>
      </form>
    </AuthFrame>
  );
}
