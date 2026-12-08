"use client";

import { useEffect, useRef, useState } from "react";
import { CONFIG } from "./config";

const G = CONFIG.games;
const HEARTS = ["💗", "💖", "💕", "❤️", "💘"];

type Drop = { id: number; e: string; left: number; dur: number; trap?: string; caught?: boolean };
let did = 0;

/* 💗 Унаж буй зүрхнүүдийг барих. Хуурамч зүйлс барьвал оноо хасагдана. */
export function HeartGame({ onWin, onTrap }: { onWin: () => void; onTrap: (say: string) => void }) {
  const [drops, setDrops] = useState<Drop[]>([]);
  const [score, setScore] = useState(0);
  const won = score >= G.heartsToCatch;

  useEffect(() => {
    if (won) return;
    const iv = setInterval(() => {
      const isTrap = Math.random() < 0.22;
      const trap = G.traps[(Math.random() * G.traps.length) | 0];
      setDrops((ds) => [
        ...ds,
        {
          id: ++did,
          e: isTrap ? trap.e : HEARTS[(Math.random() * HEARTS.length) | 0],
          trap: isTrap ? trap.say : undefined,
          left: 6 + Math.random() * 82,
          dur: 2.6 + Math.random() * 1.6,
        },
      ]);
    }, 520);
    return () => clearInterval(iv);
  }, [won]);

  // Хангалттай зүрх бармагц шууд дараагийн хуудас руу
  const onWinRef = useRef(onWin);
  useEffect(() => {
    onWinRef.current = onWin;
  });
  useEffect(() => {
    if (!won) return;
    const t = setTimeout(() => onWinRef.current(), 600);
    return () => clearTimeout(t);
  }, [won]);

  const catchDrop = (d: Drop) => {
    if (d.caught || won) return;
    setDrops((ds) => ds.map((x) => (x.id === d.id ? { ...x, caught: true } : x)));
    setTimeout(() => setDrops((ds) => ds.filter((x) => x.id !== d.id)), 350);
    if (d.trap) {
      onTrap(d.trap);
      setScore((n) => Math.max(0, n - 1));
    } else {
      setScore((n) => n + 1);
    }
  };

  return (
    <div className="card game-card">
      <span className="buddy" aria-hidden>🐱</span>
      <span className="ok-badge">💗 ЗАХИА ТҮГЖЭЭТЭЙ БАЙНА</span>
      <h1 className="f-title game-title">{G.heartsToCatch} зүрх бариад захиагаа нээгээрэй</h1>
      <p className="f-sub">Зүрхэн дээр дараарай. Бусад юмнаас болгоомжлоорой 😼</p>
      <div className="game-bar">
        <div style={{ width: Math.min(100, (score / G.heartsToCatch) * 100) + "%" }} />
        <span>
          {Math.min(score, G.heartsToCatch)} / {G.heartsToCatch}
        </span>
      </div>
      <div className={"game-field" + (won ? " won" : "")}>
        {drops.map((d) => (
          <button
            key={d.id}
            className={"drop" + (d.caught ? (d.trap ? " bad" : " got") : "")}
            style={{ left: d.left + "%", animationDuration: d.dur + "s" }}
            onPointerDown={() => catchDrop(d)}
            onAnimationEnd={(e) => e.animationName === "fallDrop" && setDrops((ds) => ds.filter((x) => x.id !== d.id))}
            aria-label={d.trap ? "хуурамч" : "зүрх"}
          >
            {d.e}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 🥠 Азын жигнэрэг: дарахад хагарч, санамсаргүй зурвас гарна. */
export function Fortune({ onSeen, onNext }: { onSeen: (t: string) => void; onNext: () => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [n, setN] = useState(0);

  const crack = () => {
    // Нэгээс олон зурвас байвал өмнөхөө давтахгүй; ганц бол үргэлж тэрийг
    const pool = G.fortunes.length > 1 ? G.fortunes.filter((f) => f !== msg) : G.fortunes;
    const t = pool[(Math.random() * pool.length) | 0];
    setMsg(t);
    setN((x) => x + 1);
    onSeen(t);
  };

  return (
    <div className="card fortune-card">
      <span className="buddy" aria-hidden>🐼</span>
      <span className="ok-badge">🥠 АЗЫН ЖИГНЭРЭГ</span>
      {msg ? (
        <div key={n} className="fortune-open">
          <div className="fortune-halves">
            <span>🥠</span>
            <span>🥠</span>
          </div>
          <div className="fortune-paper">{msg}</div>
          <div className="fortune-acts">
            <button className="btn-no" onClick={crack}>
              🥠 Дахиад нэгийг
            </button>
            <button className="btn-pill" onClick={onNext}>
              Цааш нь →
            </button>
          </div>
        </div>
      ) : (
        <>
          <button className="fortune-cookie" onClick={crack} aria-label="Жигнэрэг хагалах">
            🥠
          </button>
          <p className="f-sub">Дээр нь дарж хагалаарай</p>
        </>
      )}
    </div>
  );
}

/* 🎟️ Хайрын купонууд: дарахад бүрхүүл нь урагдаж, "ашиглах" товч гарна. */
export function Coupons({ onUse, onNext }: { onUse: (t: string) => void; onNext: () => void }) {
  const [open, setOpen] = useState<number[]>([]);
  const [used, setUsed] = useState<number[]>([]);
  const full = used.length >= G.couponPicks;

  return (
    <div className="card coupon-card">
      <span className="buddy" aria-hidden>🐰</span>
      <span className="ok-badge">🎟️ ХАЙРЫН КУПОН</span>
      <h1 className="f-title">Чамд зориулсан купонууд</h1>
      <p className="f-sub">Урж нээгээд хамгийн дуртай {G.couponPicks}-ыг нь сонгоорой. Хугацаа дуусахгүй 😉</p>
      <div className={"coupon-left" + (full ? " full" : "")}>
        {full ? "🎉 Сонголт дууслаа!" : `${used.length} / ${G.couponPicks} сонгосон`}
      </div>
      <div className="coupons">
        {G.coupons.map((c, n) => (
          <div
            key={n}
            className={
              "coupon" + (open.includes(n) ? " open" : "") + (used.includes(n) ? " used" : full ? " off" : "")
            }
          >
            <div className="coupon-body">
              <span className="coupon-e">{c.e}</span>
              <span className="coupon-t">{c.t}</span>
              {open.includes(n) &&
                (used.includes(n) ? (
                  <span className="coupon-stamp">СОНГОСОН ✓</span>
                ) : full ? null : (
                  <button
                    className="coupon-use"
                    onClick={() => {
                      setUsed((u) => [...u, n]);
                      onUse(c.e + " " + c.t);
                    }}
                  >
                    Сонгох
                  </button>
                ))}
            </div>
            <button className="coupon-cover" onClick={() => setOpen((o) => [...o, n])} aria-label="Купон урах">
              <span>🎟️</span>
              <small>урж нээх</small>
            </button>
          </div>
        ))}
      </div>
      {full ? (
        <button className="btn-pill" onClick={onNext}>
          Сүүлийн нэг зүйл… →
        </button>
      ) : (
        <p className="foot">Сонгосон купон чинь Мянгаад очно 💌</p>
      )}
    </div>
  );
}

/* 🎄 Гацуур чимэглэх: тоглоомоо сонгоод гацуур дээр дарж өлгөнө */
type Toy = { e: string; x: number; y: number; id: number };
// Гацуурын давхаргууд (хувиар: top, өндөр, өргөн). inTree ба SVG хоёулаа үүнийг ашиглана.
const TIERS = [
  { top: 8, h: 26, w: 42 },
  { top: 20, h: 28, w: 60 },
  { top: 34, h: 30, w: 78 },
  { top: 50, h: 34, w: 96 },
];
const inTree = (x: number, y: number) =>
  TIERS.some((t) => y >= t.top && y <= t.top + t.h + 3 && Math.abs(x - 50) <= ((y - t.top) / t.h) * (t.w / 2));

// SVG координат (viewBox 0 0 100 100, preserveAspectRatio=none биш тул хувьтай тэнцүү)
const tierPath = (t: (typeof TIERS)[number]) => {
  const ax = 50, ay = t.top, by = t.top + t.h, hw = t.w / 2, n = 5;
  let d = `M${ax} ${ay} L${ax + hw} ${by}`;
  for (let k = 0; k < n; k++) {
    const x1 = ax + hw - ((k + 1) * 2 * hw) / n;
    const cx = (ax + hw - (k * 2 * hw) / n + x1) / 2;
    d += ` Q${cx} ${by + 3.2} ${x1} ${by}`;
  }
  return d + " Z";
};
const snowPath = (t: (typeof TIERS)[number]) => {
  const by = t.top + t.h - 1.2, hw = t.w / 2 - 2;
  return `M${50 - hw} ${by} Q${50} ${by + 2.5} ${50 + hw} ${by}`;
};
// Гоёлын утас (алтан ширхэгтэй) ба түүн дагуух гэрлүүд
const garland = (t: (typeof TIERS)[number], i: number) => {
  const y0 = t.top + t.h * 0.62, hw = (t.w / 2) * 0.62 * ((y0 - t.top) / t.h) * 1.6;
  const flip = i % 2 ? -1 : 1;
  return { x0: 50 - hw * flip, y0: y0 - 3, cx: 50, cy: y0 + 5, x1: 50 + hw * flip, y1: y0 + 1 };
};
const GARLANDS = TIERS.map(garland);
const LIGHTS: [number, number][] = GARLANDS.flatMap((g) =>
  [0.12, 0.3, 0.5, 0.7, 0.88].map((u): [number, number] => [
    (1 - u) ** 2 * g.x0 + 2 * (1 - u) * u * g.cx + u * u * g.x1,
    (1 - u) ** 2 * g.y0 + 2 * (1 - u) * u * g.cy + u * u * g.y1,
  ]),
);
const LIGHT_COLORS = ["#ff5c8a", "#ffd54a", "#7fd3ff", "#9dff8a", "#b98cff"];
const STAGE_SNOW = Array.from({ length: 22 }, (_, i) => ({ l: (i * 41) % 100, d: (i * 7) % 9, s: 6 + ((i * 5) % 7), t: 5 + ((i * 3) % 5) }));
const SKY_STARS = Array.from({ length: 18 }, (_, i) => ({ l: (i * 53) % 100, t: (i * 29) % 42, d: (i * 3) % 4 }));
let tid = 0;

export function TreeDecorator({ onDone }: { onDone: (toys: string[], x: number, y: number) => void }) {
  const T = CONFIG.tree;
  const [pick, setPick] = useState(T.toys[0]);
  const [toys, setToys] = useState<Toy[]>([]);
  const [lights, setLights] = useState(false);
  const [star, setStar] = useState(false);
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState(0);

  const place = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    if (!inTree(x, y)) {
      setHint((n) => n + 1);
      return;
    }
    setToys((ts) => [...ts, { e: pick, x, y, id: ++tid }]);
  };

  return (
    <div className="card tree-card">
      <span className="buddy" aria-hidden>
        ⛄
      </span>
      <span className="ok-badge">🎄 ШИНЭ ЖИЛИЙН ГАЦУУР</span>
      <h1 className="f-title tree-title">{T.title}</h1>
      <p className="f-sub">Тоглоомоо сонгоод гацуур дээрээ дарж өлгөөрэй</p>

      <div className={"tree-stage" + (lights ? " lit" : "") + (done ? " done" : "")}>
        {SKY_STARS.map((st, i) => (
          <i key={"k" + i} className="sky-star" style={{ left: st.l + "%", top: st.t + "%", animationDelay: st.d + "s" }} />
        ))}
        <span className="sky-moon" aria-hidden>
          🌙
        </span>
        {STAGE_SNOW.map((f, i) => (
          <i
            key={"f" + i}
            className="stage-snow"
            style={{ left: f.l + "%", width: f.s, height: f.s, animationDelay: f.d + "s", animationDuration: f.t + "s" }}
          />
        ))}
        <div className="tree-aura" aria-hidden />
        <div className="ground" aria-hidden />

        <div className="tree-area" onPointerDown={place}>
          <svg className="tree-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#5fdc93" />
                <stop offset=".55" stopColor="#1f8a50" />
                <stop offset="1" stopColor="#11603a" />
              </linearGradient>
              <linearGradient id="gold" x1="0" x2="1">
                <stop offset="0" stopColor="#fff2b0" />
                <stop offset=".5" stopColor="#ffcf4a" />
                <stop offset="1" stopColor="#e8a317" />
              </linearGradient>
            </defs>
            <rect x="45" y="84" width="10" height="11" rx="1.5" fill="#7a4a2e" />
            <rect x="45" y="84" width="3" height="11" fill="#9a6440" />
            {[...TIERS].reverse().map((t, i) => (
              <g key={i}>
                <path d={tierPath(t)} fill="url(#tg)" />
                <path d={tierPath(t)} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth=".6" />
                <path d={snowPath(t)} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="2.6 1.2" opacity=".92" />
              </g>
            ))}
            {GARLANDS.map((g, i) => (
              <path
                key={"g" + i}
                d={`M${g.x0} ${g.y0} Q${g.cx} ${g.cy} ${g.x1} ${g.y1}`}
                fill="none"
                stroke="url(#gold)"
                strokeWidth="1.1"
                strokeLinecap="round"
                strokeDasharray=".1 1.9"
                className="tinsel"
              />
            ))}
          </svg>
          {LIGHTS.map((l, i) => (
            <b
              key={i}
              className="tree-light"
              style={{ left: l[0] + "%", top: l[1] + "%", "--c": LIGHT_COLORS[i % LIGHT_COLORS.length], animationDelay: (i % 7) * 0.2 + "s" } as React.CSSProperties}
            />
          ))}
          {toys.map((t) => (
            <span
              key={t.id}
              className="tree-toy"
              style={{ left: t.x + "%", top: t.y + "%" }}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (!done) setToys((ts) => ts.filter((x) => x.id !== t.id));
              }}
            >
              {t.e}
              <i className="toy-spark">✨</i>
            </span>
          ))}
          <button className={"tree-star" + (star ? " on" : "")} onPointerDown={(e) => { e.stopPropagation(); setStar(true); }} aria-label="Од асаах">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M12 1.5l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.3l-6.4 3.6 1.5-7.1L1.7 8.9l7.2-.8z" />
            </svg>
          </button>
        </div>
        <div className="tree-gifts" aria-hidden>
          <span className="g1">🎁</span>
          <span className="g2">🎁</span>
          <span className="g3">🎁</span>
        </div>
      </div>
      {hint > 0 && !done && (
        <p key={hint} className="now-only">
          Гацуур дээрээ дараарай 🎄
        </p>
      )}

      {done ? (
        <p className="letter-thanks">✨ Хамгийн гоё гацуур чинь бэлэн боллоо ✨</p>
      ) : (
        <>
          <div className="toy-tray">
            {T.toys.map((e) => (
              <button key={e} className={"toy" + (pick === e ? " on" : "")} onClick={() => setPick(e)}>
                {e}
              </button>
            ))}
          </div>
          <p className="tree-count">
            {toys.length} тоглоом өлгөсөн · өлгөсөн тоглоом дээрээ дарвал авна
          </p>
          <div className="tree-acts">
            <button className="btn-no" onClick={() => setLights((v) => !v)}>
              💡 {lights ? "Гэрэл унтраах" : "Гэрэл асаах"}
            </button>
            <button
              className="btn-pill"
              disabled={toys.length === 0}
              onClick={(e) => {
                setDone(true);
                setLights(true);
                setStar(true);
                onDone(
                  toys.map((t) => t.e),
                  e.clientX,
                  e.clientY,
                );
              }}
            >
              ✨ Бэлэн боллоо
            </button>
          </div>
        </>
      )}
    </div>
  );
}
