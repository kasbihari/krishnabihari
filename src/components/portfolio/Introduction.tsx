import { useI18n } from "../../lib/client/i18n-store";
import { portfolioCopy } from "../../i18n/portfolio";
import type { Lang } from "../../i18n";
export default function Introduction({
  lang: initialLang = "en",
}: {
  lang?: Lang;
}) {
  const { lang } = useI18n(initialLang);
  const c = portfolioCopy[lang];
  return (
    <section
      id="introduction"
      className="mind-section introduction"
      aria-labelledby="intro-heading"
    >
      <div data-reveal className="section-top">
        <span className="section-index">01 /</span>
        <h2 id="intro-heading">{c.introTitle}</h2>
      </div>
      <div className="intro-copy">
        <p data-reveal className="intro-lead">
          {c.intro[0]}
        </p>
        <div className="intro-notes">
          {c.intro.slice(1).map((p) => (
            <p data-reveal key={p}>
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
