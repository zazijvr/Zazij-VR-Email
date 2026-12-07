import React, { useId, useMemo } from 'react';
import { Check } from 'lucide-react';
import { ThemeInfo } from '../theme';

// Výzdoba motivů (stejně jako v Moje Káře): sníh a Rudolf ve vánočním, padající lístky v Sakuře.
// Vykreslí se vždy, vidět jsou jen ve svém motivu (CSS v index.css).

/** Padající sníh – jen ve vánočním motivu */
export const Snowfall: React.FC = () => {
  const flakes = useMemo(
    () =>
      Array.from({ length: 15 }, (_, i) => {
        const size = 2 + Math.random() * 3.5;
        return {
          key: i,
          style: {
            left: `${Math.random() * 100}%`,
            width: `${size}px`,
            height: `${size}px`,
            '--o': 0.35 + Math.random() * 0.5,
            animationDuration: `${5 + Math.random() * 5}s`,
            animationDelay: `${-Math.random() * 10}s`,
            '--sway': `${(Math.random() - 0.5) * 40}px`,
          } as React.CSSProperties,
        };
      }),
    []
  );
  return (
    <div className="vr-snow" aria-hidden="true">
      {flakes.map((f) => (
        <span key={f.key} style={f.style} />
      ))}
    </div>
  );
};

/** Padající okvětní lístky – jen v motivu Sakura */
export const Petals: React.FC = () => {
  const petals = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const size = 7 + Math.random() * 6;
        return {
          key: i,
          style: {
            left: `${Math.random() * 100}%`,
            width: `${size}px`,
            height: `${size * 0.8}px`,
            opacity: 0.45 + Math.random() * 0.4,
            animationDuration: `${12 + Math.random() * 10}s`,
            animationDelay: `${-Math.random() * 20}s`,
            '--sway': `${(Math.random() - 0.3) * 70}px`,
          } as React.CSSProperties,
        };
      }),
    []
  );
  return (
    <div className="vr-petals" aria-hidden="true">
      {petals.map((p) => (
        <span key={p.key} style={p.style} />
      ))}
    </div>
  );
};

/**
 * Logo Zažij VR jako sob Rudolf (jen vánoční motiv): parohy na brýlích VR, červený nos mezi V a R.
 * SVG ve stejných souřadnicích jako obrázek loga (150 × 50) – přes něj, parohy přesahují nahoru.
 */
export const RudolphOverlay: React.FC = () => (
  <svg viewBox="0 0 150 50" className="vr-xmas-only absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden="true">
    <g stroke="#8b5a2b" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M96 11 C93 4 90 -2 86 -8" />
      <path d="M92.5 2 C88 1 85 -1 82 -4" />
      <path d="M89.5 -3 C90 -7 91 -10 93 -13" />
      <path d="M124 11 C127 4 130 -2 134 -8" />
      <path d="M127.5 2 C132 1 135 -1 138 -4" />
      <path d="M130.5 -3 C130 -7 129 -10 127 -13" />
    </g>
    <g stroke="#c08552" strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.8">
      <path d="M95.3 9 C92.8 3.5 90.3 -1.5 86.6 -7" />
      <path d="M124.7 9 C127.2 3.5 129.7 -1.5 133.4 -7" />
    </g>
    <circle className="vr-rudolph-nose" cx="105.6" cy="31.2" r="3.1" fill="#ef233c" />
    <circle cx="104.7" cy="30.2" r="0.95" fill="#ffffff" opacity="0.85" />
  </svg>
);

