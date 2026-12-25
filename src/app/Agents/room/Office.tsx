import { memo } from "react";
import { AGENT_IDS, type AgentId } from "../../data/agents";
import { SEATS } from "./layout";

function Display({ id }: { id: AgentId }) {
  switch (id) {
    case "site":
      return <>
        <path stroke="#ceac80" d="M4 6h22M9 16h25M4 26h11" />
        <path className="code-input" stroke="#79b6d0" d="M9 11h33M14 21h14" />
        <path className="terminal-cursor" stroke="#c1e4ec" d="M18 24v5" />
      </>;
    case "general":
      return <g stroke="#90b5cd">
        {[5, 15, 25].map(y => <path key={y} d={`M5 ${y}h7v5H5z m12 1h26m-26 3h17`} />)}
        <path className="activity-line" stroke="#f2c281" d="M5 6l3.5 2L12 6" />
      </g>;
    case "x":
      return <g className="feed">
        {[5, 19, 33].map(y => <g key={y}>
          <circle cx="7" cy={y} r="3" fill="#b4b2ce" />
          <path stroke="#a5b5c8" d={`M14 ${y}h29m-29 4h21`} />
        </g>)}
      </g>;
    case "trading":
      return <>
        <path stroke="#9cb2c0" d="M5 7h18M5 16h29M5 25h24" />
        <path stroke="#7dddb5" d="M37 6l2 2 4-5M37 15l2 2 4-5" />
        <path className="activity-line" stroke="#edc67b" d="M34 25h10" />
      </>;
  }
}


function Workstation({ id }: { id: AgentId }) {
  const { x, y } = SEATS[id];
  const lead = id === "trading";
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform="matrix(1 .421 -1 .62 34 0)">
        <rect x="-40" y="-14" width="84" height="29" rx="4" fill={lead ? "#273943" : "#696869"} />
        <rect x="-27" y="-10" width="54" height="21" rx="2" fill="#211e25" />
        {[-7,-3,1,5].map(row => <path key={row} d={`M-24 ${row}h48`} stroke="#69666c" strokeWidth="3" strokeDasharray="4 1" />)}
        <rect x="-12" y="5" width="20" height="3" fill="#88868c" />
        <rect x="-20" y="-37" width="40" height="17" rx="3" fill="#2a2830" />
        <ellipse cx="53" cy="-22" rx="12" ry="10" fill="#232339" opacity=".26" />
      </g>
      <g transform={`translate(61 -18) scale(${lead ? 1.24 : 1}) skewY(22.8)`}>
        <rect x="-6" y="-28" width="12" height="29" rx="2" fill="#1e222a" />
        <rect x="-34" y="-62" width="68" height="47" rx="3" fill="url(#bezel)" stroke="#252531" />
        <svg x="-31" y="-59" width="62" height="40" viewBox="0 0 51 34">
          <g className="display" fill="none" strokeWidth="1.7">
            <rect width="51" height="34" fill="#202e40" />
            <Display id={id} />
          </g>
        </svg>
        <circle cx="29" cy="-17" r=".9" fill="#90eac4" />
      </g>
      <g transform="translate(109 8)">
        <path d="M-9-12L-7 0Q0 5 7 0L9-12" fill="url(#ceramic)" />
        <ellipse cy="-12" rx="9" ry="4" fill="#484639" />
        {[-65,-34,4,43,70].map((a,i) =>
          <ellipse key={a} cy="-21" rx="3.3" ry="9" fill={["#607447","#889957","#627c4c","#768954","#4e673c"][i]}
            transform={`rotate(${a} 0 -13)`} />)}
      </g>
    </g>
  );
}

