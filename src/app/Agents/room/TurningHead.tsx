import type { AgentId } from "../../data/agents";

const { sin, cos, PI, max, min, sqrt } = Math;
const sides = [-1, 1];
const wrap = (angle: number) => Math.atan2(sin(angle), cos(angle));
const horizon = (angle: number) => min(PI/2, max(-PI/2, angle));

// Trace the visible part of a rounded patch on an ellipsoid. At profile,
// the far boundary follows the silhouette while the near edge keeps moving.
function surface(yaw: number, rx: number, ry: number, halfArc: number, halfHeight: number) {
  const left = [], right = [];
  for (let i = 0; i <= 28; i++) {
    const a = PI*(i/28-.5);
    const y = halfHeight*sin(a);
    const radius = rx*sqrt(1-(y/ry)**2);
    const span = halfArc*cos(a)**.55;
    const edge = (side: number) => {
      const angle = horizon(yaw+side*span);
      return `${radius*sin(angle)} ${y+3*cos(angle)*cos(a)**2}`;
    };
    left.push(edge(-1));
    right.push(edge(1));
  }
  return "M" + left.concat(right.reverse()).join("L") + "Z";
}

// Features lie in the local tangent plane and narrow as they turn away.
function tangent(angle: number, radius: number, y: number) {
  return `matrix(${max(0,cos(angle))} ${-sin(angle)*.12} 0 1 ${radius*sin(angle)} ${y+3*cos(angle)})`;
}

// A protruding ear passes behind the rim instead of crossing back over the face.
function earX(angle: number, radius: number) {
  return radius * (cos(angle) < 0 ? Math.sign(sin(angle)) : sin(angle));
}

function Hair({ side, front }: { side: number; front: number }) {
  // The original portrait supplies the crown and the individual ends of the
  // fringe. The fringe travels farther around the forehead than the crown.
  const sweep = 4*(side-.51);
  const fringe = 79*(side-.51);
  const fringeLift = 8*(1-front) + 54*max(0,-front);
  return <>
    <defs>
      <image id="hair-art" href="/studio/room/cast.webp" x="-1290" y="-680" width="1536" height="1024" />
      <clipPath id="crown">
        <path d="M-135-136H126V16L96 16Q94-12 80-26L62-36Q34-40-17-15Q-51 11-82 18L-105 37L-135 17Z" />
      </clipPath>
      <clipPath id="bangs">
        <path d="M-108-54Q-38-116 71-75Q126-45 89 7L85-5L81-14L75-7L59-35Q58-10 47-1L50-17Q46-5 38 0L43-16Q35-4 25 2Q32-8 28-36Q23-7-1 7L3-17Q-15 0-18 21L-25 5L-29 17L-32 13Q-41 29-36 59L-45 47Q-72 28-100 20Z" />
      </clipPath>
      <clipPath id="temples">
        <path d={`M-107 46Q${-85+side*45} -31 ${side*71} -34Q${79+side*45} -27 105 46V-57H-107Z`} />
      </clipPath>
      <clipPath id="side-lock">
        <path d="M-108-54Q-43-79 2-49Q5-12-18 18L-25 5L-29 17L-32 13Q-41 29-36 59L-45 47Q-72 28-100 20Z" />
      </clipPath>
      <clipPath id="hairline">
        <ellipse cy="-8" rx="107" ry="103" />
      </clipPath>
    </defs>
    <g clipPath="url(#hairline)">
      <use href="#nape" clipPath="url(#temples)" />
      <g transform={`translate(${39+72*side} ${-fringeLift}) scale(-1 1)`} clipPath="url(#side-lock)">
        <use href="#hair-art" />
      </g>
      <g transform={`translate(${fringe} ${-fringeLift})`} clipPath="url(#bangs)">
        <use href="#hair-art" />
      </g>
    </g>
    <g transform={`translate(${sweep} 0)`} clipPath="url(#crown)">
      <use href="#hair-art" />
    </g>
  </>;
}

