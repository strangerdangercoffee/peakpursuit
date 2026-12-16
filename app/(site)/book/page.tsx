"use client";

import "./book.css";
import "../treks/trek-detail.css";
import Link from "next/link";
import Icon, { Stars, type IconName } from "@/components/Icon";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import type { Trek as CatalogueTrek } from "@/data/treks/types";
import DifficultyBadge from "@/components/DifficultyBadge";
import { DIFFICULTY, altLabel, getTrek, placeholderUri, priceLabel, regionGroups, trekImageSrc } from "@/lib/treks";
import { DEPOSIT_RATE, MAX_GROUP_SIZE, PRIVATE_GUIDE_PER_PERSON, formatUsd, quote, type PayMethod } from "@/lib/pricing";
import { addonsFor, addonsPerPerson } from "@/data/addons";

// ── Types ──
interface Trek {
  id: string;
  name: string;
  days: string;
  alt: string;
  price: number;
  img: string;
  diff: string;
}

interface GearItem {
  id: string;
  name: string;
  icon: IconName;
  priceLabel: string;
  temp: number;
  perDay: number;
}

// ── Static data ──
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Booked dates (example data — replace with real API)
const bookedDates = ["2026-05-15", "2026-05-22", "2026-06-01", "2026-06-14"];
const popularDates = ["2026-05-10", "2026-05-17", "2026-10-01", "2026-10-15", "2026-11-01"];

// Trek catalogue shown on Step 1 (shared with the Treks page: data/treks)
const REGION_GROUPS = regionGroups();
const TREK_COUNT = REGION_GROUPS.reduce((n, g) => n + g.treks.length, 0);

function toBookingTrek(t: CatalogueTrek): Trek {
  return {
    id: t.id,
    name: t.title,
    days: `${t.days} days`,
    alt: altLabel(t.maxAlt),
    price: t.price,
    img: trekImageSrc(t),
    diff: DIFFICULTY[t.difficulty].text,
  };
}

const CUSTOM_TREK: Trek = {
  id: "custom", name: "Custom / Bespoke Trek", days: "Flexible", alt: "Custom",
  price: 0, img: "/images/landing.JPG", diff: "Custom",
};

// Gear catalogue
const GEAR_ITEMS: GearItem[] = [
  { id: "boots", name: "Trekking Boots", icon: "boots", priceLabel: "$4/day", temp: 0, perDay: 4 },
  { id: "pack", name: "Trekking Pack", icon: "pack", priceLabel: "$3/day", temp: 0, perDay: 3 },
  { id: "glasses", name: "Glacier Glasses", icon: "glasses", priceLabel: "$1.50/day", temp: 0, perDay: 1.5 },
  { id: "crampons", name: "Crampons", icon: "crampons", priceLabel: "$2/day", temp: 0, perDay: 2 },
  { id: "ice-axe", name: "Ice Axe", icon: "iceaxe", priceLabel: "$2/day", temp: 0, perDay: 2 },
  { id: "harness", name: "Climbing Harness", icon: "climber", priceLabel: "$1.50/day", temp: 0, perDay: 1.5 },
];

// Gear display names used in the summary line
const GEAR_NAMES: Record<string, string> = {
  "sleeping-bag": "Sleeping Bag",
  "down-jacket": "Down Jacket",
  "boots": "Trekking Boots",
  "pack": "Trekking Pack",
  "poles": "Trekking Poles",
  "glasses": "Glacier Glasses",
  "crampons": "Crampons",
  "ice-axe": "Ice Axe",
  "harness": "Climbing Harness",
};

// Resolve a trek id (?trek= deep-link or picker) to booking details.
function resolveTrek(id: string | null): Trek | null {
  if (!id) return null;
  if (id === "custom") return CUSTOM_TREK;
  const t = getTrek(id);
  return t ? toBookingTrek(t) : null;
}

const DEFAULT_TREK: Trek = toBookingTrek(getTrek("ebc")!);

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// What the visitor has entered, kept in sessionStorage while they are on
// Stripe's checkout page so "back" / cancel doesn't wipe the form.
const DRAFT_KEY = "pp-booking-draft";
interface BookingDraft {
  date: string | null;
  groupSize: number;
  selectedGear: string[];
  privateGuide: boolean;
  addons?: string[];
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nationality: string;
  experience: string;
  medical: string;
  insurance: string;
  specialReqs: string;
  termsChecked: boolean;
  payMethod: PayMethod;
  referralCode?: string;
}

function fmtMoney(n: number): string {
  return `$${n.toLocaleString()}`;
}

