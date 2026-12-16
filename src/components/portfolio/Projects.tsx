import { useI18n } from "../../lib/client/i18n-store";
import { portfolioCopy } from "../../i18n/portfolio";
import { fallbackProjects } from "../../lib/portfolio-fallback";
import type { Lang } from "../../i18n";

// AI dependencies were inspected in the source package.json. Public project
// stacks/links come from the existing repository; BLACKOUT has no verified stack.
const engineering = [
  {
    stack: [
      "Node.js",
      "Express 5",
      "Twilio",
      "OpenAI",
      "ElevenLabs",
      "Prisma",
      "PostgreSQL",
      "Redis",
      "WebSocket",
      "Winston",
    ],
    link: "",
  },
  ...fallbackProjects.map(({ stack, link }) => ({ stack, link })),
];

export default function Projects({
  lang: initialLang = "en",
}: {
  lang?: Lang;
}) {
  const { lang } = useI18n(initialLang);
  const c = portfolioCopy[lang];
  return (
    <section
      id="work"
      className="mind-section selected-work"
      aria-labelledby="work-heading"
    >
      <span id="projects" className="anchor-alias" aria-hidden="true" />
      <div data-reveal className="section-top">
        <span className="section-index">04 /</span>
        <h2 id="work-heading">{c.workTitle}</h2>
        <p>{c.workIntro}</p>
      </div>
      {c.projects.map((p, i) => (
        <article data-reveal key={i} className={`work-entry work-entry--${i}`}>
          <div className="work-composition" aria-hidden="true">
            <span className="work-orbit" />
            <span className="work-art-index">0{i + 1}</span>
            <div className="work-art-type">
              <span>{p.art[0]}</span>
              <em>{p.art[1]}</em>
            </div>
            <span className="work-art-foot">
              {i === 0
                ? "AI / VOICE / SYSTEMS"
                : i === 1
                  ? "DISCIPLINE / REFLECTION"
                  : i === 2
                    ? "FINANCE / SOFTWARE"
                    : "SUSTAINABLE DEVELOPMENT"}
            </span>
          </div>
          <div className="work-copy">
            <p className="eyebrow">{p.category}</p>
            <h3>{p.title}</h3>
            <p className="work-description">{p.description}</p>
            <p className="work-status">
              <span aria-hidden="true">↗</span>{" "}
              {i === 0 ? c.private : i === 1 ? c.progress : c.school}
            </p>
            <details className="work-details">
              <summary>
                {c.details}
                <span aria-hidden="true">+</span>
              </summary>
              <div className="work-detail-content">
                <p className="eyebrow">{c.role}</p>
                <p>{p.role}</p>
                <p>{p.detail}</p>
                {engineering[i].stack.length > 0 && (
                  <>
                    <p className="eyebrow">{c.stack}</p>
                    <p className="work-stack">
                      {engineering[i].stack.join(" · ")}
                    </p>
                  </>
                )}
                {engineering[i].link && (
                  <a
                    className="text-link"
                    href={engineering[i].link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {c.source} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </details>
          </div>
        </article>
      ))}
    </section>
  );
}
