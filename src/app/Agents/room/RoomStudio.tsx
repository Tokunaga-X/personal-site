import { useContext, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import type { TranslationKey } from "../../constants/translations";
import {
  AGENT_IDS,
  BOTS,
  SERVERS,
  idleStatus,
  isAgentState,
  type AgentId,
  type AgentState,
} from "../../data/agents";
import { DarkModeContext } from "../../store/DarkModeContext";
import { LanguageContext } from "../../store/LanguageContext";
import { RACK_HITS, SEATS, VIEW } from "./layout";
import Cast from "./Cast";
import Office from "./Office";
import WestLake from "./WestLake";
import { useStagePaused } from "./useStagePaused";
import { useWindowBreak, type Pose } from "./windowBreak";
import "./room.css";

const LIGHT_SET = "/studio/room-light-1280.webp 1280w, /studio/room-light.webp 2560w";
const DARK_SET = "/studio/room-dark-1280.webp 1280w, /studio/room-dark.webp 2560w";
const SIZES = "(max-width: 700px) 92vw, 1100px";

const STATE_KEY: Record<AgentState, TranslationKey> = {
  idle: "agentStateIdle",
  working: "agentStateWorking",
  chatting: "agentStateChatting",
};

type OpenId = AgentId | (typeof SERVERS)[number]["id"] | "";

function resolveAgentId(raw: string): AgentId | null {
  const key = raw.trim().toLowerCase();
  if (key === "eggbot" || key === "dr-eggbot" || key === "dr-eggbot-v2" || key === "dr_eggbot_v2") {
    return "trading";
  }
  if ((AGENT_IDS as readonly string[]).includes(key)) return key as AgentId;
  return null;
}

function pct(value: number, total: number) {
  return `${(value / total) * 100}%`;
}

/** Screenshot hook. `?cast=site:working,general:idle` overrides those bots. No visible control. */
function castOverride(): Partial<Record<AgentId, AgentState>> | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("cast");
  if (!raw) return null;
  const next: Partial<Record<AgentId, AgentState>> = {};
  raw.split(",").forEach((piece) => {
    const [rawId, state] = piece.split(":");
    const id = rawId ? resolveAgentId(rawId) : null;
    if (id && isAgentState(state)) next[id] = state;
  });
  return Object.keys(next).length > 0 ? next : null;
}

function withOverride(base: Record<AgentId, AgentState>, override: Partial<Record<AgentId, AgentState>> | null) {
  if (!override) return base;
  const next = { ...base };
  (Object.keys(override) as AgentId[]).forEach((id) => {
    const value = override[id];
    if (value) next[id] = value;
  });
  return next;
}

// Keep pose updates out of the lake canvas, server controls and room artwork.
function MovingCrew({ paused, children }: { paused: boolean; children: (pose: Pose | null) => ReactNode }) {
  return children(useWindowBreak(paused));
}