/** Okno po automatickém zapnutí vánočního motivu: nechat, nebo vrátit předchozí motiv */
export const XmasThemePrompt: React.FC<{ onKeep: () => void; onRevert: () => void }> = ({ onKeep, onRevert }) => (
  <div className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="vr-xmas-title"
      className="w-full max-w-sm rounded-2xl bg-gradient-to-br from-navy-light to-navy-deep border border-neon-blue/40 p-5 text-center shadow-[0_0_30px_rgb(var(--c-neon-blue)/0.2)]"
    >
      <div className="text-4xl leading-none mb-2" aria-hidden="true">🎄</div>
      <h2 id="vr-xmas-title" className="text-lg font-bold font-rajdhani text-white tracking-wide">Vánoční motiv</h2>
      <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
        Na svátky jsme poštu převlékli do vánočního. Chceš ho nechat, nebo vrátit svůj motiv?
      </p>
      <p className="mt-1 text-[11px] text-slate-500">Po 1. lednu se motiv vrátí sám. Změnit ho jde kdykoli v Nastavení.</p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onRevert}
          className="py-2.5 rounded-xl text-sm font-semibold text-slate-300 bg-navy border border-slate-700 hover:border-slate-500"
        >
          Vrátit můj motiv
        </button>
        <button
          type="button"
          onClick={onKeep}
          className="py-2.5 rounded-xl text-sm font-bold bg-neon-blue text-navy active:scale-95 transition-transform shadow-[0_0_15px_rgb(var(--c-neon-blue)/0.4)]"
        >
          Nechat vánoční
        </button>
      </div>
    </div>
  </div>
);

/**
 * Náhled motivu v Nastavení: zmenšenina pošty (panel složek, seznam zpráv, tlačítko) v pevných
 * barvách daného motivu – každá dlaždice ukazuje svůj motiv.
 */
export const ThemeTile: React.FC<{ theme: ThemeInfo; selected: boolean; onSelect: () => void }> = ({ theme, selected, onSelect }) => {
  const p = theme.preview;
  const glow = theme.light || theme.id === 'dark' ? 'none' : `0 0 6px ${p.accent}`;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`relative flex flex-col gap-1.5 p-1.5 rounded-xl border text-left transition-all ${
        selected ? 'border-neon-blue bg-neon-blue/10' : 'border-slate-700/80 bg-navy hover:border-slate-500'
      }`}
    >
      <span aria-hidden="true" className="flex w-full aspect-[4/3] rounded-lg overflow-hidden border" style={{ background: p.bg, borderColor: p.line }}>
        {/* Panel složek */}
        <span className="flex flex-col gap-1 w-1/3 p-1.5" style={{ borderRight: `1px solid ${p.line}` }}>
          <span className="h-2 rounded-sm" style={{ background: p.accent, boxShadow: glow, opacity: 0.9 }} />
          <span className="h-1 w-4/5 rounded-full" style={{ background: p.text, opacity: 0.7 }} />
          <span className="h-1 w-3/5 rounded-full" style={{ background: p.muted }} />
          <span className="h-1 w-2/3 rounded-full" style={{ background: p.muted }} />
        </span>
        {/* Seznam zpráv */}
        <span className="flex flex-col gap-1 flex-1 p-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="flex items-center gap-1 p-1 rounded" style={{ background: p.card, border: `1px solid ${p.line}` }}>
              <span className="w-1 h-1 rounded-full shrink-0" style={{ background: i === 0 ? p.accent : 'transparent', boxShadow: i === 0 ? glow : 'none' }} />
              <span className="flex flex-col gap-0.5 flex-1">
                <span className="block h-1 rounded-full" style={{ background: p.text, opacity: 0.8, width: `${80 - i * 15}%` }} />
                <span className="block h-1 rounded-full" style={{ background: p.muted, width: `${55 - i * 8}%` }} />
              </span>
            </span>
          ))}
        </span>
      </span>
      <span className="px-0.5 pb-0.5">
        <span className={`block text-xs font-bold leading-tight ${selected ? 'text-neon-blue' : 'text-white'}`}>{theme.name}</span>
        <span className="block text-[10px] leading-tight text-slate-500">{theme.desc}</span>
      </span>
      {selected && (
        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-neon-blue text-navy flex items-center justify-center">
          <Check size={11} strokeWidth={3} />
        </span>
      )}
    </button>
  );
};

// ───────── Sakura: kvetoucí větev v hlavičce (stejná jako v Moje Káře) ─────────

