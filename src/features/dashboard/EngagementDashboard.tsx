"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import styles from "./dashboard.module.css";
import { demoGroup } from "@/lib/engagement/demoGroup";
import type { GroupActivity } from "@/lib/engagement/engagementService";

type StudentSeries = GroupActivity["students"][number];

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

const TEST_USER = JSON.stringify({ userId: 7, role: "SUPERVISOR", groupIds: [3, 5] });

const SHAPES = ["circle", "square", "triangle", "diamond"] as const;
const COLOURS = ["#1971c2", "#e8590c", "#2f9e44", "#9c36b5"];
const DASHES = ["", "8 4", "2 4", "12 4 2 4"];

function Marker({ shape, colour, cx, cy }: { shape: string; colour: string; cx: number; cy: number }) {
  const r = 6;
  if (shape === "circle") return <circle cx={cx} cy={cy} r={r} fill={colour} />;
  if (shape === "square") return <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={colour} />;
  if (shape === "triangle")
    return <polygon points={`${cx},${cy - r - 1} ${cx + r},${cy + r} ${cx - r},${cy + r}`} fill={colour} />;
  return <polygon points={`${cx},${cy - r - 1} ${cx + r + 1},${cy} ${cx},${cy + r + 1} ${cx - r - 1},${cy}`} fill={colour} />;
}

function nameFor(studentId: number) {
  return demoGroup.members.find((m) => m.studentId === studentId)?.name ?? `Student ${studentId}`;
}

