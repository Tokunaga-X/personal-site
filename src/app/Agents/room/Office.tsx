import { AGENT_IDS, type AgentId } from "../../data/agents";
import { KEY_Y, SEATS } from "./layout";
import type { Pose } from "./useRoutine";

// Top-left inner corners and screen slopes in the 1280px room artwork.
const monitors = {
  site: [418, 270, .41],
  general: [590, 302, .41],
  x: [766, 324, .41],
  trading: [909, 379, .41],
};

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

type Props = { positions: Record<AgentId, Pose>; selected: string };

export default function Office({ positions, selected }: Props) {
  return (
    <svg className="room-overlay office" viewBox="0 0 1280 720" aria-hidden="true">
      <defs>
        <radialGradient id="desk-pool">
          <stop stopColor="#ffdb97" stopOpacity=".48" />
          <stop offset="1" stopColor="#ffc680" stopOpacity="0" />
        </radialGradient>
        <g id="desk-mat">
          <rect x="-40" y="-13" width="76" height="27" rx="4" fill="#454956" />
          <rect x="-39" y="-12" width="74" height="25" rx="3" fill="#636571" />
        </g>
        <g id="empty-keyboard">
          <rect x="-23" y="-11" width="46" height="22" rx="3" fill="#241f26" />
          {[-8, -4, 0, 4].map(y => <path key={y} d={`M-21 ${y}h42`} stroke="#655d65" strokeWidth="3" strokeDasharray="3 1" />)}
        </g>
      </defs>
      {/* Fitted desk mats hide the old peripherals in both room backgrounds. */}
      <use href="#desk-mat" transform="matrix(1 .44 -.85 .65 440 347)" />
      <use href="#desk-mat" transform="matrix(1 .44 -.85 .65 613 381)" />
      <use href="#desk-mat" transform="matrix(1 .44 -.85 .65 782 407)" />
      <use href="#desk-mat" transform="matrix(1 .44 -.85 .65 927 464)" />
      {AGENT_IDS.map(id => {
        const pose = positions[id];
        if (!(pose.away || pose.action === "rise" || pose.action === "lower" || selected === id)) return null;
        const seat = SEATS[id];
        const x = seat.x + seat.w / 2 + 27;
        const y = seat.y + KEY_Y[id];
        return <use key={id} href="#empty-keyboard" transform={`matrix(.82 -.48 .87 .4 ${x} ${y})`} />;
      })}
      <g className="task-light" data-dim={positions.trading.away || undefined}>
        <ellipse cx="913" cy="438" rx="106" ry="52" fill="url(#desk-pool)" />
        <ellipse cx="877" cy="356" rx="28" ry="20" fill="url(#desk-pool)" />
      </g>
      {AGENT_IDS.map(id => {
        const [x, y, slope] = monitors[id];
        return (
          <g key={id} transform={`matrix(1 ${slope} 0 1 ${x} ${y})`}>
            <rect width="51" height="34" rx="1" fill="#101620" />
            <svg width="51" height="34" overflow="hidden">
              <g className="display" data-dim={positions[id].away || selected === id || undefined}
                fill="none" strokeWidth="1.7">
                <rect width="51" height="34" fill="#202e40" />
                <Display id={id} />
              </g>
            </svg>
          </g>
        );
      })}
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
