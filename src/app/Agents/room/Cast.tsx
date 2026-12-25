import type { AgentId, AgentState } from "../../data/agents";
import { memo } from "react";
import { SEATS } from "./layout";
import { Legs, TurningHead, WalkingArm } from "./Lookout";
import type { Pose } from "./windowBreak";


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

function Character({ id, pose }: { id: AgentId; pose?: Pose }) {
  const release = pose?.hands ?? 0;
  // Fold the typing arms all the way down before handing off to the stride.
  const free = Math.max(0, (release - .84) / .16);
  const turn = pose?.rise ?? 0;
  const look = pose?.look ?? 1.12;
  const facing = Math.cos(look);
  const mirror = Math.sin(look) < 0 ? -1 : 1;
  const back = turn * Math.min(1, Math.max(0, (.17-facing)*3.7));
  const frontal = turn * Math.min(1, Math.max(0, (facing-.65)*4));
  const s = sprites[id];
  const human = id === "trading";
  return (
    <g>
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
        {human && <clipPath id="portrait-chin">
          <path d="M1180 0H1450V195L1395 197Q1325 258 1257 198L1180 193Z" />
        </clipPath>}
      </defs>
      <Legs id={id} pose={pose} />
      <ellipse opacity={.35*(1-release)} cx="34" cy="1" rx="21" ry="4" transform="rotate(22 34 1)" fill="#151428" />
      {release < 1 && <g opacity={1-free} transform={`translate(${3*release} ${4*release}) rotate(${94*release})`}><Arm id={id} near={false} /></g>}
      {pose && free > 0 && <g opacity={free}><WalkingArm id={id} pose={pose} near={false} /></g>}
      <rect x="-26" y="-22" width="44" height={53+turn*8} rx="19" fill={`url(#fabric-${id})`} stroke={s.shade} />
      {turn > 0 && <path d="M-22 29Q-5 37 14 29" fill="none" stroke={s.shade} strokeWidth="2" opacity={.7*turn} />}
      <path d="M-23-16Q-15-2 15-10L17-18Z" fill={s.shade} opacity=".6" />
      {id === "general" && <path d="M-25-20Q-11-9 17-18L16-12Q-5-1-22-12L-30 0L-35-4Z" fill="#1cb992" />}
      {human && <path d="M-24-9Q-34-27-9-21L11-12L-2-5Z" fill="#312f3a" />}
      {turn > 0 && pose && Math.cos(pose.yaw) < 0 &&
        <path d="M-20-11Q-5 1 12-11L11 1Q-5 14-20 1Z" opacity={turn*-Math.cos(pose.yaw)}
          fill={human ? "#312e39" : s.shade} stroke={s.light} strokeWidth=".6" />}
      <g transform={`rotate(${pose?.tilt ?? 0} -5 -13)`}>
        {(back > 0 || (!human && frontal > 0)) && <TurningHead id={id} look={look} />}
        <g className="neck" opacity={human ? 1-back : 1-back-frontal}>
          <g className="attentive">
            <g transform={`translate(-5 -13) scale(${.266*mirror} .29) translate(${-s.head} ${-s.chin})`}
              clipPath={`url(#chin-${id})`}>
              <image href="/studio/room/cast.webp" width="1536" height="1024" />
            </g>
            {human && frontal > 0 && <g transform="translate(-5 -13) scale(.27 .31) translate(-1320 -225)"
              clipPath="url(#portrait-chin)" opacity={frontal}>
              <image href="/studio/room/cast.webp" width="1536" height="1024" />
            </g>}
          </g>
        </g>
      </g>
      {release < 1 && <g opacity={1-free} transform={`translate(${-10*release} 0) rotate(${91*release}) scale(${1-.13*release})`}><Arm id={id} near /></g>}
      {pose && free > 0 && <g opacity={free}><WalkingArm id={id} pose={pose} near /></g>}
    </g>
  );
}

function Chair({ lead }: { lead: boolean }) {
  return (
    <g>
      <ellipse cx="-3" cy="87" rx="39" ry="17" fill="#0d1427" opacity=".29" />
      <path d="M-7 35V76M-7 76L-28 90M-7 76L7 96M-7 76L24 78M-7 76L-34 72M-7 76L7 65"
        stroke="#151928" strokeWidth="6" strokeLinecap="round" />
      {[[-28,90],[7,96],[24,78],[-34,72],[7,65]].map(([x,y]) =>
        <circle key={y} cx={x} cy={y} r="4.7" fill="#101422" />)}
      <path d="M-37 32L-5 15L28 30V42L-2 58L-37 43Z" fill="#12192a" stroke="#11162a" />
      <path d="M-35 31L-5 15Q25 22 28 30L-2 48Z" fill={lead ? "#614134" : "#253651"} />
    </g>
  );
}

function Backrest({ lead }: { lead: boolean }) {
  return <g>
    <path d="M-31 28L-38-7Q-39-22-26-16L-6-7Q3-3 4 9L8 43Q6 51-4 48L-27 38Z"
      fill={lead ? "#654438" : "#22344e"} stroke="#10192b" strokeWidth="2" />
    <path d="M-32 28L-38-6Q-38-19-28-14L-11-7Q-3-2-2 10L2 47L-26 37Z"
      fill={lead ? "#412d2a" : "#131e35"} />
    <path d="M-35-7Q-35-13-29-10L-13-4Q-7 0-6 11" fill="none" stroke={lead ? "#aa8260" : "#2e4159"} />
    <path d="M4 43V32L25 20" stroke="#101826" strokeWidth="5" strokeLinejoin="round" fill="none" />
  </g>;
}

type Props = { id: AgentId; state: AgentState; wave: boolean; pose?: Pose };

function Cast({ id, state, pose, wave }: Props) {
  const seat = SEATS[id];
  const roll = pose?.chair ?? 0;
  const scale = pose?.scale ?? 1;
  const lead = id === "trading";
  const cx = seat.x - (pose?.x ?? seat.x) - (lead ? 40 : 46)*roll;
  const cy = seat.y - (pose?.y ?? seat.y) + 21*roll;
  const chair = `scale(${1/scale}) translate(${cx} ${cy})`;
  const clear = (pose?.rise ?? 0) === 1;
  return (
    <svg className="room-overlay" viewBox="-48 -92 96 182" aria-hidden="true">
      <g className="seat-base" transform={chair}>
        <Chair lead={lead} />
        {clear && <Backrest lead={lead} />}
      </g>
      {pose && <ellipse cx="0" cy="89" rx="27" ry="9" fill="#161827" opacity={.28*pose.rise} />}
      <g className={`crew ${state}`}>
        <Character id={id} pose={pose} />
      </g>
      {!clear && <g className="seat-base" transform={chair}>
        <Backrest lead={lead} />
      </g>}
      {wave && (
        <g transform="translate(46 -81)">
          <g className="greeting">
            <path fill="#fffaf1" d="M-11-11H11a11 11 0 0 1 0 22H5L-3 17V11H-11a11 11 0 0 1 0-22" />
            <path fill="#e07458" d="M0 7L-7 0A4 4 0 0 1 0-5A4 4 0 0 1 7 0Z" />
          </g>
        </g>
      )}
    </svg>
  );
}


export default memo(Cast);