function Office({ selected, dark }: { selected: string; dark: boolean }) {
  return (
    <svg className="room-overlay office" viewBox="0 0 1280 720" aria-hidden="true">
      <defs>
        <pattern id="stone" width="150" height="90" patternUnits="userSpaceOnUse">
          <path d="M0 45L75 0L150 45L75 90Z" fill="none" stroke="#232736" opacity=".13" />
          <path d="M0 46L75 1L150 46L75 91Z" fill="none" stroke="white" opacity=".09" />
        </pattern>
        <linearGradient id="floor" x2=".2" y2="1">
          <stop stopColor={dark ? "#3b3b4a" : "#c8c4c7"} />
          <stop offset="1" stopColor={dark ? "#474657" : "#b2afb3"} />
        </linearGradient>
        <linearGradient id="bench" x2="0" y2="1">
          <stop stopColor="#fff6e9" /><stop offset="1" stopColor="#d8c6b8" />
        </linearGradient>
        <linearGradient id="desk-apron" x2=".12" y2=".9">
          <stop stopColor="#211e26" /><stop offset=".6" stopColor="#423f44" /><stop offset="1" stopColor="#535259" />
        </linearGradient>
        <linearGradient id="wood-panel" x2=".6" y2="1">
          <stop stopColor="#382429" /><stop offset=".65" stopColor="#613e30" /><stop offset="1" stopColor="#7d5138" />
        </linearGradient>
        <linearGradient id="wood-edge">
          <stop stopColor="#56342d" /><stop offset="1" stopColor="#352632" />
        </linearGradient>
        <linearGradient id="walnut" x2=".3" y2="1">
          <stop stopColor="#ce9465" /><stop offset=".55" stopColor="#a96d46" /><stop offset="1" stopColor="#76412c" />
        </linearGradient>
        <linearGradient id="ceramic"><stop stopColor="#77777c" /><stop offset=".4" stopColor="#ddd8cd" /><stop offset="1" stopColor="#847f78" /></linearGradient>
        <linearGradient id="bezel" x2=".8" y2=".5"><stop stopColor="#595760" /><stop offset=".5" stopColor="#171a21" /></linearGradient>
        <radialGradient id="desk-pool"><stop stopColor="#ffe0a1" stopOpacity=".83" /><stop offset="1" stopColor="#ffb55c" stopOpacity="0" /></radialGradient>
        <path id="work-floor" d="M350 291L950 329L963 332V379L1138 468L1180 487L913 660H397L347 612Q435 579 409 511Q389 470 339 460V346Z" />
        <clipPath id="sill-repair"><path d="M410 260L478 264V302L410 298Z" /></clipPath>
        <clipPath id="sill-middle"><path d="M580 286L657 291V321H580Z" /></clipPath>
      </defs>
      {/* Continue the sill behind the old left monitor, preserving the lake mask. */}
      <g clipPath="url(#sill-repair)">
        <image href={`/studio/room-${dark ? "dark" : "light"}-1280.webp`} x="-72" y="-5" width="1280" height="720" />
      </g>
      <g clipPath="url(#sill-middle)">
        <image href={`/studio/room-${dark ? "dark" : "light"}-1280.webp`} x="-80" y="-5" width="1280" height="720" />
      </g>
      <use href="#work-floor" fill="url(#floor)" />
      <use href="#work-floor" fill="url(#stone)" />
      <g className="furniture">
        {/* The front edge of each worktop lines up with the keybed projection. */}
        <g transform="translate(409 349)">
          <path d="M-68 51L39 3L177 84L99 147L-66 81Z" fill="#152034" opacity=".24" />
          <path d="M-55-12L91 47V121L-55 60Z" fill="url(#wood-panel)" />
          <path d="M91 47L162 2V75L91 121Z" fill="url(#wood-edge)" />
          <path d="M53 29L91 45V118L53 102Z" fill="url(#wood-panel)" stroke="#46322d" />
          <path d="M98 62L155 26V72L98 108Z" fill="none" stroke="#c48e69" opacity=".37" />
          {[47,70,93].map(v=><path key={v} d={`M55 ${v}l34 14m-24-16l12 5`} stroke="#d2a371" strokeWidth="1.6" />)}
          <path d="M-59-14L91 49L170 0V10L91 60L-59-3Z" fill="#54382f" />
          <path d="M-59-14L15-62L170 0L91 49Z" fill="url(#walnut)" stroke="#80543f" />
          <path d="M-58-13L91 50L169 1" fill="none" stroke="#e1ab70" strokeWidth="2" />
          <g transform="translate(-8 -31)">
            <ellipse rx="14" ry="6" fill="#292931" />
            <path d="M0 0Q-15-71 15-70" stroke="#39323a" strokeWidth="5" fill="none" />
            <path d="M10-65Q9-80 21-77L36-61L8-52Z" fill="#363540" stroke="#20222a" />
            <ellipse cx="22" cy="-56" rx="14" ry="4" fill="#ffe8a7" transform="rotate(-15 22 -56)" />
          </g>
        </g>
        <g transform="translate(650 372)">
          <path d="M-68 57L20 4L440 180L369 248L-67 77Z" fill="#13192c" opacity=".24" />
          <path d="M-44-10L367 162V231L-44 58Z" fill="url(#desk-apron)" />
          <path d="M367 162L437 118V187L367 231Z" fill="#34343c" />
          {[-40,100,240,358].map(dx =>
            <path key={dx} transform={`translate(${dx} ${dx*.421})`} d="M0-1L10 3V68L0 64Z" fill="#383940" />)}
          <path d="M-58-15L362 162L440 114V123L362 172L-58-5Z" fill="#a5988e" />
          <path d="M362 162L440 114V123L362 172Z" fill="#877c78" />
          <path d="M-58-15L19-63L440 114L362 162Z" fill="url(#bench)" stroke="#ad9d91" />
          <path d="M-58-15L362 162L440 114" fill="none" stroke="#fff1de" strokeWidth="2" />
          <path d="M82 44l77-48M222 103l77-48" stroke="#b9afa8" strokeWidth="1.2" />
        </g>
        {AGENT_IDS.map(id => <Workstation key={id} id={id} />)}
      </g>
      <g className="task-light">
        <ellipse cx="438" cy="316" rx="90" ry="53" fill="url(#desk-pool)" />
        <ellipse cx="424" cy="265" rx="28" ry="21" fill="url(#desk-pool)" />
      </g>
      {(["hostinger", "tencent"] as const).map((id, index) => (
        <g key={id} transform={index ? "translate(1076 265)" : "translate(982 222)"}
          className="rack-lights" data-busy={selected === id || undefined}>
          {[0, 1, 2, 3, 4, 5].map(row => (
            <g key={row} transform={`translate(0 ${row * 23})`}>
              <circle cx="0" cy="0" r="1.8" fill="#8dd798" />
              <circle cx="34" cy="15" r="1.6" fill="#f8bc6c" />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

export default memo(Office);