function Eye({ k, angle, side }: { k: number; angle: number; side: number }) {
  if (cos(angle) <= 0) return null;
  const x = 91*sin(angle), y = 31+11*cos(angle);
  return <g transform={`matrix(${cos(angle)} ${-.16*sin(angle)} 0 1 ${x} ${y})`}>
    <ellipse cx={k*6} cy="25" rx="24" ry="13" fill="url(#blush)" />
    <path d="M-7 25l2 3m3-5 2 3m3-5 2 3" stroke="#c4684c" strokeWidth="1" opacity=".45" />
    <g transform={`scale(${-k} 1)`}>
      <path d="M-25-17Q-19-34 3-34Q19-34 25-25Q6-30-25-17Z" fill="#372322" />
      <path d="M-19-8Q-2-20 15-10" stroke="#b56a45" strokeWidth="1.4" opacity=".5" fill="none" />
      <path d="M-20-1Q0-15 20-3Q21 19-1 15Q-16 12-20-1" fill="url(#sclera)" />
    </g>
    <g transform={`translate(${side*9} 2)`}>
      <ellipse rx="8.5" ry="12.5" fill="url(#iris)" stroke="#321914" strokeWidth="1.6" />
      <ellipse cy="-3" rx="6.2" ry="8" fill="#1c0f11" />
      <circle cx="2.9" cy="-5" r="2.1" fill="white" />
    </g>
    <path transform={`scale(${-k} 1)`} d="M-24-1Q3-22 21-4Q6-15-18 0L-15 7Z" fill="#211518" />
  </g>;
}

function Human({ yaw }: { yaw: number }) {
  // Work in portrait pixels relative to (1290, 680). The cheeks are broader
  // than a sphere, so the eyes stay visible longer on the way to profile.
  const az = yaw-.19*sin(2*yaw)*min(1,max(0,cos(yaw)/.75));
  const side = sin(az), front = cos(az);
  const l = sin(horizon(az-1.4)), r = sin(horizon(az+1.4));
  const view = max(0,front);
  const chin = (32+4*view)*(l+r) + 50*side*view;
  const bottom = 56 + 52*min(1,max(0,.61+.52*front));
  const face = `M${l*95} -50 Q${l*99} 4 ${l*93} 42
    C${l*97} ${51+29*view} ${chin-26*(r-l)} ${bottom} ${chin} ${bottom}
    C${chin+26*(r-l)} ${bottom} ${r*97} ${51+29*view} ${r*93} 42
    Q${r*99} 4 ${r*95} -50Z`;
  return <g transform="translate(0 1.1) scale(.266 .29)">
    <defs>
      <radialGradient id="skin" cx=".54" cy=".69" r=".7">
        <stop stopColor="#ffdfb9" /><stop offset=".55" stopColor="#ffb681" /><stop offset="1" stopColor="#b05d42" />
      </radialGradient>
      <radialGradient id="blush">
        <stop stopColor="#f98168" stopOpacity=".39" /><stop offset="1" stopColor="#ed7053" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="iris" x2="0" y2="1">
        <stop stopColor="#140d13" /><stop offset=".55" stopColor="#321a15" /><stop offset="1" stopColor="#a06136" />
      </linearGradient>
      <linearGradient id="sclera" x2="0" y2="1">
        <stop stopColor="#c0886a" /><stop offset=".57" stopColor="#fff0db" />
      </linearGradient>
      <clipPath id="cheeks"><path d={face} /></clipPath>
    </defs>
    <ellipse cy="-8" rx="107" ry="103" fill="#261b20" stroke="#180f16" strokeWidth="3" />
    <g id="nape" clipPath="url(#hairline)">
      <use href="#hair-art" transform={`translate(${side*19+65} 115) scale(1.68 1.43)`} />
      <ellipse cy="-8" rx="107" ry="103" fill="#1c131d" opacity=".47" />
    </g>
    <g clipPath="url(#cheeks)">
      <rect x="-104" y="-62" width="208" height="172" fill="url(#skin)" />
      <path d={face} fill="none" stroke="#331b1f" strokeWidth="5" />
      {sides.map(k => <Eye key={k} k={k} angle={az+k*.44} side={side} />)}
      {front>0 && <g transform={`matrix(${front} ${-.18*side} 0 1 ${side*89} ${66+16*front})`}>
        <ellipse cx={side*16} cy="-14" rx="7" ry="4" fill="#ea9465" opacity=".35" />
        <path d={`M${side*20} -13l2-2`} stroke="#a45036" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx={side*20} cy="-19" rx="2.2" ry="1.2" fill="#ffe7cb" />
        <path d="M-21-1Q-1 8 21-2" stroke="#853c28" strokeWidth="1.95" fill="none" strokeLinecap="round" />
      </g>}
    </g>
    {sides.map(k => {
      const a = az+k*(PI/2-.21*view);
      const width = min(1,max(0,.55+cos(a)*1.45))*(1-.23*view);
      const rim = 90-7*max(0,-front);
      return <g key={k} transform={`translate(${earX(a,rim)} ${42+cos(a)*15}) scale(${-k*width} 1)`}>
        <path d={`M${13+view*4}-11C-13-44-35 6-7 19Q9 27 ${12+view*12} 16`} fill="#ffb986" stroke="#3a211d" strokeWidth="2.6" />
        <path d={`M${12+view*12} 16Q${19+view*8} 6 ${13+view*4}-11`} fill="#ffb986" stroke="#3a211d" strokeWidth="2.6" strokeOpacity={1-view} />
        <g opacity={min(1,max(0,.48+front))}>
          <path d="M13-4Q-11-22-13 1Q-8 17 16 14Q4 9 13-4" fill="#d9815d" />
          <path d="M-12 1Q-11-19 12-4Q-1-4 2 10" fill="none" stroke="#a44d32" strokeWidth="2" />
        </g>
      </g>;
    })}
    <Hair side={side} front={front} />
  </g>;
}