/** Pětilistý květ sakury (střed x, y; velikost s) */
const Blossom: React.FC<{ x: number; y: number; s?: number; rot?: number; fill: string }> = ({ x, y, s = 1, rot = 0, fill }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx="0" cy="-4.2" rx="3.1" ry="4.4" fill={fill} transform={`rotate(${a})`} />
    ))}
    <circle r="1.7" fill="#d6336c" />
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={`s${a}`} cx="0" cy="-2.6" r="0.45" fill="#a61e4d" transform={`rotate(${a + 36})`} />
    ))}
  </g>
);

/**
 * Kvetoucí větev – visí shora z rohu hlavičky a jemně se houpe. Jen v motivu Sakura (.vr-sakura-only).
 * flip = větev vyrůstá z pravého horního rohu.
 */
export const SakuraBranch: React.FC<{ className?: string; flip?: boolean }> = ({ className = '', flip = false }) => {
  // Vlastní id přechodu – jinak by větev sahala na přechod ze skryté hlavičky (mobil / desktop)
  const gid = `vr-petal-${useId().replace(/:/g, '')}`;
  const petal = `url(#${gid})`;
  return (
  <svg
    viewBox="0 0 130 60"
    className={`vr-sakura-only overflow-visible ${className}`}
    preserveAspectRatio={flip ? 'xMaxYMin meet' : 'xMinYMin meet'}
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id={gid} cx="50%" cy="80%" r="80%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="55%" stopColor="#ffd6e5" />
        <stop offset="100%" stopColor="#f48fb1" />
      </radialGradient>
    </defs>
    <g className="vr-sakura-sway">
      <path d="M2 -6 C18 6 34 12 58 18 C80 24 98 32 126 40" stroke="#6d4c41" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M40 14 C44 24 48 30 56 36" stroke="#6d4c41" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M84 27 C90 18 96 14 104 10" stroke="#6d4c41" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <path d="M100 33 C104 42 108 48 116 54" stroke="#6d4c41" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M66 20 q6 -7 13 -3 q-6 7 -13 3 Z" fill="#7cb342" opacity="0.8" />
      <path d="M112 37 q6 -5 12 0 q-6 5 -12 0 Z" fill="#7cb342" opacity="0.8" />
      <Blossom x={20} y={6} s={0.95} rot={10} fill={petal} />
      <Blossom x={56} y={37} s={1.05} rot={-8} fill={petal} />
      <Blossom x={46} y={20} s={0.75} rot={30} fill={petal} />
      <Blossom x={84} y={28} s={0.9} rot={20} fill={petal} />
      <Blossom x={104} y={9} s={0.85} rot={-15} fill={petal} />
      <Blossom x={116} y={54} s={0.95} rot={40} fill={petal} />
      <Blossom x={126} y={41} s={0.8} rot={-20} fill={petal} />
      <ellipse cx="70" cy="12" rx="2" ry="2.8" fill="#f48fb1" transform="rotate(-30 70 12)" />
      <ellipse cx="96" cy="17" rx="1.8" ry="2.6" fill="#f06595" transform="rotate(20 96 17)" />
      <ellipse cx="34" cy="10" rx="1.8" ry="2.6" fill="#f48fb1" transform="rotate(-40 34 10)" />
    </g>
  </svg>
  );
};

// ───────── Vánoční motiv: další výzdoba (vše .vr-xmas-only – mimo vánoční motiv skryté) ─────────

const BULB_COLORS = ['#e63946', '#f2c14e', '#2fbf71', '#4cc9f0'];

