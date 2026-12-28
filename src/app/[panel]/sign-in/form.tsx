"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { type FormEvent, useState } from "react";

export default function AdminSignIn({ dashboardPath }: { dashboardPath: string }) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const fields = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: fields.get("username"), password: fields.get("password") }),
      });
      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error);
      }
      window.location.replace(dashboardPath);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not sign in. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="admin-sign-in">
      <header className="shell masthead">
        <Link className="brand" href="/">
          <Image className="brand-mark" src="/uit-logo.png" alt="" width={40} height={36} loading="eager" />
          <span>Fresher Welcome <strong>2027</strong></span>
        </Link>
        <Link className="masthead-link" href="/"><ArrowLeft size={16} aria-hidden="true" /> Public ballot</Link>
      </header>
      <main className="sign-in-main">
        <section className="sign-in-card" aria-labelledby="sign-in-heading">
          <span className="sign-in-mark"><LockKeyhole size={20} aria-hidden="true" /></span>
          <h1 id="sign-in-heading">Admin sign-in</h1>
          <p>Sign in to manage voting and view results.</p>

          <form className="sign-in-form" method="post" onSubmit={signIn}>
            <div className="sign-in-field">
              <label htmlFor="admin-username">Username</label>
              <input id="admin-username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
            </div>
            <div className="sign-in-field">
              <label htmlFor="admin-password">Password</label>
              <div className="sign-in-password">
                <input id="admin-password" name="password" autoComplete="current-password" type={visible ? "text" : "password"} required />
                <button type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>
                  {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
            </div>
            {error && <p className="error-note" role="alert">{error}</p>}
            <button className="action action-primary" disabled={busy} type="submit">
              {busy ? "Signing in…" : "Sign in"}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
