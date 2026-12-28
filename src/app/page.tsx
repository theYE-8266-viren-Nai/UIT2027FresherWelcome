"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, Check } from "lucide-react";
import FingerprintJS from "@fingerprintjs/fingerprintjs";
import { ballotTitles, type BallotField, type Nominee } from "@/lib/candidates";
import { NomineePhoto } from "./nominee-photo";

type Status = { isOpen: boolean; hasVoted: boolean; error?: string };
type CategoryLink = Pick<(typeof ballotTitles)[number], "id" | "name"> & { selected?: Nominee };

export default function Home() {
  const [status, setStatus] = useState<Status | null>(null);
  const [choices, setChoices] = useState<Record<BallotField, string>>({
    queenCandidateId: "",
    princessCandidateId: "",
    kingCandidateId: "",
    princeCandidateId: "",
  });
  const [reviewField, setReviewField] = useState<BallotField | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(`${ballotTitles[0].id}-grid`);
  const scrollRegion = useRef<HTMLElement>(null);
  const reviewDialog = useRef<HTMLDialogElement>(null);
  const canSelect = Boolean(status?.isOpen) && !done && !busy;
  const canSubmit = canSelect && ballotTitles.every(({ field, pairedField }) =>
    choices[field] && choices[field] !== choices[pairedField],
  );

  useEffect(() => {
    async function loadStatus() {
      try {
        const response = await fetch("/api/status", { cache: "no-store" });
        const result = await response.json();
        setStatus(result);
        setDone(Boolean(result.hasVoted));
      } catch {
        setMessage("Could not connect to the voting service. Please try again.");
      }
    }
    void loadStatus();
  }, []);

  useEffect(() => {
    const region = scrollRegion.current;
    if (!region) return;

    const headings = Array.from(region.querySelectorAll<HTMLElement>(".category-heading h2"));
    let frame = 0;

    const syncActiveSection = () => {
      frame = 0;
      const readingLine = region.getBoundingClientRect().top + 96;
      const heading = headings.findLast((item) => item.getBoundingClientRect().top <= readingLine);
      setActiveSection(heading?.id ?? headings[0]?.id ?? "");
    };

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(syncActiveSection);
    }

    onScroll();
    region.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      region.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  async function submitVote() {
    if (!canSubmit) return;
    setBusy(true);
    setMessage("");
    try {
      const agent = await FingerprintJS.load();
      const { visitorId } = await agent.get();
      const response = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...choices, fingerprint: visitorId }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Vote could not be recorded.");
      setDone(true);
      setMessage("All four votes have been recorded. Thank you!");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Vote could not be recorded.");
    } finally {
      setBusy(false);
    }
  }

  const titles = ballotTitles.map((title) => ({
    ...title,
    selected: title.nominees.find((nominee) => nominee.id === choices[title.field]),
  }));
  const reviewed = titles.find(({ field }) => field === reviewField);
  const nextTitle = titles.find(({ selected }) => !selected);
  const selectedCount = titles.filter(({ selected }) => selected).length;
  const reviewNominee = reviewed?.selected;
  const pollLabel = status?.error ? "Voting service unavailable"
    : status ? (status.isOpen ? "Voting is open" : "Voting is currently closed")
    : "Checking voting status…";

  return (
    <div className="voting-frame">
      <main ref={scrollRegion} className="voting-scroll" id="ballot">
        <div className="shell">
          <header className="masthead">
            <Link className="brand" href="/">
              <Image className="brand-mark" src="/uit-logo.png" alt="" width={40} height={36} loading="eager" />
              <span>Fresher Welcome <strong>2027</strong></span>
            </Link>
          </header>

          <div className="voting-layout">
            <aside className="ballot-intro" aria-labelledby="ballot-heading">
              <h1 id="ballot-heading">Choose your royalty.</h1>
              <p className="hero-description">Choose your Queen, Princess, King, and Prince for UIT Fresher Welcome 2027.</p>
              <dl className="event-details">
                <div><dt>Event</dt><dd>UIT Fresher Welcome 2027</dd></div>
                <div><dt>Ballot</dt><dd>{titles.length} titles</dd></div>
                <div>
                  <dt>Poll status</dt>
                  <dd>
                    <span className="poll-status" data-state={status?.isOpen ? "open" : status ? "closed" : "loading"} role="status">
                      <span className="status-dot" aria-hidden="true" />
                      {pollLabel}
                    </span>
                  </dd>
                </div>
              </dl>
              <CategoryNavigation className="category-nav-sidebar" titles={titles} activeSection={activeSection} />
            </aside>

            <div className="ballot-content">
              <CategoryNavigation className="category-nav-compact" titles={titles} activeSection={activeSection} />

              {titles.map(({ id, field, pairedField, name, nominees, selected }) => (
                <section className="ballot-category" aria-labelledby={`${id}-grid`} key={id}>
                  <header className="category-heading">
                    <h2 id={`${id}-grid`} tabIndex={-1}>{name} nominees</h2>
                    <span>{selected ? "1 selected" : `${nominees.length} nominees`}</span>
                  </header>
                  <div className="candidate-grid">
                    {nominees.length === 0 && <p className="empty-note">No nominees in this category.</p>}
                    {nominees.map((candidate, index) => (
                      <CandidateCard
                        key={candidate.id}
                        candidate={candidate}
                        title={name}
                        number={index + 1}
                        priority={id === "queen" && index === 0}
                        selected={choices[field] === candidate.id}
                        disabled={!canSelect}
                        pairedSelection={choices[pairedField] === candidate.id}
                        onSelect={() => {
                          setChoices((current) => ({ ...current, [field]: candidate.id }));
                          setReviewField(field);
                          setMessage("");
                        }}
                      />
                    ))}
                  </div>
                </section>
              ))}
              <footer className="ballot-note">One ballot per browser. All four selections are submitted together.</footer>
            </div>
          </div>
        </div>
      </main>

      {(reviewNominee || message || done) && (
        <aside className="review-bar" aria-label="Ballot review">
          <div className="shell review-content">
            {reviewNominee && !done && (
              <>
                <NomineePhoto className="review-photo" src={reviewNominee.image} alt="" sizes="48px" />
                <div className="review-identity">
                  <p className="review-category">{reviewed.name} selection</p>
                  <p className="review-name">{reviewNominee.nameEn}</p>
                  <p className="review-myanmar" lang="my">{reviewNominee.nameMy}</p>
                </div>
                <div className="review-controls">
                  <span className="review-progress" role="status">{selectedCount} of {titles.length} selected</span>
                  {nextTitle && <a href={`#${nextTitle.id}-grid`}>Choose {nextTitle.name}</a>}
                  <button className="action action-primary" disabled={!canSubmit} onClick={() => reviewDialog.current?.showModal()}>
                    {busy ? "Submitting…" : "Review ballot"}
                  </button>
                </div>
              </>
            )}
            {(message || done) && (
              <p className="review-message" role="status">{message || "Your ballot has been recorded."}</p>
            )}
          </div>
        </aside>
      )}

      <dialog ref={reviewDialog} className="app-dialog" aria-labelledby="review-heading" aria-describedby="review-description">
        <h2 id="review-heading">Review your ballot</h2>
        <p id="review-description">Check your selections before submitting all four votes.</p>
        <dl className="dialog-selections">
          {titles.map(({ id, name, selected }) => selected && (
            <div key={id}>
              <dt>{name}</dt>
              <dd>
                <span lang="en">{selected.nameEn}</span>
                <span lang="my">{selected.nameMy}</span>
              </dd>
            </div>
          ))}
        </dl>
        <div className="dialog-actions">
          <form method="dialog"><button className="action" autoFocus>Back to ballot</button></form>
          <button className="action action-primary" disabled={!canSubmit} onClick={() => {
            reviewDialog.current?.close();
            void submitVote();
          }}>Confirm and submit</button>
        </div>
      </dialog>
    </div>
  );
}

