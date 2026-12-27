import type { AgentId } from "../../data/agents";
import { seatedYaw, type Pose } from "./windowBreak";

export function Legs({ id, pose }: { id: AgentId; pose?: Pose }) {
  const human = id === "trading";
  const rise = pose?.rise ?? 0;
  const yaw = pose?.yaw ?? seatedYaw;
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
  const side = (near ? -1 : 1)*(s < 0 ? -1 : 1);
  const x = -4 + side*21*c;
  const swing = -side*pose.swing*15;
  const handX = x + (swing+2)*s + side*3*c;
  const handY = 30 - swing**2/55 + c*swing*.42 - side*s*4;
  const d = `M${x} 1Q${x+s*(swing*.38-6)} 18 ${handX} ${handY}`;
  return <g>
    <path d={d} fill="none" stroke="#362832" strokeWidth="16" strokeLinecap="round" />
    <path d={d} fill="none" stroke={`url(#fabric-${id})`} strokeWidth="14" strokeLinecap="round" />
    <circle cx={handX} cy={handY+3} r="7" fill={human ? "#eeb583" : `url(#fabric-${id})`} stroke="#453640" />
  </g>;
}
