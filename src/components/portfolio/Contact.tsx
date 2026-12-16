import { useForm } from "@formspree/react";
import { useI18n } from "../../lib/client/i18n-store";
import { portfolioCopy } from "../../i18n/portfolio";
import type { Lang } from "../../i18n";
export const contactLinks = [
  { label: "GitHub", href: "https://github.com/kasbihari" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/krishna-bihari/" },
  { label: "Email", href: "mailto:kas.bihari@gmail.com" },
];
export default function Contact({ lang: initialLang = "en" }: { lang?: Lang }) {
  const { lang } = useI18n(initialLang);
  const c = portfolioCopy[lang];
  const [state, handleSubmit, reset] = useForm("mbdwvkgq");
  return (
    <section
      id="contact"
      className="mind-section contact-section"
      aria-labelledby="contact-heading"
    >
      <div data-reveal className="section-top">
        <span className="section-index">06 /</span>
        <h2 id="contact-heading">{c.idea}</h2>
      </div>
      <div className="contact-grid">
        <div data-reveal className="contact-intro">
          <p className="contact-invitation">{c.invitation}</p>
          <a className="contact-email" href="mailto:kas.bihari@gmail.com">
            kas.bihari@gmail.com <span aria-hidden="true">↗</span>
          </a>
          <div className="social-links">
            {contactLinks.slice(0, 2).map((a) => (
              <a
                key={a.label}
                href={a.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {a.label} ↗
              </a>
            ))}
          </div>
        </div>
        <div data-reveal>
          {state.succeeded ? (
            <div className="contact-success" role="status">
              <p>{c.success}</p>
              <button type="button" className="text-link" onClick={reset}>
                {c.again} ↗
              </button>
            </div>
          ) : (
            <form
              className="mind-form"
              action="https://formspree.io/f/mbdwvkgq"
              method="POST"
              onSubmit={handleSubmit}
            >
              <div className="form-pair">
                <label htmlFor="contact-name">
                  {c.name}
                  <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={160}
                  />
                </label>
                <label htmlFor="contact-email">
                  {c.email}
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                  />
                </label>
              </div>
              <label htmlFor="contact-message">
                {c.message}
                <textarea
                  id="contact-message"
                  name="message"
                  rows={3}
                  minLength={10}
                  maxLength={5000}
                  required
                  aria-describedby="message-hint"
                />
              </label>
              <p id="message-hint" className="form-note">
                {c.messageHint}
              </p>
              <input
                type="text"
                name="_gotcha"
                className="kb-sr-only"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <input type="hidden" name="_subject" value="Portfolio inquiry" />
              {state.errors && (
                <p className="form-error" role="alert">
                  {c.error}
                </p>
              )}
              <div className="form-bottom">
                <button
                  type="submit"
                  className="send-button"
                  disabled={state.submitting}
                >
                  {state.submitting ? c.sending : c.send}
                  <span aria-hidden="true">↗</span>
                </button>
                <p className="form-note">{c.privacy}</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
