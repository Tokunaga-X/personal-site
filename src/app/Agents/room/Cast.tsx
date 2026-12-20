import type { AgentId, AgentState } from "../../data/agents";
import { DESKS, SEATS } from "./layout";
import type { Pose } from "./useRoutine";

const suits = {
  site: { day: ["#f5e6c9", "#c9a272", "#745845"], night: ["#c5b497", "#806647", "#393143"] },
  general: { day: ["#e1ecf1", "#86abc5", "#405a78"], night: ["#a7bed4", "#526e90", "#252d49"] },
  x: { day: ["#b8bacf", "#696b87", "#303449"], night: ["#878ba9", "#484962", "#1c2036"] },
  trading: { day: ["#e4f0df", "#8bb8a9", "#426960"], night: ["#a7c8bc", "#527f79", "#223744"] },
};

function Crown({ id }: { id: AgentId }) {
  switch (id) {
    case "site":
      return <g transform="translate(0 26) rotate(-9)">
        <path fill="#53734a" d="M0 0Q-17 0-19-14Q-3-14 0 0Z" />
        <path fill="#85a460" d="M-1 0Q2-17 19-16Q16-2-1 0Z" />
        <path d="M-1 2L12-11" stroke="#b5c486" strokeWidth="1.5" />
      </g>;
    case "general":
      return <g><path d="M-5 23L-11 8" stroke="#43566b" strokeWidth="3" />
        <circle cx="-11" cy="8" r="5" fill="#d59851" /><circle cx="-10" cy="6" r="2" fill="#ffe5ac" /></g>;
    case "x":
      return <g><path d="M-31 43L-28 11Q-27 7-9 25H11L26 10Q30 8 30 41Z" />
        <path fill="#454358" d="M-26 30L-25 16-15 26M17 25L26 16 26 31Z" /></g>;
    case "trading":
      return <g transform="translate(2 21) rotate(-10)">
        <path fill="#ede8d9" d="M-21 3C-24-4-13-6-10-10Q1-18 11-10C25-6 23 5 13 6Z" />
        <ellipse cy="-5" rx="9" ry="6.5" fill="#daa043" /><ellipse cx="2" cy="-8" rx="4" ry="1.5" fill="#f8cf7a" />
      </g>;
  }
}

type Props = { id: AgentId; state: AgentState; pose: Pose; dark: boolean; wave: boolean };