/** Řetěz barevných žárovek přes spodní hranu hlavičky (rodič musí mít position: relative) */
export const XmasLights: React.FC<{ count?: number; className?: string }> = ({ count = 18, className = '' }) => (
  <div className={`vr-xmas-only absolute left-0 right-0 -bottom-[10px] h-[18px] pointer-events-none z-30 ${className}`} aria-hidden="true">
    <svg className="absolute inset-x-0 top-0 w-full h-[9px]" viewBox="0 0 160 9" preserveAspectRatio="none">
      <path
        d={Array.from({ length: count }, (_, i) => {
          const x0 = (i * 160) / count;
          const x1 = ((i + 1) * 160) / count;
          return `${i === 0 ? `M${x0} 1` : ''} Q${(x0 + x1) / 2} 7 ${x1} 1`;
        }).join(' ')}
        stroke="#2b3d33"
        strokeWidth="1"
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
    {Array.from({ length: count }, (_, i) => {
      const c = BULB_COLORS[i % BULB_COLORS.length];
      return (
        <span
          key={i}
          className="vr-bulb absolute top-[4px] w-[6px] h-[9px] rounded-full"
          style={{ left: `calc(${((i + 0.5) * 100) / count}% - 3px)`, background: c, boxShadow: `0 0 7px ${c}`, animationDelay: `${(i % 4) * 0.45}s` }}
        />
      );
    })}
  </div>
);

/** Sněhová čepice na horní hraně prvku (tlačítko, panel) – rodič position: relative */
export const SnowCap: React.FC<{ className?: string }> = ({ className = 'left-1 right-1' }) => (
  <div className={`vr-xmas-only absolute -top-[6px] h-[10px] pointer-events-none z-20 ${className}`} aria-hidden="true">
  <svg className="block w-full h-[16px]" viewBox="0 0 200 16" preserveAspectRatio="none">
    <path
      d="M0 10 V6 Q5 1 12 4 T27 3 Q34 0 41 4 T56 5 Q63 1 71 4 T87 4 Q94 0 102 4 T118 5 Q125 1 133 4 T148 3 Q156 0 163 5 T179 4 Q187 1 194 4 Q198 5 200 7 V10 Z"
      fill="#ffffff"
      fillOpacity="0.95"
    />
    {/* rampouchy */}
    <path d="M30 9 l2 6 l2 -6 Z M92 9 l1.6 5 l1.6 -5 Z M151 9 l2 7 l2 -7 Z" fill="#e8f6ff" fillOpacity="0.9" />
  </svg>
  </div>
);