export default function RoomStudio() {
  const { language, t } = useContext(LanguageContext);
  const { darkMode } = useContext(DarkModeContext);
  const [override] = useState(castOverride);
  const [openId, setOpenId] = useState<OpenId>("");
  const [waving, setWaving] = useState<AgentId[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);

  const serverRefs = useRef(new Map<string, HTMLButtonElement>());
  const touchIds = useRef(new Set<string>());
  const stageRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const paused = useStagePaused(stageRef);
  const status = withOverride(idleStatus(), override);

  const openServer = SERVERS.find((server) => server.id === openId);
  const open = openServer
    ? { name: openServer.name[language], intro: openServer.intro[language] }
    : null;

  useLayoutEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (!openId) return;
    cardRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const id = openId;
      setOpenId("");
      window.requestAnimationFrame(() => {
        serverRefs.current.get(id)?.focus();
      });
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (cardRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest(".agent-tag, .server-tag")) return;
      setOpenId("");
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openId]);

  const toggle = (id: OpenId) => {
    const bot = BOTS.find(item => item.id === id);
    if (bot && id !== openId && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWaving(ids => ids.includes(bot.id) ? ids : [...ids, bot.id]);
    }
    setOpenId(id === openId ? "" : id);
  };

  const markPointer = (id: string) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch") touchIds.current.add(id);
    else touchIds.current.delete(id);
  };

  const tagClass = (kind: "agent-tag" | "server-tag", id: string) =>
    [kind, openId === id && "is-selected", touchIds.current.has(id) && "from-touch"].filter(Boolean).join(" ");

  return (
    <div className={`studio room-studio${darkMode ? " is-dark" : ""}${paused ? " is-paused" : ""}`}>
      <div
        className={`room-stage${darkMode ? " is-dark" : ""}`}
        ref={stageRef}
      >
        <picture className="room-photo">
          <img
            ref={photoRef}
            src={darkMode ? "/studio/room-dark.webp" : "/studio/room-light.webp"}
            srcSet={darkMode ? DARK_SET : LIGHT_SET}
            sizes={SIZES}
            alt=""
            width={VIEW.w}
            height={VIEW.h}
            decoding="async"
            loading="lazy"
          />
        </picture>
        <WestLake photo={photoRef} dark={darkMode} paused={paused} />
        <Office selected={openServer?.id || ""} dark={darkMode} />
        <div className="studio-tags">
          <MovingCrew paused={paused || !!override}>
            {outing => BOTS.map((bot) => {
              const pose = outing?.id === bot.id ? outing : undefined;
              const seat = pose ?? SEATS[bot.id];
              const scale = pose?.scale ?? 1;
              const state = override ? status[bot.id] : "working";
              const name = bot.name[language];
              const cx = seat.x;
              const bottom = seat.y + 90*scale;
              return (
                <button
                  key={bot.id}
                  type="button"
                  className={tagClass("agent-tag", bot.id)}
                  style={{
                    left: pct(cx, VIEW.w),
                    top: pct(bottom, VIEW.h),
                    width: pct(96*scale, VIEW.w),
                    height: pct(182*scale, VIEW.h),
                    zIndex: pose ? (bottom < 360 ? 0 : 2) : undefined,
                  }}
                  data-side={cx > VIEW.w * 0.62 ? "east" : "west"}
                  data-state={state}
                  data-bot={bot.id}
                  data-active={openId === bot.id || undefined}
                  aria-pressed={openId === bot.id}
                  data-greeting={waving.includes(bot.id) || undefined}
                  onAnimationEnd={event => {
                    if (event.animationName === "crew-wave") setWaving(ids => ids.filter(id => id !== bot.id));
                  }}
                  aria-label={`${name}, ${t(STATE_KEY[state])}`}
                  onPointerDown={markPointer(bot.id)}
                  onClick={() => toggle(bot.id)}
                >
                  <Cast id={bot.id} state={state} pose={pose} wave={waving.includes(bot.id)} />
                  <span className="agent-hud" aria-hidden="true">
                    <span className="agent-hud-head">
                      <span className="agent-hud-dot" />
                      <span className="agent-tag-name">{name}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </MovingCrew>
          {SERVERS.map((server) => {
            const rack = RACK_HITS[server.id];
            return (
              <button
                key={server.id}
                type="button"
                className={tagClass("server-tag", server.id)}
                style={{
                  left: pct(rack.x, VIEW.w),
                  top: pct(rack.y, VIEW.h),
                  width: pct(rack.w, VIEW.w),
                  height: pct(rack.h, VIEW.h),
                }}
                ref={(node) => {
                  if (node) serverRefs.current.set(server.id, node);
                  else serverRefs.current.delete(server.id);
                }}
                aria-label={server.name[language]}
                aria-expanded={openId === server.id}
                aria-controls={openId === server.id ? "studio-intro" : undefined}
                onPointerDown={markPointer(server.id)}
                onClick={() => toggle(server.id)}
              >
                <span className="server-hud">
                  <span className="agent-hud-dot is-server" aria-hidden="true" />
                  <span className="server-hud-name">{server.name[language]}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {open && (
        <div
          className="studio-card studio-caption"
          id="studio-intro"
          ref={cardRef}
          role="dialog"
          aria-modal="false"
          aria-labelledby="studio-intro-title"
          tabIndex={-1}
        >
          <p className="studio-card-name" id="studio-intro-title">
            {open.name}
          </p>
          <p className="studio-card-intro">{open.intro}</p>
        </div>
      )}
    </div>
  );
}
