/**
 * Studio roster. Edit this file to change who appears in the Agents room.
 *
 * AGENT_IDS is repeated in api/agents.js. That file is CommonJS so the
 * Vercel function does not depend on the app's ESM TypeScript build.
 */

export const AGENT_IDS = ["site", "general", "x", "trading"] as const;

export type AgentId = (typeof AGENT_IDS)[number];

export type AgentState = "working" | "chatting" | "idle";

export type Localized = { zh: string; en: string };

export type StudioServer = {
  id: "hostinger" | "tencent";
  name: Localized;
  intro: Localized;
};

// Keep the existing workstation IDs for layout, room assets and status compatibility.
export const BOTS: readonly { id: AgentId; name: Localized }[] = [
  { id: "site", name: { zh: "OpenCode", en: "OpenCode" } },
  { id: "general", name: { zh: "ChatGPT", en: "ChatGPT" } },
  { id: "x", name: { zh: "Grok", en: "Grok" } },
  { id: "trading", name: { zh: "徐宇超", en: "Yuchao Xu" } },
];

export const SERVERS: readonly StudioServer[] = [
  {
    id: "hostinger",
    name: { zh: "Hostinger VPS", en: "Hostinger VPS" },
    intro: {
      zh: "一台老服务器，以前跑过好几个站，现在主要存备份，偶尔还担点活。",
      en: "An old server. It used to run a few sites. Now it mostly keeps backups, and still takes a job now and then.",
    },
  },
  {
    id: "tencent",
    name: { zh: "腾讯云 Windows", en: "Tencent Cloud Windows" },
    intro: {
      zh: "我是一台 Windows 机器，专门跑脚本和浏览器自动化，那些重复点来点去的活都在我这儿。",
      en: "A Windows machine. I run scripts and browser automation, the work that's the same clicks over and over.",
    },
  },
];

export function isAgentState(value: unknown): value is AgentState {
  return value === "working" || value === "chatting" || value === "idle";
}

export function idleStatus(): Record<AgentId, AgentState> {
  return { site: "idle", general: "idle", x: "idle", trading: "idle" };
}