export default function Cast({ id, state, pose, dark, wave }: Props) {
  const seat = SEATS[id];
  const desk = DESKS[id];
  const [shine, base, shade] = suits[id][dark ? "night" : "day"];
  const paint = `url(#suit-${id})`;
  const standing = pose.away || pose.action === "rise";
  const glass = `url(#glass-${id})`;
  return (
    <svg className="room-overlay" data-standing={standing || undefined} viewBox={`0 0 ${seat.w} ${seat.h}`} aria-hidden="true">
      <defs>
        <radialGradient id={`suit-${id}`} cx=".68" cy=".16" r=".87">
          <stop stopColor={shine} />
          <stop offset=".5" stopColor={base} />
          <stop offset="1" stopColor={shade} />
        </radialGradient>
        <linearGradient id={`glass-${id}`} x2=".32" y2="1">
          <stop stopColor={dark ? "#354458" : "#536270"} />
          <stop offset=".52" stopColor="#1c2939" />
          <stop offset="1" stopColor="#101926" />
        </linearGradient>
      </defs>
      <g transform={`translate(${seat.w / 2} 0)`}>
        <ellipse className="foot-shadow" cy="142" rx="33" ry="8" fill="var(--contact)" />
        <g className={`crew ${pose.duration ? "walking" : state}`} fill={paint}>
          <g className="legs">
          {[-1, 1].map(s => (
            <g key={s} className="boot">
              <rect x={s * 13 - 7} y="111" width="14" height="23" rx="6" fill={shade} />
              <rect x={s * 13 - 10} y="124" width="23" height="18" rx="8" />
            </g>
          ))}
          </g>
          <g className="torso">
          <rect x="-26" y="72" width="52" height="49" rx="20" />
          <path fill={shade} opacity=".62" d="M-24 85Q-1 102 25 83L22 74H-19Z" />
          <path d="M-20 101Q0 112 22 100" fill="none" stroke={shade} strokeWidth="1.5" />
          <circle cx="14" cy="98" r="3" fill={shine} />
          {id === "general" && <path d="M-22 90Q0 105 23 90L21 97Q0 111-22 97Z" fill="#365376" />}
          {id === "x" && <path d="M-19 112Q-44 118-39 96Q-37 89-33 91" fill="none" stroke={base} strokeWidth="7" strokeLinecap="round" />}
          {id === "trading" && <path fill="#f3e7cd" d="M-11 87L3 94 16 85 13 102 3 96-9 102Z" />}
          <g className="helmet">
            <g transform={pose.left ? "scale(-1 1)" : undefined}>
            <g className="shell">
            <Crown id={id} />
            <path d="M-35 50Q-35 20 0 20Q34 20 35 46V58Q35 81 4 84Q-35 86-35 55Z" />
            <path d="M-23 31Q-4 13 21 27" stroke={shine} strokeWidth="2" opacity=".5" fill="none" />
            {id === "general" && <>
              <path className="headband" stroke="#304663" strokeWidth="5" fill="none" />
              <rect className="far-cup" x="30" y="43" width="9" height="23" rx="4.5" fill="#344966" />
            </>}
            <g className="face">
              <rect x="-23" y="-18" width="47" height="37" rx="16" fill={glass} stroke={shade} strokeWidth="1.5" />
              <path d="M-17-9Q-11-15 5-14" stroke="#adbcc8" strokeWidth="2" opacity=".35" fill="none" />
              <g className="visor" fill="#b4e8e5">
                <rect x="-8" y="-5" width="5" height="11" rx="2.5" />
                <rect x="10" y="-5" width="5" height="11" rx="2.5" />
              </g>
              <path className="smile" d="M0 9q3 3 6 0" stroke="#a5d6d8" strokeWidth="1.5" fill="none" />
            </g>
            <g className="ear">
              <ellipse cx="-17" cy="56" rx="8" ry="12" fill={shade} />
              <ellipse cx="-19" cy="55" rx="7" ry="11" />
              {id === "general" && <g>
                <rect x="-29" y="42" width="19" height="26" rx="8" fill="#344966" />
                <rect x="-25" y="46" width="10" height="17" rx="5" fill={base} />
                <path d="M-17 62Q-15 74 0 73" stroke="#344966" strokeWidth="3" fill="none" />
              </g>}
            </g>
            </g>
            </g>
          </g>
          </g>
          <g className="far-arm">
            <g className={wave ? "wave" : undefined}>
              <rect className="forearm" x="0" y="-6" height="12" rx="6" fill={shade} />
              <g className="palm">
                <ellipse className="hand" rx="8.5" ry="9" />
              </g>
            </g>
          </g>
          <g className="near-arm">
            <g className="wrist">
              <rect className="sleeve" x="0" y="-5.5" width="27" height="11" rx="5.5" fill={shade} />
              <ellipse className="hand" rx="8.5" ry="8" />
            </g>
            <circle r="8" />
          </g>
        </g>
      </g>
      {!pose.away && desk && (
        <image className="chair" href={`/studio/room/desk-${id}-${dark ? "dark" : "light"}.webp`}
          x={desk.x-seat.x} y={desk.y-seat.y} width={desk.w} height={desk.h} />
      )}
      {state === "chatting" && !wave && (
        <g className="chat-bubble" transform={`translate(${seat.w / 2} -12)`}>
          <path fill={dark ? "#c4cede" : "#faf8f2"} d="M-11-11H11a11 11 0 0 1 0 22H5L-3 17V11H-11a11 11 0 0 1 0-22" />
          {[-9, 0, 9].map(x => <circle key={x} cx={x} r="3" fill={shade} />)}
        </g>
      )}
    </svg>
  );
}