function Helmet({ yaw, mint }: { yaw: number; mint: boolean }) {
  const id = mint ? "mint" : "graphite";
  const screen = surface(yaw,32,30,1.03,22);
  return <>
    <defs>
      <radialGradient id={id} cx=".35" cy=".12" r=".88">
        <stop stopColor={mint ? "#fffefa" : "#92808a"} />
        <stop offset=".58" stopColor={mint ? "#ffefe2" : "#413947"} />
        <stop offset="1" stopColor={mint ? "#b09085" : "#1a1821"} />
      </radialGradient>
      <radialGradient id={`lens-${id}`} cx=".37" cy=".18" r=".8">
        <stop stopColor={mint ? "#28604e" : "#4e4047"} /><stop offset="1" stopColor={mint ? "#0a2824" : "#19141e"} />
      </radialGradient>
      <clipPath id={`screen-${id}`}><path d={screen} /></clipPath>
    </defs>
    {mint && <g transform={`translate(${-10*sin(yaw)} -29) rotate(${-25*sin(yaw)})`}>
      <ellipse rx="8" ry="5" fill="#ffefdc" stroke="#44312a" strokeWidth="1.5" />
      <ellipse cx="-2" cy="-2" rx="3" ry="1.5" fill="white" />
    </g>}
    <ellipse rx="32" ry="30" fill={`url(#${id})`} stroke="#211722" strokeWidth="1.5" />
    <path d="M-21-19Q-16-25-7-26" stroke="#fff1d7" strokeWidth="2.5" strokeLinecap="round" opacity=".65" fill="none" />
    <g clipPath={`url(#screen-${id})`}>
      <rect x="-32" y="-30" width="64" height="60" fill={`url(#lens-${id})`} />
      <path d={screen} stroke={mint ? "#0e2321" : "#86757a"} strokeWidth="2" fill="none" />
      <ellipse cx="-7" cy="-12" rx="5" ry="2" fill="#fff6dd" opacity=".25" />
      {sides.map(k => <g key={k} transform={tangent(yaw+k*.38,31,0)}>
        {mint ? <path d="M-5 1Q0-11 5 1" fill="none" stroke="#abffda" strokeWidth="3.2" strokeLinecap="round" />
          : <path d={`M${k*5}-6L${-k*4} 0Q${-k*3} 6 0 5Q${k*5} 4 ${k*5}-6`} fill="#fff7e8" />}
      </g>)}
      {cos(yaw)>0 && <path transform={tangent(yaw,30,5)} d={mint ? "M-5 0Q0 2 5-1Q4 7 0 7Q-4 7-5 0" : "M-6 1Q0 4 7-1Q2 9-6 1"} fill={mint ? "#acffdd" : "#fff7e8"} />}
    </g>
    {!mint && <g transform={tangent(yaw,19,0)} fill="#fff9f2">
      <path d="M-25 3C-4-23 32-35 20-8C42-40-3-27-25 3M-27 16L-10 5L-22 21Z" />
    </g>}
    {sides.map(k => {
      const a = yaw+k*PI/2;
      const width = max(0,min(1,.58+cos(a)));
      return <g key={k} transform={`translate(${earX(a,31)} ${4*cos(a)}) scale(${width} 1)`}>
        <ellipse rx="9" ry="11.5" fill={mint ? "#abf8d2" : "#efded2"} stroke="#241d23" strokeWidth="1.5" />
        <ellipse cx={3*sin(a)} rx="6.5" ry="9" fill={mint ? "#48b18d" : "#49414c"} stroke={mint ? "#207253" : "#211b26"} />
        <path d="M-5-5Q-2-10 3-7" fill="none" stroke="white" opacity=".68" />
      </g>;
    })}
  </>;
}

