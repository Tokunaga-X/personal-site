import { useContext } from "react";
import About from "./About/page";
import Agents from "./Agents/page";
import Contact from "./Contact/page";
import Footer from "./Footer/page";
import Header from "./Header/page";
import Home from "./Home/page";
import Mixtape from "./Music/Mixtape";
import Rankings from "./Rankings/page";
import PosterReel from "./Rankings/PosterReel";
import Stack from "./Stack/page";
import { useScrollScenes } from "./hooks/useScrollScenes";
import { useReveal } from "./hooks/useReveal";
import { LanguageContext } from "./store/LanguageContext";
import "./scroll-scenes.css";

export default function Page() {
  const { language, t } = useContext(LanguageContext);
  useReveal(language);
  useScrollScenes();

  return (
    <>
      <a className="skip-link" href="#bio">
        {t("skip")}
      </a>
      <Header />
      <main>
        <Home />
        <About />
        <Stack />
        <Agents />
        <PosterReel />
        <Rankings />
        <Contact />
      </main>
      <Footer />
      <Mixtape />
    </>
  );
}