/** Baňka na niti (x = místo uchycení, len = délka niti) */
const Bauble: React.FC<{ x: number; y: number; len: number; r: number; color: string; delay: number }> = ({ x, y, len, r, color, delay }) => (
  <g className="vr-bauble" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${delay}s` }}>
    <line x1={x} y1={y} x2={x} y2={y + len} stroke="#f2c14e" strokeWidth="0.8" opacity="0.8" />
    <rect x={x - r * 0.32} y={y + len - 1} width={r * 0.64} height={r * 0.42 + 1} rx="0.8" fill="#c9a227" />
    <circle cx={x} cy={y + len + r} r={r} fill={color} />
    <path d={`M${x - r * 0.95} ${y + len + r} Q${x} ${y + len + r * 1.45} ${x + r * 0.95} ${y + len + r}`} stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1" fill="none" />
    <ellipse cx={x - r * 0.38} cy={y + len + r * 0.6} rx={r * 0.26} ry={r * 0.4} fill="#ffffff" opacity="0.55" transform={`rotate(25 ${x - r * 0.38} ${y + len + r * 0.6})`} />
  </g>
);

/** Jedlová větev s baňkami – visí z pravého horního rohu hlavičky (místo neonových obvodů) */
export const XmasGarland: React.FC<{ className?: string }> = ({ className = '' }) => {
  // jehličí podél větve: krátké tahy na obě strany
  const branch = (t: number) => {
    // kubická křivka větve z pravého rohu doleva
    const P0 = [302, -4], P1 = [240, 22], P2 = [150, 30], P3 = [40, 6];
    const u = 1 - t;
    const x = u * u * u * P0[0] + 3 * u * u * t * P1[0] + 3 * u * t * t * P2[0] + t * t * t * P3[0];
    const y = u * u * u * P0[1] + 3 * u * u * t * P1[1] + 3 * u * t * t * P2[1] + t * t * t * P3[1];
    return [x, y];
  };
  // jehličí: hustě po obou stranách, směrem ke špičce kratší; trochu náhodné, ale pokaždé stejné
  const needles: string[] = [];
  const rnd = (i: number) => (Math.sin(i * 12.9898) * 43758.5453) % 1;
  for (let i = 0; i <= 150; i++) {
    const t = i / 150;
    const [x, y] = branch(t);
    const len = 15 * (1 - t * 0.5) * (0.8 + Math.abs(rnd(i)) * 0.4);
    const k = i % 3;
    if (k === 0) needles.push(`M${x} ${y} l${-len * 0.45} ${-len * 0.85}`);
    else if (k === 1) needles.push(`M${x} ${y} l${-len * 0.5} ${len * 0.85}`);
    else needles.push(`M${x} ${y} l${-len * 0.9} ${len * 0.15}`);
  }
  const [bx, by] = branch(0);
  return (
    <svg viewBox="0 0 300 130" className={`vr-xmas-only overflow-visible ${className}`} preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
      <g className="vr-garland-sway" style={{ transformOrigin: `${bx}px ${by}px` }}>
        <Bauble x={262} y={14} len={34} r={9} color="#d62839" delay={0} />
        <Bauble x={205} y={25} len={56} r={11} color="#f2c14e" delay={0.6} />
        <Bauble x={150} y={27} len={22} r={8} color="#2fbf71" delay={1.1} />
        <Bauble x={104} y={22} len={46} r={10} color="#d62839" delay={0.3} />
        <Bauble x={62} y={12} len={26} r={7} color="#e8f6ff" delay={0.9} />
        <path d={`M${bx} ${by} C240 22 150 30 40 6`} stroke="#5b3a1e" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d={needles.join(' ')} stroke="#17663a" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d={needles.filter((_, i) => i % 3 === 0).join(' ')} stroke="#2fbf71" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        {/* sníh na větvi */}
        <path d="M296 -2 C250 18 170 30 120 24 C150 27 220 22 290 2 Z" fill="#ffffff" opacity="0.85" />
        {/* mašle u rohu */}
        <path d="M282 6 C272 -4 266 8 280 9 C294 10 292 -2 282 6 Z" fill="#d62839" />
        <path d="M281 9 L276 22 M283 9 L289 21" stroke="#d62839" strokeWidth="2.4" strokeLinecap="round" />
        {/* světýlka ve větvi */}
        {[0.12, 0.3, 0.48, 0.66, 0.84].map((t, i) => {
          const [x, y] = branch(t);
          const c = BULB_COLORS[i % BULB_COLORS.length];
          // Záře jako průhledný kruh místo filtru drop-shadow – ten se při blikání přepočítává každý snímek
          return (
            <g key={i} className="vr-bulb" style={{ animationDelay: `${i * 0.35}s` }}>
              <circle cx={x - 3} cy={y + 2} r="3.6" fill={c} opacity="0.3" />
              <circle cx={x - 3} cy={y + 2} r="1.9" fill={c} />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/** Zasněžená krajinka dole v panelu složek: závěj, stromeček s dárky a sněhulák (místo neonových obvodů) */
export const XmasCorner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 260 110" className={`vr-xmas-only ${className}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    {/* stromeček */}
    <g transform="translate(26 4)">
      <rect x="27" y="78" width="10" height="12" rx="1.5" fill="#7c4a26" />
      <path d="M32 10 L52 40 H12 Z" fill="#2f9e55" />
      <path d="M32 26 L58 60 H6 Z" fill="#23864a" />
      <path d="M32 44 L64 82 H0 Z" fill="#1b6e3c" />
      <path d="M12 40 Q22 37 32 40 T52 40 M6 60 Q19 56.5 32 60 T58 60 M0 82 Q16 78 32 82 T64 82" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="2" fill="none" />
      <path d="M17 33 Q32 40 46 31 M12 52 Q32 60 52 50 M7 73 Q32 82 57 71" stroke="#f2c14e" strokeOpacity="0.7" strokeWidth="1" fill="none" />
      {[
        [24, 34, '#e63946', 0], [40, 33, '#4cc9f0', 0.5], [18, 53, '#f2c14e', 1], [32, 56, '#e63946', 0.3],
        [46, 51, '#ffffff', 0.8], [12, 74, '#4cc9f0', 1.2], [28, 77, '#f2c14e', 0.2], [44, 76, '#e63946', 0.9], [54, 72, '#2fbf71', 0.6],
      ].map(([cx, cy, c, d], i) => (
        <circle key={i} cx={cx as number} cy={cy as number} r="2.6" fill={c as string} className="vr-bulb" style={{ animationDelay: `${d}s` }} />
      ))}
      <circle cx="32" cy="9" r="9" fill="#f2c14e" opacity="0.22" />
      <path className="vr-star" d="M32 0 L34.4 6 L41 6.3 L35.9 10.4 L37.7 16.8 L32 13.2 L26.3 16.8 L28.1 10.4 L23 6.3 L29.6 6 Z" fill="#f2c14e" />
    </g>
    {/* dárky */}
    <rect x="86" y="80" width="18" height="14" rx="1.5" fill="#d62839" />
    <rect x="93.5" y="80" width="3" height="14" fill="#f2c14e" />
    <path d="M95 80 C90 74 88 79 95 80 C102 79 100 74 95 80" stroke="#f2c14e" strokeWidth="1.6" fill="none" />
    <rect x="106" y="85" width="14" height="10" rx="1.5" fill="#3a86ff" />
    <rect x="111.5" y="85" width="3" height="10" fill="#ffffff" />
    {/* sněhulák */}
    <g transform="translate(176 26)">
      <circle cx="24" cy="58" r="17" fill="#f4fbff" />
      <circle cx="24" cy="32" r="12" fill="#f4fbff" />
      <circle cx="24" cy="12" r="9" fill="#f4fbff" />
      <rect x="15" y="-6" width="18" height="10" rx="1.5" fill="#22262b" />
      <rect x="11" y="3" width="26" height="3" rx="1.5" fill="#22262b" />
      <circle cx="20.5" cy="10.5" r="1.3" fill="#22262b" />
      <circle cx="27.5" cy="10.5" r="1.3" fill="#22262b" />
      <path d="M24 13.5 L33 15.5 L24 16 Z" fill="#f28a1a" />
      <path d="M13 22 Q24 27 35 22 L36 26 Q24 31 12 26 Z" fill="#d62839" />
      <path d="M31 25 L34 36 L30 36 Z" fill="#d62839" />
      <circle cx="24" cy="30" r="1.4" fill="#22262b" />
      <circle cx="24" cy="36" r="1.4" fill="#22262b" />
      <path d="M13 32 L1 24 M4 26 L1 21 M35 32 L46 22" stroke="#7c4a26" strokeWidth="2" strokeLinecap="round" />
    </g>
    {/* závěj */}
    <path d="M0 110 V92 Q20 84 44 90 T96 92 Q130 84 160 90 T214 88 Q240 84 260 90 V110 Z" fill="#f4fbff" />
    <path d="M0 92 Q20 84 44 90 T96 92 Q130 84 160 90 T214 88 Q240 84 260 90" stroke="#cfe8ff" strokeWidth="1.5" fill="none" />
  </svg>
);

