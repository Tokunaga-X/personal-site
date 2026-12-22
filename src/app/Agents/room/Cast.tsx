import type { AgentId, AgentState } from "../../data/agents";
import { DESKS, KEY_Y, SEATS } from "./layout";


// The lower atlas row provides the heads only. Arms pivot in desk coordinates.
const sprites = {
  site: { head: 183, chin: 807, base: "#ebad61", light: "#fff1cf", shade: "#725948",
    edge: "M40 766L175 808Q194 811 212 805L316 762" },
  general: { head: 540, chin: 794, base: "#c2f3e7", light: "#fffaf1", shade: "#708986",
    edge: "M410 753Q548 838 668 746" },
  x: { head: 915, chin: 803, base: "#656a89", light: "#c7d6f6", shade: "#171926",
    edge: "M785 742Q916 860 1043 741" },
  trading: { head: 1290, chin: 790, base: "#444352", light: "#706975", shade: "#242334",
    edge: "M1151 745L1225 750Q1300 821 1408 765" },
};

// The far arm passes behind the torso. Keep each palm tied to its own cuff,
// and rotate the digits at the knuckles independently of the elbow.
function Hand({ id, near }: { id: AgentId; near: boolean }) {
  const human = id === "trading";
  const line = human ? "#985136" : sprites[id].shade;
  const spacing = human ? 2.65 : 3.3;
  const digits = human ? [5.2, 6.5, 6, 4.5] : [5.6, 6.6, 5.2];
  return (
    <g fill={`url(#palm-${id})`} stroke={line} strokeWidth=".68" strokeLinejoin="round">
      {near && <path d="M1 0Q5-2 9 2Q11 6 7 5L2 3Z" />}
      <path d="M-3-3Q1-7 7-5L10-2L5 3Q1 5-3 3Z" />
      <g className="fingers">
        {digits.map((length, i) => {
          const x = 7 - i * spacing;
          const y = -4.5 + i * .78;
          return (
            <path key={i} transform={`translate(${x} ${y})`}
              d={`M-1.5 0 Q2-1 4.6 ${length - 2} C6 ${length + 1} 3 ${length + 2} 1.7 ${length} Q.5 3 -1 3`} />
          );
        })}
      </g>
      {!near && <path d="M-2 2Q0 6 5 5Q8 4 5 2L2 1" />}
      <path d="M-1-3Q1-4.6 4-4.3" fill="none" stroke={human ? "#ffe1bf" : sprites[id].light}
        opacity=".74" strokeLinecap="round" strokeWidth="1.2" />
    </g>
  );
}

function Arm({ id, near }: { id: AgentId; near: boolean }) {
  const suit = sprites[id];
  const band = id === "general" ? "#15997b" : id === "x" ? "#a5aac1" : suit.shade;
  return (
    <g transform={near ? "translate(7 13)" : "translate(11 -4)"}
      fill={`url(#fabric-${id})`} stroke={suit.shade} strokeWidth=".85" strokeLinejoin="round">
      <path d={near
        ? "M-19-7C-21-17-8-21-4-13L5-3Q10 8-3 7Q-17 3-19-7Z"
        : "M-11-13Q4-17 7-4Q7 5-3 5L-12-1Z"} />
      <g className={near ? "elbow" : undefined}>
        <g className={near ? "typing near" : "typing far"}>
          <path d={near
            ? "M-6 2Q-7-5 0-6C10-6 18-11 27-12L31-2Q17 5 3 7Q-5 8-6 2Z"
            : "M-6 0Q-6-8 3-8L14-7L14 3Q-5 9-6 0Z"} />
          <path d={near ? "M-2-3Q5-3 14-6" : "M3-6L10-5"} stroke={suit.light}
            fill="none" strokeWidth="1.4" strokeLinecap="round" opacity=".6" />
          <g transform={near ? "translate(31 -7) rotate(-8)" : "translate(15 -3) rotate(5)"}>
            <path d="M-6-5Q-4-7-1-5L0 5Q-4 7-6 5Q-8 0-6-5Z" fill={band} />
            <path d="M-4-4Q-5 0-4 4" stroke={suit.light} opacity=".6" fill="none" />
            <Hand id={id} near={near} />
          </g>
        </g>
      </g>
    </g>
  );
}

function Character({ id }: { id: AgentId }) {
  const s = sprites[id];
  const human = id === "trading";
  return (
    <g transform={`translate(0 ${KEY_Y[id]})`}>
      <defs>
        <linearGradient id={`fabric-${id}`} x2=".28" y2="1">
          <stop stopColor={s.light} />
          <stop offset=".48" stopColor={s.base} />
          <stop offset="1" stopColor={s.shade} />
        </linearGradient>
        <linearGradient id={`palm-${id}`} x2=".1" y2="1">
          <stop stopColor={human ? "#ffdab2" : s.light} />
          <stop offset=".52" stopColor={human ? "#fab283" : id === "x" ? "#8589a1" : s.base} />
          <stop offset="1" stopColor={human ? "#d8875c" : s.shade} />
        </linearGradient>
        <clipPath id={`chin-${id}`}>
          <path d={`${s.edge} V525 H${s.head - 140} Z`} />
        </clipPath>
      </defs>
      <ellipse cx="34" cy="1" rx="21" ry="4" transform="rotate(22 34 1)" fill="#151428" opacity=".35" />
      <Arm id={id} near={false} />
      <rect x="-26" y="-22" width="44" height="53" rx="20" fill={`url(#fabric-${id})`} stroke={s.shade} />
      <path d="M-23-16Q-15-2 15-10L17-18Z" fill={s.shade} opacity=".6" />
      {id === "general" && <path d="M-25-20Q-11-9 17-18L16-12Q-5-1-22-12L-30 0L-35-4Z" fill="#1cb992" />}
      {human && <path d="M-24-9Q-34-27-9-21L11-12L-2-5Z" fill="#312f3a" />}
      <g className="neck">
        <g className="attentive">
          <g transform={`translate(-5 -13) scale(.266 .29) translate(${-s.head} ${-s.chin})`} clipPath={`url(#chin-${id})`}>
            <image href="/studio/room/cast.webp" width="1536" height="1024" />
          </g>
        </g>
      </g>
      <Arm id={id} near />
    </g>
  );
}

type Props = { id: AgentId; state: AgentState; dark: boolean; wave: boolean };

export default function Cast({ id, state, dark, wave }: Props) {
  const seat = SEATS[id];
  const chair = DESKS[id];
  return (
    <svg className="room-overlay" viewBox={`0 0 ${seat.w} ${seat.h}`} aria-hidden="true">
      <g transform={`translate(${seat.w / 2} 0)`} className={`crew ${state}`}>
        <Character id={id} />
      </g>
      {chair && (
        <image className="chair" href={`/studio/room/desk-${id}-${dark ? "dark" : "light"}.webp`}
          x={chair.x-seat.x} y={chair.y-seat.y} width={chair.w} height={chair.h} />
      )}
      {wave && (
        <g transform={`translate(${seat.w / 2 + 46} 11)`}>
          <g className="greeting">
            <path fill="#fffaf1" d="M-11-11H11a11 11 0 0 1 0 22H5L-3 17V11H-11a11 11 0 0 1 0-22" />
            <path fill="#e07458" d="M0 7L-7 0A4 4 0 0 1 0-5A4 4 0 0 1 7 0Z" />
          </g>
        </g>
      )}
    </svg>
  );
}