function toDateInput(value: string | Date) {
  const d = new Date(value);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export default function EngagementDashboard({ groupId }: { groupId: number }) {
  const [statistic, setStatistic] = useState("commits");
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(daysAgo(0));

  const [thresholdFrom, setThresholdFrom] = useState(daysAgo(30));
  const [thresholdTo, setThresholdTo] = useState(daysAgo(0));
  const [gCommits, setGCommits] = useState(0);
  const [logins, setLogins] = useState(0);
  const [trelloCards, setTrelloCards] = useState(0);
  const [thresholdError, setThresholdError] = useState("");

  const [data, setData] = useState<GroupActivity | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadThreshold() {
    try {
      const response = await fetch(`/api/thresholds?groupId=${groupId}`);
      if (!response.ok) { return; }
      const { threshold } = await response.json();
      if (!threshold) { return; }
      setGCommits(threshold.GithubCommits);
      setTrelloCards(threshold.TrelloCards);
      setLogins(threshold.Logins);
      setThresholdFrom(toDateInput(threshold.StartDate));
      setThresholdTo(toDateInput(threshold.EndDate));
    } catch {
      // a missing threshold is not an error for the activity view
    }
  }

  const load = useCallback(async () => {
    loadThreshold();

    setLoading(true);
    setError("");

    const url = `/api/groups/${groupId}/activity?stat=${statistic}&from=${from}&to=${to}`;
    const res = await fetch(url, { headers: { "x-test-user": TEST_USER } });
    const body = await res.json();

    if (!res.ok) {
      setError(body.error ?? "Could not load activity");
      setLoading(false);
      return;
    }

    setData(body);
    setLoading(false);
  }, [groupId, statistic, from, to]);

  useEffect(() => {
    load();
  }, []);

  function onApply(e: React.FormEvent) {
    e.preventDefault();
    if (from > to) {
      setError("Start date must be before end date.");
      return;
    }
    load();
  }

  async function thresholdApply(e: React.FormEvent) {
    e.preventDefault();
    setThresholdError("");
    if (thresholdFrom > thresholdTo) {
      setThresholdError("Rule start date must be before the end date.");
      return;
    }
    try {
      const response = await fetch("/api/thresholds", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId, githubCommits: gCommits, TrelloCards: trelloCards, logins: logins, startDate: thresholdFrom, endDate: thresholdTo })
      });
      const data = await response.json();
      if (!response.ok) { throw new Error(data.error || "Threshold setting failed"); }
      load();
    } catch (error) {
      setThresholdError(error instanceof Error ? error.message : "Threshold data error.");
    }
  }

  const statLabel = statistic === "commits" ? "Commits" : "Days logged in";

  // Every date any student was active on, so each series is plotted against
  // the same axis. Plotting by position would put one student's value on
  // another student's date.
  const dates = Array.from(
    new Set(data?.students.flatMap((s) => s.days.map((d) => d.date)) ?? []),
  ).sort();

  const valueOn = (s: StudentSeries, date: string) =>
    s.days.find((d) => d.date === date)?.value ?? 0;

  const maxValue = Math.max(1, ...(data?.students.flatMap((s) => s.days.map((d) => d.value)) ?? [1]));

  const chartW = 1000;
  const chartH = 260;
  const padL = 60;
  const padB = 40;
  const x = (i: number) => padL + (i * (chartW - padL - 20)) / Math.max(1, dates.length - 1);
  const y = (v: number) => chartH - padB - (v / maxValue) * (chartH - padB - 20);

  return (
    <main className={styles.page}>
      <p className={styles.crumb}>My groups › {demoGroup.name}</p>
      <h1>{demoGroup.name}: engagement dashboard</h1>
      <p className={styles.updated}>Activity data is collected from GitHub once a day.</p>

      <div className="d-flex flex-column flex-md-row">

        <form className={styles.filters} onSubmit={onApply}>
          <div className={styles.field}>
            <label htmlFor="stat">Statistic</label>
            <select id="stat" className={styles.control} value={statistic} onChange={(e) => setStatistic(e.target.value)}>
              <option value="commits">Commits</option>
              <option value="logins">Daily logins</option>
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="from">From</label>
            <input id="from" type="date" className={`${styles.control} ${error && from > to ? styles.errorField : ""}`}
              value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className={styles.field}>
            <label htmlFor="to">To</label>
            <input id="to" type="date" className={`${styles.control} ${error && from > to ? styles.errorField : ""}`}
              value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <button type="submit" id="apply" className={styles.apply}>Apply</button>

          {error && (
            <p className={styles.error} role="alert" style={{ flexBasis: "100%", margin: "4px 0 0" }}>
              ⚠ {error}
            </p>
          )}
        </form>

        <section className={`${styles.card} mx-1 align-items-center justify-content-around text-center`}>
          <h6 className="mb-3">Individual engagement reports</h6>
          <Link href={`/groups/${groupId}/reports`} className={styles.apply}>View Reports</Link>
        </section>
      </div>

      <div className={styles.threshold}>
        <h6>Engagement Rules</h6>
        <form className="d-flex flex-wrap justify-content-around" onSubmit={thresholdApply}>
          <div className={styles.field}>
            <label htmlFor="gCommits">Github Commits</label>
            <input id="gCommits" type="number" min="0" max="9999" step="1" className={styles.control} value={gCommits} onChange={(e) => setGCommits(Number(e.target.value))} />
          </div>

          <div className={styles.field}>
            <label htmlFor="trelloCards">Trello Cards</label>
            <input id="trelloCards" type="number" min="0" max="9999" step="1" className={styles.control} value={trelloCards} onChange={(e) => setTrelloCards(Number(e.target.value))} />
          </div>

          <div className={styles.field}>
            <label htmlFor="logins">Logins</label>
            <input id="logins" type="number" min="0" max="9999" step="1" className={styles.control} value={logins} onChange={(e) => setLogins(Number(e.target.value))} />
          </div>

          <div className={styles.field}>
            <label htmlFor="thresholdFrom">Rule period from</label>
            <input id="thresholdFrom" type="date" className={`${styles.control} ${thresholdError && thresholdFrom > thresholdTo ? styles.errorField : ""}`}
              value={thresholdFrom} onChange={(e) => setThresholdFrom(e.target.value)} />
          </div>

          <div className={styles.field}>
            <label htmlFor="thresholdTo">Rule period to</label>
            <input id="thresholdTo" type="date" className={`${styles.control} ${thresholdError && thresholdFrom > thresholdTo ? styles.errorField : ""}`}
              value={thresholdTo} onChange={(e) => setThresholdTo(e.target.value)} />
          </div>

          <button type="submit" id="applythreshold" className={styles.apply}>Apply</button>

          {thresholdError && (
            <p className={styles.error} role="alert" style={{ flexBasis: "100%", margin: "4px 0 0" }}>
              ⚠ {thresholdError}
            </p>
          )}
        </form>
      </div>

      {loading && <p>Loading activity…</p>}

      {!loading && data && data.students.length === 0 && (
        <div className={styles.empty}>
          <p style={{ fontSize: 19, fontWeight: 600 }}>No activity has been collected for this group yet.</p>
          <p>Data is collected once a day. If the group has not linked a GitHub repository, ask them to add it in the group settings.</p>
        </div>
      )}

      {!loading && data && data.students.length > 0 && (
        <>
          <section className={styles.card}>
            <h2 style={{ fontSize: 18 }}>{statLabel} per day, {from} to {to}</h2>

            <div className={styles.legend}>
              {data.students.map((s, i) => (
                <span key={s.studentId} className={styles.legendItem}>
                  <svg width="44" height="16" aria-hidden="true">
                    <line x1="2" y1="8" x2="42" y2="8" stroke={COLOURS[i % 4]} strokeWidth="2.5" strokeDasharray={DASHES[i % 4]} />
                    <Marker shape={SHAPES[i % 4]} colour={COLOURS[i % 4]} cx={22} cy={8} />
                  </svg>
                  {nameFor(s.studentId)}
                </span>
              ))}
            </div>

            <svg width="100%" viewBox={`0 0 ${chartW} ${chartH}`} role="img"
              aria-label={`${statLabel} per day for ${data.students.length} students between ${from} and ${to}. Full figures are in the summary table below.`}>
              <line x1={padL} y1={20} x2={padL} y2={chartH - padB} stroke="#495057" />
              <line x1={padL} y1={chartH - padB} x2={chartW - 20} y2={chartH - padB} stroke="#495057" />
              {Array.from({ length: maxValue + 1 }, (_, v) => (
                <text key={v} x={padL - 12} y={y(v) + 5} textAnchor="end" fontSize="13" fill="#343a40">{v}</text>
              ))}
              {dates.map((d, i) => (
                <text key={d} x={x(i)} y={chartH - padB + 20} textAnchor="middle" fontSize="13" fill="#343a40">
                  {d.slice(8)}/{d.slice(5, 7)}
                </text>
              ))}
              {data.students.map((s, si) => (
                <g key={s.studentId}>
                  <polyline fill="none" stroke={COLOURS[si % 4]} strokeWidth="2.5" strokeDasharray={DASHES[si % 4]}
                    points={dates.map((d, i) => `${x(i)},${y(valueOn(s, d))}`).join(" ")} />
                  {dates.map((d, i) => (
                    <Marker key={d} shape={SHAPES[si % 4]} colour={COLOURS[si % 4]} cx={x(i)} cy={y(valueOn(s, d))} />
                  ))}
                </g>
              ))}
            </svg>
          </section>

          <section className={styles.card}>
            <h2 style={{ fontSize: 18 }}>Summary for this period</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">{statLabel} in period</th>
                  <th scope="col">Note</th>
                </tr>
              </thead>
              <tbody>
                {data.students.map((s, i) => (
                  <tr key={s.studentId}>
                    <td>
                      <svg width="16" height="16" aria-hidden="true" style={{ marginRight: 8, verticalAlign: "middle" }}>
                        <Marker shape={SHAPES[i % 4]} colour={COLOURS[i % 4]} cx={8} cy={8} />
                      </svg>
                      {nameFor(s.studentId)}
                    </td>
                    <td>{s.total}</td>
                    <td>
                      {s.total === 0
                        ? <span className={styles.flag}>⚠ No {statistic === "commits" ? "commits" : "logins"} in this period</span>
                        : "–"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </main>
  );
}