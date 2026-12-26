import { useContext } from "react";
import { LanguageContext } from "../store/LanguageContext";

export default function About() {
  const { t } = useContext(LanguageContext);

  return (
    <>
      <section className="flow" id="bio" tabIndex={-1} aria-labelledby="bio-title">
        <h2 className="bio-heading" id="bio-title">
          {t("bioHeading")}
        </h2>
        <div className="split" data-reveal>
          <div className="sticky-col">
            <img
              className="bio-portrait"
              src="/portrait.png"
              alt={t("portraitAlt")}
              width={640}
              height={800}
            />
          </div>
          <div className="prose">
            <p>{t("aboutDescription")}</p>
            <p>{t("aboutMe1")}</p>
            <p>{t("aboutMe2")}</p>
            <p>{t("aboutMe3")}</p>
          </div>
        </div>
      </section>

      <section className="manifesto" id="manifesto" aria-labelledby="manifesto-title">
        <div className="manifesto-head">
          <h1 id="manifesto-title">
            <span className="manifesto-line">{t("manifestoEra")}</span>
            <span className="manifesto-line">{t("manifestoNeed")}<em>{t("manifestoFree")}</em></span>
            <span className="manifesto-line">
              {t("manifestoSlash")}<i aria-hidden="true">/</i>{t("manifestoRole")}
            </span>
          </h1>
          <button type="button" className="manifesto-help" aria-label={t("slashTipAria")}>
            <span aria-hidden="true">?</span>
            <span className="tip" role="tooltip">
              {t("slashTip")}
            </span>
          </button>
        </div>
      </section>
    </>
  );
}
