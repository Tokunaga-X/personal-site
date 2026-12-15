import { useContext, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { SupportedLanguage, TranslationKey } from "../../constants/translations";
import {
  AGENT_IDS,
  BOTS,
  SERVERS,
  idleStatus,
  isAgentState,
  type AgentId,
  type AgentState,
  type StudioBot,
} from "../../data/agents";
import { DarkModeContext } from "../../store/DarkModeContext";
import { LanguageContext } from "../../store/LanguageContext";
import { RACK_HITS, SEATS, VIEW } from "./layout";
import Cast from "./Cast";
import Office from "./Office";
import { useRoutine } from "./useRoutine";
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

function scheduleText(bot: StudioBot, language: SupportedLanguage): string {
  if (bot.schedule.length === 0) return "";
  return bot.schedule.map((item) => item.label[language]).join(" · ");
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

export default function RoomStudio() {
  const { language, t } = useContext(LanguageContext);
  const { darkMode } = useContext(DarkModeContext);
  const [override] = useState(castOverride);
  const [openId, setOpenId] = useState<OpenId>("");
  const [greeting, setGreeting] = useState<OpenId>("");
  const cardRef = useRef<HTMLDivElement>(null);

  const botRefs = useRef(new Map<string, HTMLButtonElement>());
  const serverRefs = useRef(new Map<string, HTMLButtonElement>());
  const touchIds = useRef(new Set<string>());
  const stageRef = useRef<HTMLDivElement>(null);
  const { positions, paused } = useRoutine(stageRef, !!override);
  const status = withOverride(idleStatus(), override);

  const openBot = BOTS.find((bot) => bot.id === openId);
  const openServer = SERVERS.find((server) => server.id === openId);
  const open = openBot
    ? { name: openBot.name[language], intro: openBot.intro[language] }
    : openServer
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
        botRefs.current.get(id)?.focus();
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
    if (id !== openId && BOTS.some(bot => bot.id === id) &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGreeting(id);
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
        <Office positions={positions} selected={openServer?.id || greeting} />
        <div className="studio-tags">
          {BOTS.map((bot) => {
            const seat = SEATS[bot.id];
            const pose = positions[bot.id];
            const state = override ? status[bot.id] : pose.state;
            const name = bot.name[language];
            const schedule = scheduleText(bot, language);
            const cx = seat.x + seat.w / 2;
            const bottom = seat.y + seat.h;
            return (
              <button
                key={bot.id}
                type="button"
                className={tagClass("agent-tag", bot.id)}
                style={{
                  translate: `${pose.dx / VIEW.w * 100}cqw ${pct(pose.dy, seat.h)}`,
                  transitionDuration: `${pose.duration}ms`,
                  left: pct(cx, VIEW.w),
                  top: pct(bottom, VIEW.h),
                  width: pct(seat.w, VIEW.w),
                  height: pct(seat.h, VIEW.h),
                }}
                data-side={cx > VIEW.w * 0.62 ? "east" : "west"}
                data-state={state}
                data-bot={bot.id}
                data-action={pose.action}
                data-greeting={greeting === bot.id || undefined}
                onAnimationEnd={event => {
                  if (event.animationName === "crew-wave") setGreeting("");
                }}
                data-away={pose.away || undefined}
                data-active={openId === bot.id ? "true" : undefined}
                ref={(node) => {
                  if (node) botRefs.current.set(bot.id, node);
                  else botRefs.current.delete(bot.id);
                }}
                aria-label={`${name}, ${t(STATE_KEY[state])}`}
                aria-describedby={schedule ? `agent-tip-${bot.id}` : undefined}
                aria-expanded={openId === bot.id}
                aria-controls={openId === bot.id ? "studio-intro" : undefined}
                onPointerDown={markPointer(bot.id)}
                onClick={() => toggle(bot.id)}
              >
                <Cast id={bot.id} state={state} pose={pose} dark={darkMode} wave={greeting === bot.id} />
                <span className="agent-hud">
                  <span className="agent-hud-head">
                    <span className="agent-hud-dot" aria-hidden="true" />
                    <span className="agent-tag-name">{name}</span>
                  </span>
                  {schedule && (
                    <span className="agent-tip" role="tooltip" id={`agent-tip-${bot.id}`}>
                      {schedule}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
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
