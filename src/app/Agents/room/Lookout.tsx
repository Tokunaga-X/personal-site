import type { AgentId } from "../../data/agents";
import type { Pose } from "./windowBreak";

// The seated atlas has only one viewing angle. Draw the reverse of each
// helmet and project the face and ears around it as the character turns.
export function TurningHead({ id, look }: { id: AgentId; look: number }) {
  const human = id === "trading", cube = id === "site", mint = id === "general";
  const side = Math.sin(look), front = Math.cos(look);
  const visible = Math.min(1, Math.max(0,(front+.48)*2.1));
  const cx = side*25;
  const tone = human ? ["#665044","#34252a","#19151e"] : cube ? ["#fff1cd","#fac37d","#b67740"] :
    mint ? ["#fffcf2","#eddfcc","#b49b81"] : ["#706871","#332f3b","#13131c"];
  return (
    <g transform="translate(-5 -46)" strokeLinejoin="round">
      <defs>
        <radialGradient id={`shell-${id}`} cx=".32" cy=".19" r=".88">
          <stop stopColor={tone[0]} /><stop offset=".65" stopColor={tone[1]} /><stop offset="1" stopColor={tone[2]} />
        </radialGradient>
        <clipPath id={`head-${id}`}>
          <rect x="-34" y="-32" width="68" height="65" rx={cube ? 13 : 32} />
        </clipPath>
      </defs>
      {mint && <path d="M-8-29Q-5-46 6-41Q14-36-1-30" fill="#fff4db" stroke="#58423a" strokeWidth="1.6" />}
      <rect x="-34" y="-32" width="68" height="65" rx={cube ? 13 : 32}
        stroke={tone[2]} strokeWidth="1.5" fill={`url(#shell-${id})`} />
      <g clipPath={`url(#head-${id})`}>
        {cube && <path d="M-34-20Q0-29 34-20M-34 25Q0 32 34 25" fill="none" stroke="#a86a31" opacity=".58" />}
        {human && <g stroke="#291e23" fill="none" strokeWidth="1.7">
          <path d="M-32 16Q-27 22-20 27L-21 18Q-12 29 2 29L-4 23Q9 31 25 20L23 26L35 16" />
          <path d="M-26 1Q-17-17-6-16M-8 1Q3-9 11-9M9 14Q24 4 24-13" opacity=".5" />
        </g>}
        <g transform={`translate(${cx} 4) scale(${Math.max(.01,.59+.41*front)} 1)`} opacity={visible}>
          {human ? <>
            <ellipse cy="5" rx="29" ry="25" fill="#f4b47f" />
            <path d="M-30 1Q-23-18 5-17Q25-12 30 4L22-3L24 5L7-10L12 1L-5-6L-20 4L-15-4Z" fill="#342429" />
            {[-12,12].map(x => <g key={x} transform={`translate(${x} 9)`}>
              <ellipse rx="4.4" ry="5.6" fill="#302022" />
              <circle cx="-1" cy="-2" r="1.6" fill="white" />
              <path d="M-6-9Q-2-12 4-10" stroke="#674135" strokeWidth="2" fill="none" />
            </g>)}
            <path d="M-4 20Q0 23 5 20" stroke="#965342" strokeWidth="1.3" fill="none" />
          </> : <>
            <rect x="-26" y="-22" width="52" height="43" rx={cube ? 9 : 21} fill={mint ? "#113b37" : "#1f1a21"} stroke={tone[0]} strokeWidth="2" />
            {cube ? <path d="M-15-7h6v10h-6zM9-7h6v10H9zM-6 6h3v3h6V6h3v4H-6z" fill="#fff6dd" /> :
              mint ? <path d="M-18 0q5-11 10 0M8 0q5-11 10 0M-5 6q5 10 10 0Z" stroke="#a6ffda" strokeWidth="3" fill="#a6ffda" strokeLinecap="round" /> :
              <path d="M-19-7L-6-1Q-16 8-19-7M19-7L6-1Q16 8 19-7M-6 9Q2 16 10 5Q2 9-6 9" fill="#fff6e2"/>}
          </>}
        </g>
      </g>
      {human && <path d="M-33 2Q-39-11-31-20L-36-18Q-33-28-20-30L-23-34Q-16-38-6-35Q5-43 15-36L10-34Q30-35 33-18L29-20Q39-10 33 3Q25-12 15-14L19-7Q6-13 1-20L-11-10L-8-17Q-27-10-33 2Z"
        fill={`url(#shell-${id})`} stroke="#332126" strokeWidth="1.4" />}
      <path d={human ? "M-18-25Q-8-33 2-31M11-29Q21-27 24-21" : "M-24-17Q-19-26-9-26"}
        stroke={human ? "#936a50" : "#fff"} strokeLinecap="round" strokeWidth="2" fill="none" opacity=".52" />
      {[-1,1].map(k => {
        const near = Math.max(0, Math.min(1, .85-side*k));
        return <g key={k} opacity={near}
          transform={`translate(${k*(32-12*Math.abs(side))} 6) scale(${.5+.5*near} 1)`}>
          {cube ? <g>
            <rect x="-6" y="-10" width="12" height="20" rx="4" fill="#754932" />
            <path d="M-4-4h8M-4 0h8M-4 4h8" stroke="#312125" strokeWidth="2" />
          </g> :
            <ellipse rx={human ? 5 : 8} ry={human ? 7 : 13} fill={human ? "#eca574" : mint ? "#50d6a2" : "#49414c"}
              stroke={human ? "#a7664b" : mint ? "#248a6d" : "#e4d4c3"} strokeWidth="2"/>}
        </g>;
      })}
    </g>
  );
}

