"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

type Result = { id: string; nameMy: string; section: string; image: string; votes: number };
type Data = { isOpen: boolean; ballots: number; queen: Result[]; princess: Result[] };

export default function AdminPage() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    try { const response = await fetch("/api/admin/results", { cache: "no-store" }); const json = await response.json(); if (!response.ok) throw new Error(json.error); setData(json); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load results."); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  async function setOpen(isOpen: boolean) {
    setBusy(true); setError("");
    try { const response = await fetch("/api/admin/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isOpen }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not update voting."); }
    finally { setBusy(false); }
  }
  return <main className="shell"><header className="topbar"><a className="brand" href="/"><span className="brand-mark">UIT</span><span>FRESHER WELCOME <span style={{ color: "#9b9db0" }}>2027</span></span></a><a className="admin-link" href="/">← Public ballot</a></header>
    <section className="admin-wrap"><div className="admin-heading"><div><span className="eyebrow">✦ &nbsp; Organizer dashboard</span><h1>Voting control</h1><p>Queen and Princess results update from submitted ballots.</p></div><div className="admin-controls"><button className="small-button" onClick={() => void refresh()}>↻ Refresh</button><button className="small-button primary" disabled={busy || !data} onClick={() => void setOpen(!data?.isOpen)}>{busy ? "Saving…" : data?.isOpen ? "Close voting" : "Open voting"}</button></div></div>
      <div className="metrics"><div className="metric"><span>Voting status</span><strong>{data ? (data.isOpen ? "Open" : "Closed") : "—"}</strong></div><div className="metric"><span>Submitted ballots</span><strong>{data?.ballots ?? "—"}</strong></div><div className="metric"><span>Votes per ballot</span><strong>2</strong></div></div>
      {error && <p className="alert">{error}</p>}
      <div className="results-grid"><Results title="👑 Queen votes" rows={data?.queen ?? []} /><Results title="✨ Princess votes" rows={data?.princess ?? []} /></div>
    </section></main>;
}

function Results({ title, rows }: { title: string; rows: Result[] }) { return <section className="results-card"><h2>{title}</h2>{rows.length ? rows.map((row) => <div className="result-row" key={row.id}><Image src={row.image} alt="" width={42} height={52} /><div><div className="result-name" lang="my">{row.nameMy}</div><div className="result-section">Section {row.section}</div></div><span className="result-count">{row.votes}</span></div>) : <p className="loading">Loading vote totals…</p>}</section>; }
