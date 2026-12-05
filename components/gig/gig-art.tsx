/**
 * Designed placeholder thumbnail, drawn in SVG in the Worklane greens and cream.
 * Used when a gig has no image, when its image fails to load, and in the hero collage.
 * The motif is picked from words in the gig title, so it always relates to the service.
 */
export type GigArtKind = "logo" | "ai" | "web" | "mobile" | "design" | "default";

export function gigArtKind(title: string): GigArtKind {
  const t = title.toLowerCase();
  if (/logo|brand|identity/.test(t)) return "logo";
  if (/chatbot|\bai\b|openai|gpt|automat|workflow/.test(t)) return "ai";
  if (/mobile|ios|android|flutter|react native|\bapp\b/.test(t) && !/web app/.test(t)) return "mobile";
  if (/ui\/ux|ux|figma|design/.test(t)) return "design";
  if (/web|site|landing|react|next|bubble|full.?stack|mvp|api|backend|frontend/.test(t)) return "web";
  return "default";
}

const G = "#0F5C4D";
const GD = "#0A4539";
const G100 = "#D3E5DC";
const G50 = "#ECF3EF";
const CREAM = "#F5F2EA";
const ORANGE = "#C2410C";
const INK = "#15201C";

export function GigArt({ title, className }: { title: string; className?: string }) {
  const kind = gigArtKind(title);
  const bg = kind === "ai" ? GD : kind === "logo" ? CREAM : kind === "mobile" ? G100 : kind === "design" ? G50 : G;
  return (
    <svg
      viewBox="0 0 400 300"
      className={className ?? "absolute inset-0 h-full w-full"}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label=""
      aria-hidden="true"
    >
      <rect width="400" height="300" fill={bg} />
      {kind === "web" && (
        <g>
          <rect x="50" y="48" width="300" height="204" rx="14" fill={CREAM} />
          <rect x="50" y="48" width="300" height="30" rx="14" fill={G100} />
          <rect x="50" y="64" width="300" height="14" fill={G100} />
          <circle cx="70" cy="63" r="5" fill={ORANGE} />
          <circle cx="88" cy="63" r="5" fill={G} opacity=".5" />
          <circle cx="106" cy="63" r="5" fill={G} opacity=".25" />
          <rect x="72" y="98" width="130" height="14" rx="7" fill={INK} />
          <rect x="72" y="120" width="190" height="8" rx="4" fill={INK} opacity=".25" />
          <rect x="72" y="136" width="160" height="8" rx="4" fill={INK} opacity=".25" />
          <rect x="72" y="160" width="76" height="26" rx="13" fill={ORANGE} />
          <rect x="228" y="150" width="100" height="78" rx="10" fill={G} />
          <rect x="72" y="204" width="48" height="30" rx="8" fill={G100} />
          <rect x="128" y="204" width="48" height="30" rx="8" fill={G100} />
        </g>
      )}
      {kind === "logo" && (
        <g>
          <circle cx="200" cy="150" r="82" fill={G} />
          <path d="M200 90 L246 170 L154 170 Z" fill={CREAM} />
          <circle cx="200" cy="190" r="22" fill={ORANGE} />
          <rect x="130" y="250" width="140" height="10" rx="5" fill={INK} opacity=".7" />
          <circle cx="62" cy="62" r="18" fill={G100} />
          <rect x="316" y="46" width="34" height="34" rx="8" fill={G100} transform="rotate(14 333 63)" />
        </g>
      )}
      {kind === "ai" && (
        <g>
          <rect x="52" y="52" width="210" height="64" rx="18" fill={G} />
          <rect x="74" y="74" width="120" height="9" rx="4.5" fill={CREAM} />
          <rect x="74" y="92" width="80" height="9" rx="4.5" fill={CREAM} opacity=".6" />
          <rect x="138" y="140" width="210" height="64" rx="18" fill={CREAM} />
          <rect x="160" y="162" width="130" height="9" rx="4.5" fill={INK} />
          <rect x="160" y="180" width="90" height="9" rx="4.5" fill={INK} opacity=".4" />
          <circle cx="86" cy="248" r="6" fill={ORANGE} />
          <circle cx="106" cy="248" r="6" fill={CREAM} opacity=".7" />
          <circle cx="126" cy="248" r="6" fill={CREAM} opacity=".4" />
        </g>
      )}
      {kind === "mobile" && (
        <g>
          <rect x="140" y="28" width="120" height="244" rx="22" fill={INK} />
          <rect x="148" y="42" width="104" height="216" rx="14" fill={CREAM} />
          <rect x="160" y="58" width="80" height="44" rx="10" fill={G} />
          <rect x="160" y="114" width="36" height="36" rx="9" fill={G100} />
          <rect x="204" y="114" width="36" height="36" rx="9" fill={ORANGE} />
          <rect x="160" y="162" width="80" height="9" rx="4.5" fill={INK} opacity=".3" />
          <rect x="160" y="180" width="60" height="9" rx="4.5" fill={INK} opacity=".2" />
          <rect x="160" y="212" width="80" height="28" rx="14" fill={G} />
        </g>
      )}
      {kind === "design" && (
        <g>
          <rect x="52" y="52" width="296" height="196" rx="14" fill={CREAM} />
          <rect x="68" y="68" width="62" height="164" rx="8" fill={G100} />
          <rect x="144" y="68" width="190" height="96" rx="8" fill={G} />
          <circle cx="204" cy="116" r="24" fill={ORANGE} />
          <rect x="144" y="176" width="88" height="56" rx="8" fill={G100} />
          <rect x="244" y="176" width="90" height="56" rx="8" fill={G50} stroke={G100} />
        </g>
      )}
      {kind === "default" && (
        <g>
          <rect x="70" y="60" width="170" height="120" rx="14" fill={CREAM} />
          <rect x="160" y="120" width="170" height="120" rx="14" fill={G100} />
          <circle cx="285" cy="80" r="26" fill={ORANGE} />
        </g>
      )}
    </svg>
  );
}
