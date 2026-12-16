"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { Difficulty } from "@/data/treks/types";
import { DIFFICULTY } from "@/lib/difficulty";
import { DifficultyPeaks } from "@/components/DifficultyBadge";
import type { TrekSummary } from "@/lib/homeTreks";
import { whatsappWith } from "@/lib/contact";
import { type Interest, type Length, type QuizAnswers, fitsExactly, rankTreks, reasons } from "@/lib/trekQuiz";
import HomeTrekCard from "./HomeTrekCard";

type Answers = { length?: Length; level?: Difficulty; interests?: Interest[] };

const LENGTHS: { value: Length; big: string; label: string; hint: string }[] = [
  { value: "short", big: "7", label: "About a week", hint: "A quick taste of the mountains" },
  { value: "mid", big: "14", label: "10 to 14 days", hint: "Time for the classic routes" },
  { value: "long", big: "21", label: "Two weeks or more", hint: "Go big and go remote" },
];

/** Adventure levels, in the quiz's own words. Each maps to one step of the site's 4-level difficulty scale. */
const LEVELS: { value: Difficulty; label: string; hint: string }[] = [
  { value: "green", label: "A little", hint: "Shorter days and gentle trails, mostly below 4,000 m" },
  { value: "blue", label: "A fair bit", hint: "Some steep climbs, up to about 5,000 m" },
  { value: "black", label: "A lot", hint: "Long days, often above 5,000 m" },
  { value: "double", label: "All of it", hint: "High passes and the toughest routes" },
];

/** Six photo cards in a 3 × 2 grid. "Surprise me" is its own button under them. */
const INTERESTS: { value: Exclude<Interest, "any">; label: string; img: string; position?: string }[] = [
  { value: "peaks", label: "The world's highest peaks", img: "/images/ebc/hero-everest-from-kalapathar.jpg", position: "center 20%" },
  { value: "summit", label: "Stand on a summit", img: "/images/trek_islandpeak.jpg", position: "68% center" },
  { value: "classics", label: "The famous classics", img: "/images/ebc/ebc-base-camp-rock.jpg", position: "center 62%" },
  { value: "lakes", label: "Glacier lakes and high passes", img: "/images/team/raj-gokyo-lake.jpg", position: "35% center" },
  { value: "quiet", label: "Trails without the crowds", img: "/images/ebc/walking-to-kalapathar.jpg", position: "center 60%" },
  { value: "culture", label: "Monasteries and village life", img: "/images/ebc/yak-by-the-stupa.jpg" },
];

const TITLES = ["How long can you get away for?", "How much adventure are you after?", "What's pulling you to the Himalaya?"];
const STEPS = TITLES.length;

const LEVEL_ORDER: Difficulty[] = ["green", "blue", "black", "double"];

/** Angle (degrees, 180 = far left, 0 = far right) for the middle of each dial segment. */
const angleFor = (i: number) => 180 - (i + 0.5) * (180 / LEVEL_ORDER.length);
const polar = (deg: number, r: number) => [110 + r * Math.cos((deg * Math.PI) / 180), 110 - r * Math.sin((deg * Math.PI) / 180)];
function arc(i: number) {
  const gap = 3;
  const a0 = 180 - i * 45 - gap / 2;
  const a1 = 180 - (i + 1) * 45 + gap / 2;
  const [x0, y0] = polar(a0, 96);
  const [x1, y1] = polar(a1, 96);
  const [x2, y2] = polar(a1, 62);
  const [x3, y3] = polar(a0, 62);
  return `M${x0} ${y0} A96 96 0 0 1 ${x1} ${y1} L${x2} ${y2} A62 62 0 0 0 ${x3} ${y3} Z`;
}

/**
 * "How much adventure?": four choices like every other question. The dial above them swings to whichever
 * choice you hover or focus, and to your pick when you click.
 */
