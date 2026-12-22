"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { request, errorText } from "@/lib/api";
import { adminToken } from "@/lib/adminAuth";
import { LogoStacked, Notice, Spinner } from "@/components/ui";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const r = await request<{ token: string }>("/api/admin/login", { method: "POST", json: { email, password } });
      adminToken.set(r.token);
      router.replace("/admin");
    } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 flex flex-col items-center gap-2"><LogoStacked className="h-44" /><span className="chip bg-brand-tint text-brand-dark">Admin console</span></div>
      <form onSubmit={submit} className="card animate-rise space-y-5 p-6 shadow-lift">
        <div>
          <h1 className="text-2xl">Sign in</h1>
          <p className="mt-1 text-sm text-ink-muted">Photo collection dashboard for the PetCard team.</p>
        </div>
        <label className="block">
          <span className="label">Email</span>
          <input className="input" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input className="input" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <Notice>{error}</Notice>}
        <button className="btn btn-primary w-full !py-3 text-base" disabled={busy}>{busy ? <><Spinner /> Signing in…</> : "Sign in"}</button>
      </form>
    </main>
  );
}
