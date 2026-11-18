"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { request, errorText } from "@/lib/api";
import { adminToken } from "@/lib/adminAuth";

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
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <div className="mb-6 text-center text-xl font-extrabold text-brand">🐾 PetCard Admin</div>
      <form onSubmit={submit} className="card space-y-4 p-5">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Email</span>
          <input className="input" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Password</span>
          <input className="input" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
