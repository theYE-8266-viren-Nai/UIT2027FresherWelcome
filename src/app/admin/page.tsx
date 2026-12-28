"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Download, LogOut, Pause, Play, RefreshCw, Trash2 } from "lucide-react";
import { ballotTitles, type Nominee } from "@/lib/candidates";
import { NomineePhoto } from "../nominee-photo";

type Result = Nominee & { votes: number };
type TitleId = (typeof ballotTitles)[number]["id"];
type Data = { isOpen: boolean; ballots: number } & Record<TitleId, Result[]>;

export default function AdminPage() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const pauseDialog = useRef<HTMLDialogElement>(null);
  const resetDialog = useRef<HTMLDialogElement>(null);
  const updating = busy || resetting;

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/admin/results", { cache: "no-store" });
      if (response.status === 401) {
        window.location.replace("/admin/sign-in");
        return;
      }
      const json = await response.json();
      if (!response.ok) throw new Error(json.error);
      setData(json);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load results.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function setOpen(isOpen: boolean) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOpen }),
      });
      if (response.status === 401) {
        window.location.replace("/admin/sign-in");
        return;
      }
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update voting.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setSigningOut(true);
    try {
      const response = await fetch("/api/admin/session", { method: "DELETE" });
      if (!response.ok) throw new Error("Could not sign out. Please try again.");
      window.location.replace("/admin/sign-in");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not sign out.");
      setSigningOut(false);
    }
  }

  async function resetVotes() {
    resetDialog.current?.close();
    setResetting(true);
    setNotice("");
    setError("");
    try {
      const response = await fetch("/api/admin/results/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: true }),
      });
      if (response.status === 401) {
        window.location.replace("/admin/sign-in");
        return;
      }
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Could not reset votes.");
      }
      setData(null);
      setNotice("All existing ballots were cleared.");
      await refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not reset votes.");
    } finally {
      setResetting(false);
    }
  }

  function exportResults() {
    if (!data) return;
    const rows = [
      ["Title", "English name", "Myanmar name", "Section", "Votes"],
      ...ballotTitles.flatMap(({ id, name }) => data[id].map((row) =>
        [name, row.nameEn, row.nameMy, row.section, row.votes],
      )),
    ];
    const csv = rows.map((row) => row.map((value) => '"' + String(value).replaceAll('"', '""') + '"').join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "uit-2027-vote-totals.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const votesCast = data && ballotTitles.reduce((sum, { id }) =>
    sum + data[id].reduce((total, { votes }) => total + votes, 0), 0,
  );

  return (
    <div className="admin-page">
      <div className="shell">
        <header className="masthead">
          <Link className="brand" href="/">
            <Image className="brand-mark" src="/uit-logo.png" alt="" width={40} height={36} loading="eager" />
            <span>Fresher Welcome <strong>2027</strong></span>
          </Link>
          <div className="admin-header-links">
            <Link className="masthead-link" href="/">Public ballot <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <button className="masthead-link" onClick={() => void signOut()} disabled={signingOut}>
              <LogOut size={16} aria-hidden="true" /> {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </header>
        <main id="admin-results">
          <header className="results-heading">
            <h1>Voting results</h1>
            <span className="poll-status" data-state={data?.isOpen ? "open" : data ? "closed" : "loading"} role="status">
              <span className="status-dot" aria-hidden="true" />
              {data ? (data.isOpen ? "Voting is open" : "Voting is closed") : "Checking voting status…"}
            </span>
          </header>
          {error && <p className="error-note" role="alert">{error}</p>}
          {notice && <p className="notice-note" role="status">{notice}</p>}

          <dl className="stat-grid" aria-label="Voting statistics">
            <div><dt>Ballots submitted</dt><dd>{data?.ballots.toLocaleString("en") ?? "—"}</dd></div>
            <div><dt>Votes cast</dt><dd>{votesCast?.toLocaleString("en") ?? "—"}</dd></div>
            <div><dt>Award titles</dt><dd>{ballotTitles.length}</dd></div>
          </dl>

          <section className="poll-controls" aria-labelledby="poll-heading">
            <h2 id="poll-heading">Poll controls</h2>
            <div className="control-grid">
              <button
                className={data?.isOpen ? "action" : "action action-primary"}
                disabled={updating || refreshing || !data}
                onClick={() => {
                  if (data?.isOpen) pauseDialog.current?.showModal();
                  else void setOpen(true);
                }}
              >
                {data?.isOpen ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                {busy ? "Saving…" : data?.isOpen ? "Pause voting" : "Open voting"}
              </button>
              <button className="action" disabled={refreshing || updating} onClick={() => {
                setNotice("");
                void refresh();
              }}>
                <RefreshCw size={16} aria-hidden="true" /> {refreshing ? "Refreshing…" : "Refresh"}
              </button>
              <button className="action" disabled={!data || resetting} onClick={exportResults}>
                <Download size={16} aria-hidden="true" /> Export CSV
              </button>
              <button className="action action-danger" disabled={updating || refreshing || !data?.ballots} onClick={() => resetDialog.current?.showModal()}>
                <Trash2 size={16} aria-hidden="true" /> {resetting ? "Resetting…" : "Reset votes"}
              </button>
            </div>
          </section>

          <div className="rankings">
            <RankedResults first="king" second="prince" data={data} loading={refreshing} />
            <RankedResults first="queen" second="princess" data={data} loading={refreshing} />
          </div>
        </main>
      </div>

      <dialog ref={pauseDialog} className="app-dialog" aria-labelledby="pause-heading" aria-describedby="pause-description">
        <h2 id="pause-heading">Pause voting?</h2>
        <p id="pause-description">Voters will be unable to submit ballots until you open voting again. Existing ballots will be kept.</p>
        <div className="dialog-actions">
          <form method="dialog"><button className="action" autoFocus>Cancel</button></form>
          <button className="action action-primary" onClick={() => {
            pauseDialog.current?.close();
            void setOpen(false);
          }}>Pause voting</button>
        </div>
      </dialog>
      <dialog ref={resetDialog} className="app-dialog" aria-labelledby="reset-heading" aria-describedby="reset-description">
        <h2 id="reset-heading">Reset all votes?</h2>
        <p id="reset-description">This permanently deletes all submitted ballots for Queen, Princess, King, and Prince. Everyone who already voted can vote again.</p>
        <div className="dialog-actions">
          <form method="dialog"><button className="action" autoFocus>Cancel</button></form>
          <button className="action action-danger" onClick={() => void resetVotes()}>Reset all votes</button>
        </div>
      </dialog>
    </div>
  );
}

function RankedResults({ first, second, data, loading }: {
  first: TitleId;
  second: TitleId;
  data: Data | null;
  loading: boolean;
}) {
  const [rankBy, setRankBy] = useState(first);
  const firstTitle = ballotTitles.find(({ id }) => id === first)?.name;
  const secondTitle = ballotTitles.find(({ id }) => id === second)?.name;
  const rows = data?.[rankBy] ?? [];
  const total = rows.reduce((sum, { votes }) => sum + votes, 0);

  return (
    <section className="ranked-section" aria-labelledby={`${first}-results`}>
      <header className="ranked-heading">
        <h2 id={`${first}-results`}>{firstTitle} &amp; {secondTitle}</h2>
        <div className="result-switch" role="group" aria-label={`${firstTitle} and ${secondTitle} results`}>
          {([first, second] as const).map((id) => (
            <button key={id} type="button" aria-pressed={rankBy === id} onClick={() => setRankBy(id)}>
              {id === first ? firstTitle : secondTitle}
            </button>
          ))}
        </div>
      </header>
      {!rows.length && (
        <p className="empty-note" role="status">{data ? "No nominees in this category." : loading ? "Loading vote totals…" : "Vote totals are unavailable."}</p>
      )}
      <ol className="ranked-list" aria-label={`${rankBy} rankings`}>
        {rows.map((row) => {
          const rank = rows.findIndex(({ votes }) => votes === row.votes) + 1;
          const share = total ? (row.votes / total) * 100 : 0;
          const shareLabel = `${share.toLocaleString("en", { maximumFractionDigits: 1 })}%`;
          return (
            <li className="ranked-row" key={row.id}>
              <span className="result-rank" aria-label={`Rank ${rank}`}>{rank}</span>
              <NomineePhoto className="result-photo" src={row.image} alt="" sizes="48px" />
              <div className="result-person">
                <span className="table-name" lang="en">{row.nameEn}</span>
                <span className="table-myanmar" lang="my">{row.nameMy}</span>
              </div>
              <div className="result-votes">
                <strong>{row.votes.toLocaleString("en")}</strong> {row.votes === 1 ? "vote" : "votes"}
                <span>{shareLabel}</span>
              </div>
              <progress className="vote-share" max={100} value={share} aria-label={`${row.nameEn} vote share: ${shareLabel}`} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
