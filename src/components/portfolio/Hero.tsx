import { useEffect, useState } from "react";
import { useI18n } from "../../lib/client/i18n-store";
import { portfolioCopy } from "../../i18n/portfolio";
import type { Lang } from "../../i18n";

export default function Hero({ lang: initialLang = "en" }: { lang?: Lang }) {
  const { lang } = useI18n(initialLang);
  const c = portfolioCopy[lang];
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Europe/Amsterdam",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()),
      );
    update();
    const timer = window.setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);
  return (
    <section id="home" className="mind-hero" aria-labelledby="hero-name">
      <div className="hero-meta">
        <span>{c.portfolio}</span>
        <span>
          {c.location}
          <time>{time}</time>
        </span>
      </div>
      <div className="hero-center">
        <div
          className="hero-particle-slot"
          data-particle-slot="hero"
          aria-hidden="true"
        />
        <p className="eyebrow hero-eyebrow">{c.inside}</p>
        <h1 id="hero-name" className="font-name--bounded hero-name">
          Krishna Bihari
        </h1>
        <p className="hero-subtitle">{c.subtitle}</p>
        <p className="hero-description">{c.hero}</p>
        <nav className="hero-links" aria-label="Introduction">
          <a href="#about">{c.about}</a>
          <a href="#work">{c.work}</a>
          <a href="#contact">{c.contact}</a>
        </nav>
      </div>
      <a href="#introduction" className="hero-explore">
        <span>{c.explore}</span>
        <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
}