// Orthographic projection of the top and four sides of a rounded box.
function Terminal({ yaw }: { yaw: number }) {
  const s = sin(yaw), c = cos(yaw);
  // Expand the projected inner box by the corner radius on all sides.
  const u = 19*Math.sign(c || 1), v = 14*Math.sign(s || 1);
  const x = c*u+s*v, y = .29*(c*v-s*u);
  const topX = c*19*Math.sign(s || 1)-s*14*Math.sign(c || 1);
  const topY = -.29*(19*Math.abs(s)+14*Math.abs(c));
  const outline = `M${x} ${y-18}L${topX} ${topY-18}L${-x} ${-y-18}v36L${-topX} ${18-topY}L${x} ${y+18}Z`;
  return <g strokeLinejoin="round">
    <defs>
      <linearGradient id="casing" x2="0" y2="1">
        <stop stopColor="#fff4d8" /><stop offset=".7" stopColor="#ffd79e" /><stop offset="1" stopColor="#db965b" />
      </linearGradient>
      <mask id="bevel" maskUnits="userSpaceOnUse" x="-40" y="-40" width="80" height="80">
        <path d={outline} fill="white" stroke="white" strokeWidth="12" />
      </mask>
    </defs>
    <path d={outline} stroke="#412722" strokeWidth="15" fill="#412722" />
    <g mask="url(#bevel)">
      <rect x="-40" y="-40" width="80" height="80" fill="url(#casing)" />
      {[0,1,2,3].map(i => {
        const a = yaw + i*PI/2;
        const depth = i%2 ? 25 : 20;
        const half = i%2 ? 20 : 25;
        if (cos(a)<=0) return null;
        return <g key={i} transform={`matrix(${cos(a)} ${-.29*sin(a)} 0 1 ${depth*sin(a)} ${depth*.29*cos(a)})`}>
          <rect x={-half} y="-24" width={2*half} height="48" fill="url(#casing)" stroke="#ae7046" strokeWidth="1.6" />
          <rect x={-half} y="-24" width={2*half} height="48" fill="#b35623" opacity={.28*(1-cos(a))} />
          {i===0 ? <>
            <rect x="-21" y="-19" width="42" height="38" rx="5" fill="#2c2226" stroke="#fff0cf" strokeWidth="2" />
            <path d="M-13-8h5v10h-5zM8-8h5v10H8zM-6 4h3v3h6V4h3v5H-6z" fill="#fff9ec" />
            <path d="M10 7l3 3-3 3m4 0h4" stroke="#ffb331" strokeWidth="2" fill="none" />
            {sides.map(k => <g key={k}><circle cx={21*k} cy="-21" r="1.25" fill="#bc7a47" /><circle cx={21*k} cy="21" r="1.25" fill="#bc7a47" /></g>)}
          </> : i === 2 ? <g stroke="#ad7548" fill="#ffdfa8">
            <rect x="-19" y="-17" width="38" height="34" rx="5" />
            <path d="M-10 5H10M-10 10H10" strokeWidth="2" />
            <circle cy="-6" r="2" fill="#579677" />
          </g> : <g>
            <rect x="-11" y="-8" width="22" height="19" rx="4" fill="#795746" stroke="#3d2923" strokeWidth="1.5" />
            <path d="M-7-2H7M-7 4H7" stroke="#261c24" strokeWidth="3" />
          </g>}
        </g>;
      })}
      <g transform={`matrix(${c} ${-.29*s} ${s} ${.29*c} 0 -24)`}>
        <rect x="-25" y="-20" width="50" height="40" fill="#ffebc6" stroke="#fff3df" strokeWidth="2" />
        <rect x="-8" y="-7" width="16" height="14" rx="1" fill="none" stroke="#cc8a58" strokeWidth="2" />
      </g>
    </g>
  </g>;
}

export default function TurningHead({ id, look }: { id: AgentId; look: number }) {
  const yaw = wrap(look);
  return <g transform="translate(-5 -46)" strokeLinejoin="round">
    {id === "trading" ? <Human yaw={yaw} /> :
      id === "site" ? <Terminal yaw={yaw} /> : <Helmet yaw={yaw} mint={id === "general"} />}
  </g>;
}
