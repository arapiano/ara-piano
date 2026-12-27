import type { Locale } from "@/lib/sheet-music";

// Both rows use the same white-key coordinates, starting at A0.
const blackNotes = new Set([1, 3, 6, 8, 10]);
const percent = (position: number) => (position * 100 / 52) + "%";
const keys = Array.from({length: 88}, (_, i) => 21 + i);
const whites = keys.filter(n => !blackNotes.has(n % 12));
const blacks = keys.filter(n => blackNotes.has(n % 12));
const shared = (n: number) => n >= 36 && n <= 96;
const middle = percent(whites.indexOf(60) + 0.5);

export default function KeyboardRange({locale}: {locale: Locale}) {
  const ja = locale === "ja";
  return <figure className="pg-range">
    <svg role="img" aria-labelledby="range-title range-desc" width="100%" height="100%">
      <title id="range-title">{ja ? "88鍵盤と61鍵盤の音域比較" : "88-key and 61-key ranges"}</title>
      <desc id="range-desc">{ja
        ? "上段はA0からC8。青い範囲が下段のC2からC7に対応します。中央のドはC4です。"
        : "The top keyboard spans A0 to C8. The blue range matches C2 to C7 below. Middle C is C4."}</desc>
      {[88,61].map(count => {
        const full = count === 88;
        const start = full ? 21 : 36;
        const first = percent(whites.indexOf(start));
        const end = percent(whites.indexOf(full ? 108 : 96) + 1);
        return <svg key={count} data-keys={count} y={full ? 0 : "52%"} height="48%" width="100%">
          <text x={first} y="15">{count}{ja ? "鍵" : " keys"}</text>
          {whites.map((n,i) => (full || shared(n)) && <rect key={n} data-note={n}
            x={percent(i)} y="22" width={percent(1)} height="53%"
            fill={full && shared(n) ? "#dfeaff" : "white"} stroke="#8d95a1" strokeWidth=".7"/>)}
          {blacks.map(n => (full || shared(n)) && <rect key={n} data-note={n}
            x={percent(whites.indexOf(n+1)-0.31)} y="22" width={percent(.62)} height="33%" fill="var(--ink)"/>)}
          <circle cx={middle} cy="61%" r="2.25" fill="var(--blue)"/>
          <text x={first} y="96%">{full ? "A0" : "C2"}</text>
          <text x={middle} y="96%" textAnchor="middle" fill="var(--blue)">C4</text>
          <text x={end} y="96%" textAnchor="end">{full ? "C8" : "C7"}</text>
        </svg>;
      })}
    </svg>
    <figcaption>{ja ? "淡い青は61鍵盤の音域、青い点は中央のド（C4）です。" : "Pale blue marks the 61-key range. The blue dot marks middle C (C4)."}</figcaption>
  </figure>;
}
