import { useI18n } from "../../lib/client/i18n-store";
import { portfolioCopy } from "../../i18n/portfolio";
import type { Lang } from "../../i18n";
export default function Journey({ lang: initialLang = "en" }: { lang?: Lang }) {
  const { lang } = useI18n(initialLang);
  const c = portfolioCopy[lang];
  return (
    <section
      id="journey"
      className="mind-section journey-section"
      aria-labelledby="journey-heading"
    >
      <div data-reveal className="section-top">
        <span className="section-index">05 /</span>
        <h2 id="journey-heading">{c.journey}</h2>
        <p>{c.journeySub}</p>
      </div>
      <ol className="journey-list">
        {c.milestones.map(([title, body], i) => (
          <li data-reveal key={i}>
            <span className="journey-point" aria-hidden="true" />
            <h3>{title}</h3>
            <p>{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
