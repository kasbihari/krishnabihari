import { useI18n } from "../../lib/client/i18n-store";
import { portfolioCopy } from "../../i18n/portfolio";
import type { Lang } from "../../i18n";
export default function Expertise({
  lang: initialLang = "en",
}: {
  lang?: Lang;
}) {
  const { lang } = useI18n(initialLang);
  const c = portfolioCopy[lang];
  return (
    <section
      id="expertise"
      className="mind-section"
      aria-labelledby="expertise-heading"
    >
      <div data-reveal className="section-top">
        <span className="section-index">03 /</span>
        <h2 id="expertise-heading">{c.expertise}</h2>
        <p>{c.expertiseSub}</p>
      </div>
      <div className="expertise-list">
        {c.disciplines.map(([title, body], i) => (
          <article data-reveal key={i} className="expertise-row">
            <span className="small-number">0{i + 1}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