/** Sob pro saně (souřadnice od levého horního rohu, ~24 × 20); nose = Rudolf s červeným nosem */
const Reindeer: React.FC<{ x: number; y: number; nose?: boolean; delay?: number }> = ({ x, y, nose = false, delay = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="vr-gallop" style={{ animationDelay: `${delay}s` }} stroke="#6b4423" strokeWidth="1.6" strokeLinecap="round">
      <line x1="5" y1="12" x2="1.5" y2="18" />
      <line x1="8" y1="12.5" x2="9.5" y2="19" />
      <line x1="14" y1="12" x2="17.5" y2="17" />
      <line x1="16.5" y1="11.5" x2="21" y2="14.5" />
    </g>
    <ellipse cx="11" cy="9.5" rx="8" ry="3.8" fill="#8b5a2b" />
    <path d="M17 8 L20.5 3.5 L22.5 4.5 L19.5 9.5 Z" fill="#8b5a2b" />
    <ellipse cx="22" cy="3.6" rx="3" ry="1.9" fill="#8b5a2b" />
    <g stroke="#c08552" strokeWidth="1" strokeLinecap="round" fill="none">
      <path d="M21 2 L19.5 -2 M20.2 -0.2 L18 -1" />
      <path d="M22.5 2 L23.5 -2 M23.1 -0.3 L25 -1.3" />
    </g>
    <circle cx="3" cy="8.5" r="1.3" fill="#e8d6c0" />
    {nose ? <circle className="vr-rudolph-nose" cx="25" cy="4" r="1.5" fill="#ef233c" /> : <circle cx="24.9" cy="4" r="0.8" fill="#3b2412" />}
  </g>
);

/**
 * Santa na saních se třemi soby – jednou za čas přeletí přes horní část okna (jen vánoční motiv).
 * Celé je to CSS animace s dlouhou pauzou, žádné časovače v JS.
 */
/** Santa se soby jednou po spuštění přeletí přes hlavičku hlavního panelu (jen vánoční motiv, počítač).
 *  Je uvnitř panelu – vylétá zpoza bočního menu a panel ho ořízne; po přeletu se odstraní (nic se nepřekresluje). */
export const SantaFlyby: React.FC = () => {
  const [done, setDone] = React.useState(false);
  if (done) return null;
  return (
  <div className="vr-santa-band" aria-hidden="true">
   <div className="vr-santa-flyby" onAnimationEnd={(e) => { if (e.target === e.currentTarget) setDone(true); }}>
    <svg viewBox="-40 -6 240 56" className="w-[200px] h-auto">
      <g fill="#f2c14e">
        {[[-34, 30, 0.9], [-26, 26, 1.3], [-18, 31, 1], [-10, 27, 1.5], [-3, 32, 1.1]].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} className="vr-bulb" style={{ animationDelay: `${i * 0.15}s`, animationDuration: '0.9s' }} />
        ))}
      </g>
      <path d="M44 22 C80 16 110 14 168 12" stroke="#f2c14e" strokeWidth="0.8" fill="none" opacity="0.8" />
      <path d="M6 38 C2 38 2 33 6 33 L46 33 C52 33 54 28 52 24" stroke="#f2c14e" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M10 33 L12 18 C20 15 34 15 44 18 L46 33 Z" fill="#c1121f" />
      <path d="M12 18 C20 15 34 15 44 18" stroke="#f2c14e" strokeWidth="1.4" fill="none" />
      <ellipse cx="18" cy="15" rx="6.5" ry="6" fill="#7f5539" />
      <rect x="15" y="7" width="5" height="4" rx="0.6" fill="#3a86ff" />
      <rect x="19.5" y="8.5" width="4" height="3.5" rx="0.6" fill="#2fbf71" />
      <ellipse cx="34" cy="14" rx="6" ry="6.5" fill="#d62839" />
      <rect x="28.5" y="16" width="11" height="2.2" fill="#2b2b2b" />
      <circle cx="35.5" cy="5.5" r="3.4" fill="#f5cba7" />
      <path d="M32 9 C33 12 38 12 39 9 C38 10 33 10 32 9 Z" fill="#ffffff" />
      <path d="M32.2 4 C33 -1 38 -2 41.5 1 L38.8 4.2 Z" fill="#d62839" />
      <rect x="31.8" y="3.4" width="7.4" height="2" rx="1" fill="#ffffff" />
      <circle cx="41.8" cy="1.2" r="1.4" fill="#ffffff" />
      <Reindeer x={92} y={14} delay={0.12} />
      <Reindeer x={124} y={10} delay={0.24} />
      <Reindeer x={158} y={4} nose />
    </svg>
   </div>
  </div>
  );
};
