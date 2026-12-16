import { useI18n } from "../../lib/client/i18n-store";
import { portfolioCopy } from "../../i18n/portfolio";
import type { Lang } from "../../i18n";
export default function About({ lang: initialLang = "en" }: { lang?: Lang }) {
  const { lang } = useI18n(initialLang);
  const c = portfolioCopy[lang];
  return (
    <section
      id="about"
      className="mind-section about-section"
      aria-labelledby="about-heading"
    >
      <div data-reveal className="section-top">
        <span className="section-index">02 /</span>
        <h2 id="about-heading">{c.aboutTitle}</h2>
      </div>
      <div className="about-columns">
        {c.aboutItems.map(([title, body], i) => (
          <article data-reveal key={i} className="about-subject">
            <span className="subject-number">0{i + 1}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
