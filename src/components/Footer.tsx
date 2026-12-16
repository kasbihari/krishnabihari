import { useEffect, useState } from "react";
import { useI18n } from "../lib/client/i18n-store";
import { portfolioCopy } from "../i18n/portfolio";
import { contactLinks } from "./portfolio/Contact";
import type { Lang } from "../i18n";
export default function Footer({ lang: initialLang = "en" }: { lang?: Lang }) {
  const { lang } = useI18n(initialLang);
  const c = portfolioCopy[lang];
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return (
    <footer id="signature" className="mind-footer">
      <p data-reveal className="footer-statement">
        {c.signature}
      </p>
      <div
        data-particle-slot="footer"
        className="footer-particle-slot"
        role="img"
        aria-label="Interactive signature K logo"
      />
      <div className="footer-interaction">
        <span>{reduced ? c.still : c.interact}</span>
        {!reduced && (
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => {
              const next = !paused;
              setPaused(next);
              window.dispatchEvent(
                new CustomEvent("portfolio:particle-pause", { detail: next }),
              );
            }}
          >
            {paused ? c.resume : c.pause}
          </button>
        )}
      </div>
      <p className="font-name--bounded footer-name">Krishna Bihari</p>
      <div className="social-links footer-socials">
        {contactLinks.map((a) => (
          <a
            key={a.label}
            href={a.href}
            target={a.href.startsWith("http") ? "_blank" : undefined}
            rel={a.href.startsWith("http") ? "noopener noreferrer" : undefined}
          >
            {a.label} ↗
          </a>
        ))}
      </div>
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="font-name--bounded copyright-name">
            Krishna Bihari
          </span>
        </p>
        <a href="#home">
          {c.top}
          <span aria-hidden="true"> ↑</span>
        </a>
      </div>
    </footer>
  );
}