function CategoryNavigation({ className, titles, activeSection }: {
  className: string;
  titles: CategoryLink[];
  activeSection: string;
}) {
  return (
    <nav className={`category-nav ${className}`} aria-label="Award categories">
      {titles.map(({ id, name, selected }) => (
        <a
          href={`#${id}-grid`}
          key={id}
          aria-current={activeSection === `${id}-grid` ? "location" : undefined}
          aria-label={selected ? `${name}, nominee selected` : name}
        >
          <span>{name}</span>
          {selected ? <Check size={16} aria-hidden="true" /> : <ArrowDown size={16} aria-hidden="true" />}
        </a>
      ))}
    </nav>
  );
}

function CandidateCard({ candidate, title, number, priority, selected, disabled, pairedSelection, onSelect }: {
  candidate: Nominee;
  title: string;
  number: number;
  priority: boolean;
  selected: boolean;
  disabled: boolean;
  pairedSelection: boolean;
  onSelect: () => void;
}) {
  return (
    <article className="candidate-card" data-selected={selected}>
      <NomineePhoto
        className="photo-wrap"
        src={candidate.image}
        alt={candidate.nameEn}
        sizes="(max-width: 760px) calc((100vw - 44px) / 2), (max-width: 1050px) calc((100vw - 76px) / 2), 296px"
        priority={priority}
      />
      <div className="candidate-info">
        <p className="candidate-number">Nominee {String(number).padStart(2, "0")}</p>
        <h3 className="candidate-myanmar" lang="my">{candidate.nameMy}</h3>
        <div className="candidate-meta">
          <p lang="en">{candidate.nameEn}</p>
          <p>Section {candidate.section}</p>
        </div>
        <button
          className={`action candidate-select${selected ? " is-selected" : ""}`}
          aria-label={`${candidate.nameEn} for ${title}`}
          aria-pressed={selected}
          disabled={disabled || pairedSelection}
          onClick={onSelect}
        >
          {selected && <Check size={16} aria-hidden="true" />}
          {selected ? "Selected" : pairedSelection ? "Selected for other title" : "Select nominee"}
        </button>
      </div>
    </article>
  );
}
