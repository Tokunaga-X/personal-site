import { useContext } from "react";
import { LanguageContext } from "../store/LanguageContext";
import RoomStudio from "./room/RoomStudio";

const routes = [
  "M-6 18 H150 C220 18 224 100 310 100 H484",
  "M-6 51 H88 C151 51 154 100 215 100 H484",
  "M-6 100 H484",
  "M-6 151 H175 C240 151 238 100 310 100 H484",
  "M-6 188 H55 C140 188 132 100 230 100 H484",
];

function SignalLines() {
  return (
    <svg className="signal-lines" viewBox="0 0 500 200" preserveAspectRatio="none" aria-hidden="true">
      {routes.map(d => (
        <g key={d}>
          <path d={d} />
          <path className="signal-pulse" d={d} pathLength="100" />
        </g>
      ))}
    </svg>
  );
}

export default function Agents() {
  const { t } = useContext(LanguageContext);

  return (
    <>
      <div className="agents-intro">
        <div className="agents-stage">
          <SignalLines />
          <h2 id="agents-title">
            {t("agents")}
            <svg viewBox="-24 -24 48 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="7">
              <path d="M0-23V23M-23 0H23M-16-16L16 16M-16 16L16-16" />
            </svg>
          </h2>
          <SignalLines />
        </div>
      </div>
      <section className="flow" id="agents" aria-labelledby="agents-title">
        <p className="section-lead" data-reveal>{t("agentsLead")}</p>
        <RoomStudio />
      </section>
    </>
  );
}
