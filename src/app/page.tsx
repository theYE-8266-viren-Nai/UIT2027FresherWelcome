"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import FingerprintJS from "@fingerprintjs/fingerprintjs";
import { candidates } from "@/lib/candidates";

type Status = { isOpen: boolean; hasVoted: boolean };

export default function Home() {
  const [status, setStatus] = useState<Status | null>(null);
  const [queen, setQueen] = useState("");
  const [princess, setPrincess] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  async function loadStatus() {
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      const result = await response.json();
      setStatus(result);
      setDone(Boolean(result.hasVoted));
    } catch { setMessage("Could not connect to the voting service. Please try again."); }
  }
  useEffect(() => { void loadStatus(); }, []);

  async function submitVote() {
    if (!queen || !princess || queen === princess) return;
    setBusy(true); setMessage("");
    try {
      const agent = await FingerprintJS.load();
      const { visitorId } = await agent.get();
      const response = await fetch("/api/vote", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ queenCandidateId: queen, princessCandidateId: princess, fingerprint: visitorId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Vote could not be recorded.");
      setDone(true); setMessage("Your Queen and Princess votes have been recorded. Thank you!");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Vote could not be recorded."); }
    finally { setBusy(false); }
  }

  const active = status?.isOpen;
  const chosenQueen = candidates.find((c) => c.id === queen);
  const chosenPrincess = candidates.find((c) => c.id === princess);

  return <main className="shell">
    <header className="topbar"><a className="brand" href="/"><span className="brand-mark">UIT</span><span>FRESHER WELCOME <span style={{ color: "#9b9db0" }}>2027</span></span></a><a className="admin-link" href="/admin">Admin</a></header>
    <section className="hero"><span className="eyebrow">✦ &nbsp; Student choice awards</span><h1>Choose your <span>royalty.</span></h1><p>Meet the Queen and Princess nominees of UIT Fresher Welcome 2027. Choose one nominee for each title, then submit both votes together.</p><div className="status-row"><span className="status-pill"><i className={`dot ${active ? "open" : ""}`} />{status ? (active ? "Voting is open" : "Voting is currently closed") : "Checking voting status…"}</span></div></section>
    <section className="ballot-panel"><div className="step-line"><span className="step-number">01</span> Your two selections</div>
      <div className="category-tabs"><button className={`category-tab ${queen ? "done" : ""}`} onClick={() => document.getElementById("queen-grid")?.scrollIntoView({ behavior: "smooth", block: "center" })}><strong>👑 &nbsp; Queen</strong><span>{chosenQueen ? chosenQueen.nameMy : "Choose one nominee"}</span></button><button className={`category-tab ${princess ? "done" : ""}`} onClick={() => document.getElementById("princess-grid")?.scrollIntoView({ behavior: "smooth", block: "center" })}><strong>✨ &nbsp; Princess</strong><span>{chosenPrincess ? chosenPrincess.nameMy : "Choose a different nominee"}</span></button></div>
      <p className="chosen-note">Select one candidate under each title. <strong>Your two nominees must be different.</strong></p>
      <div className="title-row"><h2 id="queen-grid">👑 Queen nominees</h2><span>Choose 1</span></div>
      <div className="candidate-grid">{candidates.map((candidate) => <CandidateCard key={candidate.id} candidate={candidate} selected={queen === candidate.id} disabled={!active || done} onSelect={() => setQueen(candidate.id)} />)}</div>
      <div className="title-row second-title"><h2 id="princess-grid">✨ Princess nominees</h2><span>Choose 1 different nominee</span></div>
      <div className="candidate-grid">{candidates.map((candidate) => <CandidateCard key={candidate.id} candidate={candidate} selected={princess === candidate.id} disabled={!active || done || princess !== candidate.id && queen === candidate.id} onSelect={() => setPrincess(candidate.id)} />)}</div>
      <div className="ballot-footer"><div className="selection-summary">Queen: <strong>{chosenQueen?.nameMy ?? "Not selected"}</strong><br/>Princess: <strong>{chosenPrincess?.nameMy ?? "Not selected"}</strong></div><button className="submit-btn" disabled={!active || done || busy || !queen || !princess || queen === princess} onClick={submitVote}>{busy ? "Recording votes…" : done ? "Vote recorded ✓" : "Submit both votes →"}</button></div>
      {message && <p className={`alert ${done ? "success" : ""}`} role="status">{message}</p>}
      {active && !done && <p className="privacy-note">One ballot per browser. Your selections are submitted together.</p>}
    </section>
    <footer className="footer"><span>UIT Fresher Welcome 2027 · Queen & Princess</span><span>Celebrate the class, vote with care.</span></footer>
  </main>;
}

function CandidateCard({ candidate, selected, disabled, onSelect }: { candidate: (typeof candidates)[number]; selected: boolean; disabled: boolean; onSelect: () => void }) {
  return <article className={`candidate-card ${selected ? "selected" : ""}`}><div className="photo-wrap"><Image src={candidate.image} alt={`${candidate.nameMy}, Section ${candidate.section}`} fill sizes="(max-width: 580px) 48vw, (max-width: 900px) 30vw, 18vw" priority={Number(candidate.id) <= 5} /></div><div className="candidate-info"><div className="candidate-number">NOMINEE {candidate.id}</div><div className="candidate-name" lang="my">{candidate.nameMy}</div><div className="candidate-meta">Section {candidate.section}</div><button className="select-btn" disabled={disabled} onClick={onSelect}>{selected ? "✓ Selected" : disabled ? "Choose other title" : "Select nominee"}</button></div></article>;
}