export default function BookPage() {
  return (
    <Suspense fallback={null}>
      <BookInner />
    </Suspense>
  );
}

function BookInner() {
  const sp = useSearchParams();
  const preTrek = sp.get("trek");

  // Initial trek + initial step derived from the deep-link
  const preResolved = resolveTrek(preTrek);
  const initialTrek: Trek = preResolved ?? DEFAULT_TREK;
  const initialStep = preResolved ? 2 : 1;

  // ── Booking state ──
  const [trek, setTrek] = useState<Trek>(initialTrek);
  const [date, setDate] = useState<string | null>(null);
  const [groupSize, setGroupSize] = useState(2);
  const [selectedGear, setSelectedGear] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(initialStep);
  const [trekRegion, setTrekRegion] = useState<string>("all");

  // Calendar position
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(4); // May (0-indexed)

  // Step 3 extras
  const [privateGuide, setPrivateGuide] = useState(sp.get("private") === "1");
  const [addons, setAddons] = useState<string[]>(() => (sp.get("addons") || "").split(",").filter(Boolean));

  // Step 4 form
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [nationality, setNationality] = useState("");
  const [experience, setExperience] = useState("");
  const [medical, setMedical] = useState("");
  const [insurance, setInsurance] = useState("");
  const [specialReqs, setSpecialReqs] = useState("");
  const [termsChecked, setTermsChecked] = useState(false);

  // Step 5 payment — card or US bank account, paid on Stripe's hosted checkout
  const [payMethod, setPayMethod] = useState<PayMethod>("card");
  const [submitting, setSubmitting] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  // Partner referral code: pre-filled from /book?ref=CODE, or typed by a returning client.
  const [referralCode, setReferralCode] = useState(() => (sp.get("ref") ?? "").slice(0, 40));

  // ── Derived totals — same rules the server uses to charge (lib/pricing.ts) ──
  const depositPct = Math.round(DEPOSIT_RATE * 100);
  // Upgrades on offer for this trek, and what the chosen ones cost per person.
  const catTrek = getTrek(trek.id);
  const offeredAddons = catTrek ? addonsFor(catTrek) : [];
  const chosenAddons = catTrek ? addonsPerPerson(catTrek, addons) : [];
  const addonsPP = chosenAddons.reduce((n, a) => n + a.perPerson, 0);
  const quoteInput = { pricePerPerson: trek.price, groupSize, privateGuide, addonsPerPerson: addonsPP };
  const qCard = quote({ ...quoteInput, method: "card" });
  const qBank = quote({ ...quoteInput, method: "bank" });
  const q = payMethod === "bank" ? qBank : qCard;
  const total = q.totalCents;
  const deposit = q.depositDueCents;
  const balance = q.balanceCents;

  const totalLabel = total ? formatUsd(total) : "Contact Us";
  const depositLabel = deposit ? formatUsd(deposit) : "—";
  const totalDisplayLabel = total ? formatUsd(total) : "—";
  const balanceLabel = balance ? formatUsd(balance) : "—";
  const pppLabel = trek.price ? fmtMoney(trek.price) : "Contact Us";

  const summaryDateLabel = date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-US", {
        weekday: "short", year: "numeric", month: "short", day: "numeric",
      })
    : "— Select date";

  const summaryGearLabel = selectedGear.length
    ? selectedGear.map((id) => GEAR_NAMES[id]).join(", ")
    : "None selected";

  const summarySizeLabel = `${groupSize} person${groupSize > 1 ? "s" : ""}`;

  // ── Calendar cells ──
  const today = useMemo(() => new Date(), []);
  // Open the calendar on the current month (set after mount so the server render matches).
  useEffect(() => {
    const now = new Date();
    setCalYear(now.getFullYear());
    setCalMonth(now.getMonth());
  }, []);
  const calendarCells = useMemo(() => {
    const cells: Array<{ key: string; empty: boolean; day?: number; dateStr?: string; classes: string; title?: string; selectable: boolean }> = [];
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      cells.push({ key: `empty-${i}`, empty: true, classes: "cal-cell cal-empty", selectable: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const cellDate = new Date(calYear, calMonth, d);
      let classes = "cal-cell";
      let title: string | undefined;
      let selectable = false;

      if (cellDate < today) {
        classes += " cal-past";
      } else if (bookedDates.includes(dateStr)) {
        classes += " cal-booked";
        title = "Fully booked";
      } else {
        if (popularDates.includes(dateStr)) classes += " cal-peak";
        if (date === dateStr) classes += " cal-selected";
        selectable = true;
      }
      if (cellDate.toDateString() === today.toDateString()) classes += " cal-today";

      cells.push({ key: dateStr, empty: false, day: d, dateStr, classes, title, selectable });
    }
    return cells;
  }, [calYear, calMonth, date, today]);

  // ── Handlers ──
  function selectTrekOption(t: Trek) {
    setTrek(t);
    // Keep only upgrades the newly chosen trek offers.
    const cat = getTrek(t.id);
    const ids = cat ? addonsFor(cat).map((a) => a.id) : [];
    setAddons((prev) => prev.filter((id) => ids.includes(id)));
  }

  function toggleAddon(id: string) {
    setAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function selectDate(dateStr: string) {
    setDate(dateStr);
  }

  function prevMonth() {
    setCalMonth((m) => {
      if (m - 1 < 0) {
        setCalYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  }
  function nextMonthCal() {
    setCalMonth((m) => {
      if (m + 1 > 11) {
        setCalYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  }

  function changeSize(delta: number) {
    setGroupSize((s) => Math.max(1, Math.min(MAX_GROUP_SIZE, s + delta)));
  }

  function toggleGear(id: string) {
    setSelectedGear((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  }

  // ── Steps ──
  function nextStep(num: number) {
    setCurrentStep(num);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }
  function goToStep(num: number) {
    nextStep(num);
  }

  function validateStep4() {
    if (!firstName.trim() || !lastName.trim() || !phone.trim() || !nationality.trim() || !experience) {
      alert("Please complete all required fields marked *.");
      return;
    }
    if (!termsChecked) {
      alert("Please confirm you have read the preparation guide and will obtain travel insurance.");
      return;
    }
    if (!email.includes("@")) {
      alert("Please enter a valid email address.");
      return;
    }
    nextStep(5);
  }

  // ── Payment ──
  function saveDraft() {
    const draft: BookingDraft = {
      date, groupSize, selectedGear, privateGuide, addons, firstName, lastName, email, phone,
      nationality, experience, medical, insurance, specialReqs, termsChecked, payMethod, referralCode,
    };
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* storage unavailable — the form just won't be restored */
    }
  }

  // Coming back from Stripe's checkout page (cancel / back): restore what was typed.
  useEffect(() => {
    if (sp.get("resume") !== "1") return;
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw) as Partial<BookingDraft>;
      if (d.date) {
        setDate(d.date);
        setCalYear(Number(d.date.slice(0, 4)));
        setCalMonth(Number(d.date.slice(5, 7)) - 1);
      }
      if (typeof d.groupSize === "number") setGroupSize(d.groupSize);
      if (Array.isArray(d.selectedGear)) setSelectedGear(d.selectedGear);
      if (typeof d.privateGuide === "boolean") setPrivateGuide(d.privateGuide);
      if (Array.isArray(d.addons)) setAddons(d.addons.filter((x): x is string => typeof x === "string"));
      setFirstName(d.firstName ?? "");
      setLastName(d.lastName ?? "");
      setEmail(d.email ?? "");
      setPhone(d.phone ?? "");
      setNationality(d.nationality ?? "");
      setExperience(d.experience ?? "");
      setMedical(d.medical ?? "");
      setInsurance(d.insurance ?? "");
      setSpecialReqs(d.specialReqs ?? "");
      setTermsChecked(d.termsChecked === true);
      if (d.payMethod === "card" || d.payMethod === "bank") setPayMethod(d.payMethod);
      if (typeof d.referralCode === "string") setReferralCode(d.referralCode);
      setCurrentStep(5);
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* unreadable draft — start fresh */
    }
  }, [sp]);

  // Creates the Stripe Checkout Session on our server, then sends the visitor to it.
  async function payDeposit() {
    setPayError(null);
    if (!date) {
      alert("Please choose a start date first.");
      nextStep(2);
      return;
    }
    setSubmitting(true);
    saveDraft();
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trekId: trek.id,
          startDate: date,
          groupSize,
          privateGuide,
          addons,
          method: payMethod,
          referralCode: referralCode.trim(),
          contact: { firstName, lastName, email, phone, nationality, experience, insurance, specialRequests: specialReqs },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "We couldn't start checkout. Please try again.");
      window.location.assign(data.url);
    } catch (e) {
      setPayError(e instanceof Error ? e.message : "We couldn't start checkout. Please try again.");
      setSubmitting(false);
    }
  }

  // Step indicator: completed when its index < currentStep - 1
  const stepLabels = ["Choose Trek", "Pick Dates", "Group & Upgrades", "Your Info", "Payment"];

  return (
    <div className="booking-page">
      {/* Booking Hero */}
      <div className="booking-hero">
        <div className="booking-hero-content">
          <div className="eyebrow" style={{ color: "var(--amber-light)", marginBottom: "0.5rem" }}>
            Secure Your Adventure
          </div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.8rem,4vw,2.8rem)", color: "var(--white)", marginBottom: "0.5rem" }}>
            Book Your Himalayan Trek
          </h1>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.95rem" }}>
            {depositPct}% deposit secures your spot · Balance paid in cash on arrival in Kathmandu
          </p>
        </div>
      </div>

      {/* Step Navigation */}
      <div className="booking-steps">
        {stepLabels.map((label, i) => {
          const num = i + 1;
          const active = currentStep === num;
          const completed = i < currentStep - 1 && currentStep <= 6;
          return (
            <button
              key={num}
              className={`step-btn${active ? " active" : ""}${completed ? " completed" : ""}`}
              onClick={() => goToStep(num)}
              id={`stepBtn${num}`}
              type="button"
            >
              <span className="step-num">{num}</span> {label}
            </button>
          );
        })}
      </div>

      <div className="booking-layout">
        <div>
          {/* ── STEP 1: Choose Trek ── */}
          <div className={`booking-step${currentStep === 1 ? " active" : ""}`} id="step1">
            <div className="step-card">
              <h2 className="step-title">Choose Your Trek</h2>
              <p className="step-subtitle">
                Select a trek below or{" "}
                <Link href="/treks" style={{ color: "var(--amber)" }}>view full details</Link>{" "}
                for each route. All prices per person, guide included.
              </p>

              <div className="pp-chips" id="trekRegionChips">
                <button type="button" className={`pp-chip${trekRegion === "all" ? " active" : ""}`} data-region="all" onClick={() => setTrekRegion("all")}>
                  All regions ({TREK_COUNT})
                </button>
                {REGION_GROUPS.map((g) => (
                  <button
                    type="button"
                    key={g.id}
                    className={`pp-chip${trekRegion === g.id ? " active" : ""}`}
                    data-region={g.id}
                    onClick={() => setTrekRegion(g.id)}
                  >
                    {g.info.name} ({g.treks.length})
                  </button>
                ))}
              </div>

              <div id="trekOptions">
                {REGION_GROUPS.filter((g) => trekRegion === "all" || g.id === trekRegion).flatMap((g) =>
                  g.treks.map((t) => {
                    const d = DIFFICULTY[t.difficulty];
                    const pick = () => selectTrekOption(toBookingTrek(t));
                    return (
                      <div
                        key={t.id}
                        data-trek={t.id}
                        className={`trek-option${trek.id === t.id ? " selected" : ""}`}
                        role="button"
                        tabIndex={0}
                        onClick={pick}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            pick();
                          }
                        }}
                      >
                        <div className="trek-option-radio" />
                        <div style={{ flex: 1 }}>
                          <div className="trek-option-region">{g.info.name}</div>
                          <div className="trek-option-name">{t.title}</div>
                          <div className="trek-option-meta">
                            <DifficultyBadge level={t.difficulty} size="sm" />
                            <span className="meta-item"><Icon name="calendar" /> {t.days} Days</span>
                            <span className="meta-item"><Icon name="pin" /> {altLabel(t.maxAlt)}</span>
                          </div>
                          {t.operator === "partner" && (
                            <div className="trek-option-note">Run together with a licensed local partner</div>
                          )}
                        </div>
                        <div className="trek-option-price">From {priceLabel(t)}</div>
                      </div>
                    );
                  })
                )}
                {trekRegion === "all" && (
                  <div
                    data-trek="custom"
                    className={`trek-option${trek.id === "custom" ? " selected" : ""}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => selectTrekOption(CUSTOM_TREK)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectTrekOption(CUSTOM_TREK);
                      }
                    }}
                  >
                    <div className="trek-option-radio" />
                    <div style={{ flex: 1 }}>
                      <div className="trek-option-name">Bespoke / Custom Trek</div>
                      <div className="trek-option-meta">
                        <span className="meta-item"><Icon name="calendar" /> Flexible</span>
                        <span className="meta-item"><Icon name="chat" /> Contact us for a quote</span>
                      </div>
                    </div>
                    <div className="trek-option-price" style={{ color: "var(--stone)" }}>Get Quote</div>
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button className="btn btn-primary btn-lg" onClick={() => nextStep(2)} type="button">
                Choose Dates{" "}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* ── STEP 2: Pick Dates ── */}
          <div className={`booking-step${currentStep === 2 ? " active" : ""}`} id="step2">
            <div className="step-card">
              <h2 className="step-title">Choose Your Start Date</h2>
              <p className="step-subtitle">
                Select your preferred departure date. We recommend booking 2–3 months in advance for the best availability during peak season (Oct–Nov, Mar–May).
              </p>

              <div className="calendar-container">
                <div className="calendar-nav">
                  <button className="calendar-nav-btn" onClick={prevMonth} type="button">‹</button>
                  <span className="calendar-month" id="calMonthYear">{MONTHS[calMonth]} {calYear}</span>
                  <button className="calendar-nav-btn" onClick={nextMonthCal} type="button">›</button>
                </div>
                <div className="calendar-body">
                  <div className="cal-day-names">
                    {DAY_NAMES.map((dn) => (
                      <div className="cal-day-name" key={dn}>{dn}</div>
                    ))}
                  </div>
                  <div className="cal-grid" id="calGrid">
                    {calendarCells.map((c) =>
                      c.empty ? (
                        <div className={c.classes} key={c.key} />
                      ) : (
                        <div
                          className={c.classes}
                          key={c.key}
                          title={c.title}
                          onClick={c.selectable ? () => selectDate(c.dateStr!) : undefined}
                        >
                          {c.day}
                        </div>
                      )
                    )}
                  </div>
                </div>
                <div className="cal-legend">
                  <div className="cal-legend-item"><div className="cal-legend-dot" style={{ background: "var(--amber)" }} /> Selected start</div>
                  <div className="cal-legend-item"><div className="cal-legend-dot" style={{ background: "rgba(232,114,43,0.15)" }} /> Trek duration</div>
                  <div className="cal-legend-item"><div className="cal-legend-dot" style={{ background: "rgba(37,99,168,0.12)" }} /> Popular dates</div>
                  <div className="cal-legend-item"><div className="cal-legend-dot" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid #EF4444" }} /> Fully booked</div>
                </div>
              </div>

              {date ? (
                <div style={{ marginTop: "1.5rem" }} id="selectedDateInfo">
                  <div className="info-box info-box-green">
                    <div className="info-box-title"><Icon name="checkcircle" /> Available: great choice</div>
                    <span id="selectedDateText">
                      {MONTHS[parseInt(date.slice(5, 7), 10) - 1]} {parseInt(date.slice(8, 10), 10)}, {date.slice(0, 4)} — Looks great! This date has excellent weather and trail conditions.
                    </span>
                  </div>
                </div>
              ) : null}

              <div className="info-box info-box-amber" style={{ marginTop: "1rem" }}>
                <div className="info-box-title"><Icon name="mountain" /> Best Times to Trek the Khumbu</div>
                <strong>Autumn (Oct–Nov):</strong> Crystal-clear skies, stable weather, crisp air — the most popular season.<br />
                <strong>Spring (Mar–May):</strong> Rhododendrons blooming, slightly warmer, also excellent — Everest climbing season.<br />
                <strong>Winter (Dec–Feb):</strong> Fewer trekkers, cold (-20°C possible), some high passes closed. EBC still possible.<br />
                <strong>Monsoon (Jun–Sep):</strong> Lush greenery, dramatic skies, significant rain. Possible but requires flexibility.
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button className="btn btn-dark" onClick={() => nextStep(1)} type="button">← Back</button>
              <button className="btn btn-primary btn-lg" onClick={() => nextStep(3)} type="button">Group &amp; Gear →</button>
            </div>
          </div>

          {/* ── STEP 3: Group & Gear ── */}
          <div className={`booking-step${currentStep === 3 ? " active" : ""}`} id="step3">
            <div className="step-card">
              <h2 className="step-title">Group Size</h2>
              <p className="step-subtitle">
                How many people will be trekking? Groups are up to 12 people. Private treks are available too.
              </p>
              <div className="size-selector">
                <button className="size-btn" onClick={() => changeSize(-1)} type="button">−</button>
                <div className="size-display" id="groupSizeDisplay">{groupSize}</div>
                <button className="size-btn" onClick={() => changeSize(1)} type="button">+</button>
              </div>
              <div className="size-note">Group treks are up to {MAX_GROUP_SIZE} people</div>
              <div style={{ marginTop: "1.5rem" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer", fontSize: "0.9rem" }}>
                  <input
                    type="checkbox"
                    id="privateGuideCheck"
                    style={{ width: "18px", height: "18px", cursor: "pointer" }}
                    checked={privateGuide}
                    onChange={(e) => setPrivateGuide(e.target.checked)}
                  />
                  <div>
                    <div style={{ fontWeight: 700 }}>Make it a private trek</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--stone)" }}>A guide just for your group, on your own dates · +{fmtMoney(PRIVATE_GUIDE_PER_PERSON)} per person</div>
                  </div>
                </label>
              </div>
            </div>

            {offeredAddons.length > 0 && (
              <div className="step-card">
                <h2 className="step-title">
                  Upgrades{" "}
                  <span style={{ fontSize: "0.85rem", fontWeight: 500, color: "var(--stone)" }}>(Optional)</span>
                </h2>
                <p className="step-subtitle">Add any of these to your trek. Prices are per person and go into your total and deposit.</p>
                <div className="addon-list">
                  {offeredAddons.map((a) => {
                    const on = addons.includes(a.id);
                    const pp = chosenAddons.find((c) => c.id === a.id)?.perPerson ?? a.pricePerPerson;
                    return (
                      <label key={a.id} className={`addon-option${on ? " selected" : ""}`}>
                        <input type="checkbox" checked={on} onChange={() => toggleAddon(a.id)} />
                        <span className="addon-body">
                          <span className="addon-name">{a.name}</span>
                          <span className="addon-desc">{a.description}</span>
                          {a.note && <span className="addon-note">{a.note}</span>}
                        </span>
                        <span className="addon-price">+{fmtMoney(pp)}<small>{a.unit}</small></span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="step-card">
              <h2 className="step-title">
                Gear Rental{" "}
                <span style={{ fontSize: "0.85rem", fontWeight: 500, color: "var(--stone)" }}>(Optional — Add to Your Booking)</span>
              </h2>
              <p className="step-subtitle">
                A heavy-weight down jacket, sleeping bag, duffel bag, trekking poles and microspikes are included free on every trek.
                If you need anything else, rent it here: pick up in Kathmandu and return it after your trek.
              </p>
              <div className="gear-grid" id="gearGrid">
                {GEAR_ITEMS.map((g) => (
                  <div
                    key={g.id}
                    className={`gear-select-card${selectedGear.includes(g.id) ? " selected" : ""}`}
                    onClick={() => toggleGear(g.id)}
                  >
                    <div className="icon"><Icon name={g.icon} /></div>
                    <div className="name">
                      {g.id === "sleeping-bag"
                        ? "Sleeping Bag (-15°C)"
                        : g.id === "pack"
                        ? "Trekking Pack (35L)"
                        : g.id === "poles"
                        ? "Trekking Poles (pair)"
                        : g.id === "crampons"
                        ? "Crampons (12-pt)"
                        : g.name}
                    </div>
                    <div className="price">{g.priceLabel}</div>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--stone)", marginTop: "1rem" }}>
                * Gear rental is charged per person, per day of the full trek. Exact amounts confirmed in your booking confirmation email.
              </p>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button className="btn btn-dark" onClick={() => nextStep(2)} type="button">← Back</button>
              <button className="btn btn-primary btn-lg" onClick={() => nextStep(4)} type="button">Your Details →</button>
            </div>
          </div>

          {/* ── STEP 4: Personal Info ── */}
          <div className={`booking-step${currentStep === 4 ? " active" : ""}`} id="step4">
            <div className="step-card">
              <h2 className="step-title">Your Details</h2>
              <p className="step-subtitle">We need your information to process the booking and send your confirmation emails.</p>

              <div className="grid-2" style={{ gap: "1rem" }}>
                <div className="form-group">
                  <label className="form-label">First Name *</label>
                  <input type="text" className="form-input" id="firstName" placeholder="Alex" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name *</label>
                  <input type="text" className="form-input" id="lastName" placeholder="Johnson" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input type="email" className="form-input" id="email" placeholder="alex@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                <div style={{ fontSize: "0.78rem", color: "var(--stone)", marginTop: "0.35rem" }}>Booking confirmation and trek info will be sent here</div>
              </div>
              <div className="form-group">
                <label className="form-label">Phone / WhatsApp *</label>
                <input type="tel" className="form-input" id="phone" placeholder="+1 555 000 0000" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Nationality / Passport Country *</label>
                <input type="text" className="form-input" id="nationality" placeholder="United States" value={nationality} onChange={(e) => setNationality(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Trekking Experience Level *</label>
                <select className="form-select" id="experience" value={experience} onChange={(e) => setExperience(e.target.value)}>
                  <option value="">-- Please select --</option>
                  <option>No prior trekking experience</option>
                  <option>Light hiking (day hikes)</option>
                  <option>Multi-day trekking (below 4,000m)</option>
                  <option>High altitude trekking (above 4,000m)</option>
                  <option>Technical mountaineering experience</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Medical Conditions or Allergies (Optional)</label>
                <textarea className="form-textarea" id="medical" placeholder="Any conditions your guide should know about: asthma, heart conditions, medications, allergies, etc." rows={3} value={medical} onChange={(e) => setMedical(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Travel Insurance Provider &amp; Policy # (can be added later)</label>
                <input type="text" className="form-input" id="insurance" placeholder="World Nomads — Policy #WN-123456" value={insurance} onChange={(e) => setInsurance(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Special Requests (Optional)</label>
                <textarea className="form-textarea" id="specialReqs" placeholder="Dietary requirements, birthday celebrations, photography focus, custom dates, etc." rows={3} value={specialReqs} onChange={(e) => setSpecialReqs(e.target.value)} />
              </div>

              <div className="form-group">
                <label style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", cursor: "pointer", fontSize: "0.87rem" }}>
                  <input
                    type="checkbox"
                    id="termsCheck"
                    style={{ width: "18px", height: "18px", marginTop: "2px", flexShrink: 0 }}
                    checked={termsChecked}
                    onChange={(e) => setTermsChecked(e.target.checked)}
                  />
                  <span>
                    I have read the{" "}
                    <Link href="/prepare" style={{ color: "var(--amber)" }}>preparation guide</Link>{" "}
                    and understand the physical demands and altitude risks of this trek. I confirm I have or will obtain appropriate travel insurance with helicopter evacuation coverage.
                  </span>
                </label>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button className="btn btn-dark" onClick={() => nextStep(3)} type="button">← Back</button>
              <button className="btn btn-primary btn-lg" onClick={validateStep4} type="button">Continue to Payment →</button>
            </div>
          </div>

          {/* ── STEP 5: Payment ── */}
          <div className={`booking-step${currentStep === 5 ? " active" : ""}`} id="step5">
            <div className="step-card">
              <h2 className="step-title">Secure Your Spot</h2>
              <p className="step-subtitle">
                A {depositPct}% deposit confirms your booking. The remaining balance is paid in cash at our Kathmandu office when you arrive.
              </p>

              <div className="deposit-info">
                <div className="deposit-info-title"><Icon name="card" /> Deposit Payment</div>
                <div className="deposit-info-text">
                  Your deposit secures your group&apos;s place. Trip price: <span id="totalAmountDisplay">{totalDisplayLabel}</span>. Balance of{" "}
                  <span id="balanceAmountDisplay">{balanceLabel}</span> is paid in cash on arrival in Kathmandu. Cancellation: full refund 90+ days before, 50% refund 60–89 days.
                </div>
              </div>

              {trek.price ? (
                <div className="payment-methods">
                  <div
                    className={`pay-method${payMethod === "card" ? " selected" : ""}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setPayMethod("card")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setPayMethod("card");
                      }
                    }}
                  >
                    <div className="pay-method-icon"><Icon name="card" /></div>
                    <div className="pay-method-name">Credit / Debit Card</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--stone)" }}>Visa, Mastercard, Amex, Apple Pay, Google Pay</div>
                    <div style={{ fontWeight: 700, marginTop: "0.4rem" }}>{formatUsd(qCard.depositDueCents)}</div>
                  </div>
                  <div
                    className={`pay-method${payMethod === "bank" ? " selected" : ""}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setPayMethod("bank")}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setPayMethod("bank");
                      }
                    }}
                  >
                    <div className="pay-method-icon"><Icon name="bank" /></div>
                    <div className="pay-method-name">US Bank Account</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--stone)" }}>US bank accounts only · clears in a few business days</div>
                    <div style={{ fontWeight: 700, marginTop: "0.4rem" }}>
                      {formatUsd(qBank.depositDueCents)}{" "}
                      <span style={{ color: "var(--amber-deep)", fontWeight: 600 }}>· save {formatUsd(qBank.bankSavingsCents)}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="info-box info-box-amber" style={{ marginBottom: "1.25rem" }}>
                  <div className="info-box-title"><Icon name="chat" /> Custom treks are quoted individually</div>
                  Contact us and we&apos;ll put together a quote — there&apos;s nothing to pay online yet.
                </div>
              )}

              <label className="field" style={{ marginBottom: "1.25rem", display: "block" }}>
                <span>Referral code (optional)</span>
                <input
                  className="form-input"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  placeholder="Booking with a partner? Enter their code"
                  autoCapitalize="characters"
                  autoComplete="off"
                />
              </label>

              <div className="info-box info-box-green" style={{ marginBottom: "1.25rem" }}>
                <div className="info-box-title"><Icon name="lock" /> Secure Payment via Stripe</div>
                You&apos;ll finish on Stripe&apos;s secure checkout page. Your card or bank details never touch Peak Pursuit.
              </div>

              {payError && (
                <div className="info-box info-box-amber" role="alert" style={{ marginBottom: "1.25rem" }}>
                  {payError}
                </div>
              )}

              <button
                className="btn btn-primary"
                style={{ width: "100%", justifyContent: "center", fontSize: "1.05rem", padding: "1.1rem" }}
                onClick={payDeposit}
                id="payBtn"
                type="button"
                disabled={submitting || !trek.price}
              >
                {submitting ? (
                  "Redirecting to secure checkout..."
                ) : trek.price ? (
                  <><Icon name="lock" /> Pay Deposit — <span id="payDepositBtn">{formatUsd(q.depositDueCents)}</span></>
                ) : (
                  "Contact us for a quote"
                )}
              </button>
              <div className="stripe-powered">
                <span className="lock-icon"><Icon name="lock" /></span>
                Secured by Stripe · 256-bit SSL encryption · PCI DSS compliant
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <button className="btn btn-dark" onClick={() => nextStep(4)} type="button">← Back</button>
            </div>
          </div>
        </div>

        {/* Booking Summary Sidebar */}
        <div className="booking-sidebar">
          <div className="summary-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={trek.img}
              alt="Trek"
              className="summary-img"
              id="summaryImg"
              onError={(e) => {
                const el = e.currentTarget;
                if (!el.dataset.fallback) {
                  el.dataset.fallback = "1";
                  el.src = placeholderUri(trek.name);
                }
              }}
            />
            <div className="summary-body">
              <div className="summary-trek-name" id="summaryTrekName">{trek.name}</div>
              <div className="summary-row">
                <span className="summary-label">Difficulty</span>
                <span className="summary-val" id="summaryDiff">{trek.diff}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Duration</span>
                <span className="summary-val" id="summaryDays">{trek.days}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Max Altitude</span>
                <span className="summary-val" id="summaryAlt">{trek.alt}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Start Date</span>
                <span className="summary-val" id="summaryDate">{summaryDateLabel}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Group Size</span>
                <span className="summary-val" id="summarySize">{summarySizeLabel}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Gear Rental</span>
                <span className="summary-val" id="summaryGear">{summaryGearLabel}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Price per person</span>
                <span className="summary-val" id="summaryPPP">{pppLabel}</span>
              </div>
              {privateGuide && (
                <div className="summary-row">
                  <span className="summary-label">Private trek</span>
                  <span className="summary-val">+{fmtMoney(PRIVATE_GUIDE_PER_PERSON)} / person</span>
                </div>
              )}
              {chosenAddons.map((a) => (
                <div className="summary-row" key={a.id}>
                  <span className="summary-label">{a.name}</span>
                  <span className="summary-val">+{fmtMoney(a.perPerson)} / person</span>
                </div>
              ))}
              <div className="summary-total-row">
                <span className="summary-total-label">Total (USD)</span>
                <span className="summary-total-val" id="summaryTotal">{totalLabel}</span>
              </div>
              <div className="summary-deposit-row">
                <span className="summary-deposit-label">Deposit due now ({depositPct}%)</span>
                <span className="summary-deposit-val" id="summaryDeposit">{depositLabel}</span>
              </div>
              {balance > 0 && (
                <div className="summary-deposit-row">
                  <span className="summary-deposit-label">Cash on arrival</span>
                  <span className="summary-deposit-val">{balanceLabel}</span>
                </div>
              )}
              <div className="security-badges">
                <div className="security-badge"><span><Icon name="lock" /></span> Secure Stripe</div>
                <div className="security-badge"><span><Icon name="undo" /></span> Free cancellation 90d</div>
                <div className="security-badge"><span><Icon name="check" /></span> Permit included</div>
              </div>
            </div>
          </div>
          <div style={{ marginTop: "1rem", background: "var(--white)", borderRadius: "var(--radius)", padding: "1.25rem", boxShadow: "var(--shadow-sm)", border: "1px solid var(--border-dark)" }}>
            <div style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.75rem", color: "var(--navy)" }}>Need Help?</div>
            <a href="https://wa.me/9779851173143" style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.87rem", color: "var(--stone-dark)", padding: "0.5rem 0", borderBottom: "1px solid var(--border-dark)" }}>
              <span><Icon name="chat" /></span> WhatsApp us
            </a>
            <a href="mailto:namaste@peakpursuit.com" style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.87rem", color: "var(--stone-dark)", padding: "0.5rem 0" }}>
              <span><Icon name="mail" /></span> namaste@peakpursuit.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
