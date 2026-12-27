"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import FingerprintJS from "@fingerprintjs/fingerprintjs";
import { ballotTitles, type BallotField, type Nominee } from "@/lib/candidates";

type Status = { isOpen: boolean; hasVoted: boolean };

export default function Home() {
  const [status, setStatus] = useState<Status | null>(null);
  const [choices, setChoices] = useState<Record<BallotField, string>>({
    queenCandidateId: "",
    princessCandidateId: "",
    kingCandidateId: "",
    princeCandidateId: "",
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const canSelect = Boolean(status?.isOpen) && !done && !busy;
  const canSubmit = canSelect && ballotTitles.every(({ field, pairedField }) =>
    choices[field] && choices[field] !== choices[pairedField],
  );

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
    if (!canSubmit) return;
    setBusy(true); setMessage("");
    try {
      const agent = await FingerprintJS.load();
      const { visitorId } = await agent.get();
      const response = await fetch("/api/vote", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...choices, fingerprint: visitorId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Vote could not be recorded.");
      setDone(true); setMessage("All four votes have been recorded. Thank you!");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Vote could not be recorded."); }
    finally { setBusy(false); }
  }

  const active = status?.isOpen;
  const titles = ballotTitles.map((title) => ({
    ...title,
    selected: title.nominees.find((nominee) => nominee.id === choices[title.field]),
  }));

  return <main className="shell">
    <header className="topbar"><a className="brand" href="/"><span className="brand-mark">UIT</span><span>FRESHER WELCOME <span style={{ color: "#9b9db0" }}>2027</span></span></a><a className="admin-link" href="/admin">Admin</a></header>
    <section className="hero"><span className="eyebrow">✦ &nbsp; Student choice awards</span><h1>Choose your <span>royalty.</span></h1><p>Choose your Queen, Princess, King, and Prince for UIT Fresher Welcome 2027.</p><div className="status-row"><span className="status-pill"><i className={`dot ${active ? "open" : ""}`} />{status ? (active ? "Voting is open" : "Voting is currently closed") : "Checking voting status…"}</span></div></section>
    <section className="ballot-panel"><div className="step-line">Award categories</div>
      <nav className="category-tabs" aria-label="Award categories">
        {titles.map(({ id, name, icon, selected }) => (
          <a className={`category-tab ${selected ? "done" : ""}`} href={`#${id}-grid`} key={id}>
            <strong>{icon} &nbsp; {name}</strong>
            <span>{selected?.nameMy ?? "Choose one nominee"}</span>
          </a>
        ))}
      </nav>
      <p className="chosen-note">Choose one nominee per title. <strong>Pick different nominees for Queen and Princess, and for King and Prince.</strong></p>
      {titles.map(({ id, field, pairedField, name, icon, nominees }) => (
        <section className="ballot-category" aria-labelledby={`${id}-grid`} key={id}>
          <div className="title-row"><h2 id={`${id}-grid`}>{icon} {name} nominees</h2><span>Choose 1</span></div>
          <div className="candidate-grid">
            {nominees.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                title={name}
                selected={choices[field] === candidate.id}
                disabled={!canSelect}
                pairedSelection={choices[pairedField] === candidate.id}
                onSelect={() => setChoices((current) => ({ ...current, [field]: candidate.id }))}
              />
            ))}
          </div>
        </section>
      ))}
      <div className="ballot-footer">
        <div className="selection-summary">
          {titles.map(({ id, name, selected }) => (
            <div key={id}>{name}: <strong>{selected?.nameMy ?? "Not selected"}</strong></div>
          ))}
        </div>
        <button className="submit-btn" disabled={!canSubmit} onClick={submitVote}>{busy ? "Recording votes…" : done ? "Ballot recorded ✓" : "Submit four votes →"}</button>
      </div>
      {message && <p className={`alert ${done ? "success" : ""}`} role="status">{message}</p>}
      {active && !done && <p className="privacy-note">One ballot per browser. Your selections are submitted together.</p>}
    </section>
    <footer className="footer"><span>UIT Fresher Welcome 2027</span><span>Celebrate the class, vote with care.</span></footer>
  </main>;
}

function CandidateCard({ candidate, title, selected, disabled, pairedSelection, onSelect }: {
  candidate: Nominee;
  title: string;
  selected: boolean;
  disabled: boolean;
  pairedSelection: boolean;
  onSelect: () => void;
}) {
  return <article className={`candidate-card ${selected ? "selected" : ""}`}>
    <div className="photo-wrap"><Image src={candidate.image} alt={candidate.nameMy} fill sizes="(max-width: 580px) 48vw, (max-width: 900px) 30vw, 18vw" priority={title === "Queen" && Number(candidate.id) <= 5} /></div>
    <div className="candidate-info">
      <div className="candidate-number">NOMINEE {candidate.id}</div>
      <div className="candidate-name" lang="my">{candidate.nameMy}</div>
      <div className="candidate-meta" lang="en">{candidate.nameEn}</div>
      <div className="candidate-meta">Section {candidate.section}</div>
      <button
        className="select-btn"
        aria-label={`${candidate.nameEn} for ${title}`}
        aria-pressed={selected}
        disabled={disabled || pairedSelection}
        onClick={onSelect}
      >{selected ? "✓ Selected" : pairedSelection ? "Selected for other title" : "Select nominee"}</button>
    </div>
  </article>;
}
