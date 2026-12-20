import type { AgentId, AgentState } from "../../data/agents";
import { DESKS, KEY_Y, SEATS } from "./layout";
import type { Pose } from "./useRoutine";

// Atlas coordinates for the head centre and the keyboard baseline.
const sprites = {
  site:    { x: 0, width: 397, color: "#c68e61", head: 183 },
  general: { x: 400, width: 370, color: "#98c7b4", head: 540 },
  x:       { x: 772, width: 378, color: "#35303b", head: 915 },
  trading: { x: 1150, width: 386, color: "#41343a", head: 1290 },
};

type Props = { id: AgentId; state: AgentState; pose: Pose; dark: boolean; wave: boolean };

export default function Cast({ id, state, pose, dark, wave }: Props) {
  const seat = SEATS[id];
  const chair = DESKS[id];
  const sprite = sprites[id];
  const standing = pose.away || pose.action === "rise" || pose.action === "lower" || wave;
  const scale = standing ? .305 : .307;
  const center = standing ? sprite.x + 188 : sprite.head;
  const baseline = standing ? 142 : KEY_Y[id];
  const top = baseline - (standing ? 478 : 388) * scale;
  const width = sprite.width;
  const height = standing && !pose.away ? 372 : 512;

  return (
    <svg className="room-overlay" viewBox={`0 0 ${seat.w} ${seat.h}`} aria-hidden="true">
      <g transform={`translate(${seat.w / 2} 0)`}>
        {pose.away && <ellipse cy="142" rx="33" ry="8" fill="var(--contact)" />}
        <g className={`crew ${pose.duration ? "walking" : state}`}>
          {!standing && (
            <rect x="-23" y={KEY_Y[id] - 13} width="39" height="38" rx="16"
              fill={sprite.color} stroke="#302733" strokeWidth="1.4" />
          )}
          <svg x={(sprite.x - center) * scale} y={top} width={width * scale} height={height * scale}
            viewBox={`${sprite.x} ${standing ? 0 : 512} ${width} ${height}`} overflow="hidden">
            <image href="/studio/room/cast.webp" width="1536" height="1024" />
          </svg>
        </g>
      </g>
      {!pose.away && chair && (
        <image className="chair" href={`/studio/room/desk-${id}-${dark ? "dark" : "light"}.webp`}
          x={chair.x-seat.x} y={chair.y-seat.y} width={chair.w} height={chair.h} />
      )}
      {(wave || state === "chatting") && (
        <g transform={`translate(${seat.w / 2} -14)`}>
          <g className={wave ? "greeting" : "chat-bubble"}>
            <path fill="#fffaf1" d="M-11-11H11a11 11 0 0 1 0 22H5L-3 17V11H-11a11 11 0 0 1 0-22" />
            {wave ? <path fill="#e07458" d="M0 7L-7 0A4 4 0 0 1 0-5A4 4 0 0 1 7 0Z" />
              : [-9, 0, 9].map(x => <circle key={x} cx={x} r="2.5" fill="#364151" />)}
          </g>
        </g>
      )}
    </svg>
  );
}