function AdventureDial({ picked, onChoose, busy }: { picked?: Difficulty; onChoose: (v: Difficulty) => void; busy: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const pickedIdx = picked ? LEVEL_ORDER.indexOf(picked) : -1;
  const idx = hover ?? pickedIdx;
  const angle = idx >= 0 ? angleFor(idx) : 180; // resting needle points far left
  return (
    <div className="dial" onMouseLeave={() => setHover(null)}>
      <svg className="dial-svg" viewBox="0 0 220 124" aria-hidden="true" focusable="false">
        {LEVEL_ORDER.map((l, i) => (
          <path key={l} d={arc(i)} className={`dial-seg dial-seg-${i + 1}${i <= idx ? " is-on" : ""}`} onMouseEnter={() => setHover(i)} onClick={() => !busy && onChoose(l)} />
        ))}
        <line x1="110" y1="110" x2="190" y2="110" className="dial-needle" style={{ transform: `rotate(${-angle}deg)` }} />
        <circle cx="110" cy="110" r="9" className="dial-hub" />
      </svg>
      <div className="quiz-options quiz-options-4">
        {LEVELS.map((o, i) => (
          <button
            key={o.value}
            type="button"
            className={`quiz-option${picked === o.value ? " is-picked" : ""}${busy && picked === o.value ? " is-picking" : ""}`}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            onClick={() => !busy && onChoose(o.value)}
          >
            <span className="quiz-peaks"><DifficultyPeaks level={o.value} /></span>
            <span className="quiz-option-label">{o.label}</span>
            <span className="quiz-option-hint">{o.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** "Find your trek": three playful questions, then a top match with reasons and two more ideas. */
export default function TrekQuiz({ treks }: { treks: TrekSummary[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [picking, setPicking] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const done = step >= STEPS;

  const picks = useMemo(() => {
    if (!done) return [];
    return rankTreks(treks, answers as QuizAnswers);
  }, [done, answers, treks]);

  const choose = (key: keyof Answers, value: string) => {
    if (picking) return;
    setPicking(value);
    setAnswers((prev) => ({ ...prev, [key]: value }));
    // A short pause so the tap registers before the next question slides in.
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      setPicking(null);
      setStep((s) => s + 1);
      boxRef.current?.focus({ preventScroll: true });
    }, reduce ? 0 : 220);
  };
  const toggleInterest = (v: Interest) =>
    setAnswers((prev) => {
      const cur: Interest[] = (prev.interests ?? []).filter((x) => x !== "any");
      return { ...prev, interests: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
    });
  const finish = () => {
    setStep(STEPS);
    boxRef.current?.focus({ preventScroll: true });
  };
  const surprise = () => {
    setAnswers((prev) => ({ ...prev, interests: ["any"] }));
    finish();
  };
  const restart = () => {
    setAnswers({});
    setStep(0);
    boxRef.current?.focus({ preventScroll: true });
  };

  const opt = (key: keyof Answers, value: string) =>
    `quiz-option${answers[key] === value ? " is-picked" : ""}${picking === value ? " is-picking" : ""}`;

  const a = answers as QuizAnswers;
  const allHref = answers.level
    ? `/treks?level=${answers.level}`
    : "/treks";
  const [top, ...more] = picks;

  return (
    <div className="quiz" ref={boxRef} tabIndex={-1} aria-live="polite">
      <div className="quiz-top">
        <p className="quiz-progress">{done ? "Your results" : `Question ${step + 1} of ${STEPS}`}</p>
      </div>

      {!done ? (
        <fieldset className="quiz-step" key={step}>
          <legend className="quiz-q">{TITLES[step]}</legend>

          {step === 0 && (
            <div className="quiz-options quiz-options-3">
              {LENGTHS.map((o) => (
                <button key={o.value} type="button" className={opt("length", o.value)} onClick={() => choose("length", o.value)}>
                  <span className="quiz-big" aria-hidden="true">{o.big}<small>days</small></span>
                  <span className="quiz-option-label">{o.label}</span>
                  <span className="quiz-option-hint">{o.hint}</span>
                </button>
              ))}
            </div>
          )}

          {step === 1 && (
            <AdventureDial picked={answers.level} onChoose={(v) => choose("level", v)} busy={!!picking} />
          )}

          {step === 2 && (
            <>
              <p className="quiz-sub">Pick as many as you like.</p>
              <div className="quiz-options quiz-options-photos">
                {INTERESTS.map((o) => {
                  const on = (answers.interests ?? []).includes(o.value);
                  return (
                    <button
                      key={o.value}
                      type="button"
                      aria-pressed={on}
                      className={`quiz-option quiz-photo${on ? " is-picked" : ""}`}
                      onClick={() => toggleInterest(o.value)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={o.img} alt="" loading="lazy" style={o.position ? { objectPosition: o.position } : undefined} />
                      <span className="quiz-check" aria-hidden="true" />
                      <span className="quiz-option-label">{o.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="quiz-finish-row">
                <button
                  type="button"
                  className="btn btn-primary quiz-finish"
                  disabled={!(answers.interests ?? []).some((i) => i !== "any")}
                  onClick={finish}
                >
                  Show my treks
                </button>
                <button type="button" className="quiz-surprise" onClick={surprise}>
                  Or just surprise me
                </button>
              </div>
            </>
          )}

          {step > 0 && (
            <button type="button" className="quiz-back" onClick={() => setStep((s) => s - 1)}>
              Back
            </button>
          )}
        </fieldset>
      ) : (
        top && (
          <div className="quiz-results">
            <h3 className="quiz-q">Your best match</h3>
            {!fitsExactly(top, a) && (
              <p className="quiz-sub quiz-closest">
                No trek fits that length and adventure level exactly, so here are the closest matches. We can often
                shorten or stretch an itinerary, so just ask if you&apos;d like one adjusted.
              </p>
            )}
            <Link href={top.href} className="quiz-match">
              <div className="quiz-match-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={top.img} alt="" style={top.imgPosition ? { objectPosition: top.imgPosition } : undefined} />
              </div>
              <div className="quiz-match-body">
                <p className="quiz-match-title">{top.title}</p>
                <p className="quiz-match-tagline">{top.tagline}</p>
                <ul className="quiz-why">
                  {reasons(top, a).map((r) => (
                    <li key={r.text} className={r.fit ? undefined : "is-off"}>{r.text}</li>
                  ))}
                </ul>
                <p className="hc-price">{top.price ? <>From <strong>{top.price}</strong> USD</> : <strong>Ask for a quote</strong>}</p>
                <span className="btn btn-primary quiz-match-cta">See this trek</span>
              </div>
            </Link>

            {more.length > 0 && (
              <>
                <h4 className="quiz-more-title">Also worth a look</h4>
                <ul className="hc-grid quiz-more">
                  {more.map((t) => (
                    <li key={t.id}>
                      <HomeTrekCard trek={t} headingLevel={4} />
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="quiz-actions">
              <Link href={allHref} className="btn btn-dark">
                See all {answers.level ? DIFFICULTY[answers.level].label.toLowerCase() : ""} treks
              </Link>
              <button type="button" className="quiz-back" onClick={restart}>
                Start over
              </button>
            </div>
            <p className="quiz-help">
              Still deciding?{" "}
              <a href={whatsappWith("Namaste! Can you help me choose a trek?")} target="_blank" rel="noopener noreferrer">
                Ask us to help you choose
              </a>
            </p>
          </div>
        )
      )}
    </div>
  );
}