export function Legs({ id, pose }: { id: AgentId; pose?: Pose }) {
  const human = id === "trading";
  const rise = pose?.rise ?? 0;
  const yaw = pose?.yaw ?? 1.12;
  const s = Math.sin(yaw), c = Math.cos(yaw);
  return <g>
    {[-1,1].map((side,i) => {
      const hip = side*10*c-4, foot = pose?.feet[i];
      const x = (14+side*6)*(1-rise)+(foot?.x ?? 0)*rise;
      const y = (56-side*5)*(1-rise)+(foot?.y ?? 0)*rise;
      const knee = Math.sqrt(Math.max(0, 30**2-((x-hip)**2+(y-26)**2)/4));
      const d = `M${hip} 23L${(x+hip)/2 + s*knee*.72} ${(y+23)/2+c*knee*.42}L${x} ${y-5}`;
      return <g key={side}>
        <path d={d} stroke={human ? "#35445a" : "#35313c"} strokeWidth={human ? 18 : 15} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke="#bbbaca" strokeWidth="6" fill="none" strokeOpacity=".22" />
        <g transform={`translate(${x+s*2} ${y})`}>
          <path d="M-11 1Q-11-11-5-12H5Q11-11 11 1V4Q0 7-11 4Z" stroke="#433642" fill={human ? "#eee1d5" : `url(#fabric-${id})`} />
          <path d="M-10 3Q0 5 10 3" stroke="#423b45" fill="none" strokeWidth="2" />
        </g>
      </g>;
    })}
  </g>;
}

export function WalkingArm({ id, pose, near }: { id: AgentId; pose: Pose; near: boolean }) {
  const human = id === "trading";
  const c = Math.cos(pose.yaw), s = Math.sin(pose.yaw);
  const sign = near ? -1 : 1;
  const x = -4 + sign*21*Math.abs(c);
  const swing = sign*pose.swing*16;
  const handX = x + swing*Math.abs(s) + sign*3;
  const handY = 30 - Math.abs(swing)*.2 + c*swing*.42;
  const d = `M${x} 1Q${x-s*6} 18 ${handX} ${handY}`;
  return <g>
    <path d={d} fill="none" stroke="#362832" strokeWidth="16" strokeLinecap="round" />
    <path d={d} fill="none" stroke={`url(#fabric-${id})`} strokeWidth="14" strokeLinecap="round" />
    <circle cx={handX} cy={handY+3} r="7" fill={human ? "#eeb583" : `url(#fabric-${id})`} stroke="#453640" />
  </g>;
}
