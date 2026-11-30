import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { contentBySlug, type ContentDoc } from './content';

function ContactForm() {
  const [sent, setSent] = useState(false);
  const [subject, setSubject] = useState('Question about a lot');
  const [message, setMessage] = useState('');

  return (
    <form
      className="surface mt-8 p-6 sm:p-8"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
        window.location.href = `mailto:support@aliauction.ca?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
      }}
    >
      <p className="eyebrow text-brass-600">Direct message</p>
      <h2 className="font-display mt-1 text-2xl text-ink-900">Send us a message</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Your email" name="email">
          <Input
            id="email"
            type="email"
            required
            name="email"
            autoComplete="email"
            placeholder="you@example.ca"
          />
        </Field>
        <Field label="Topic" name="topic">
          <select
            id="topic"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            className="min-h-11 w-full rounded-xl border border-cream-300 bg-white px-3.5 text-sm text-ink-900 shadow-[var(--shadow-inset)] outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          >
            <option>Question about a lot</option>
            <option>Order or shipping</option>
            <option>Dispute or claim</option>
            <option>Selling on AliAuction</option>
            <option>Something else</option>
          </select>
        </Field>
      </div>
      <div className="mt-4">
        <Field label="Message" name="message">
          <Textarea
            id="message"
            required
            rows={5}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Include the lot number or order number if you have one."
          />
        </Field>
      </div>
      <div className="mt-5">
        <Button type="submit">Open in mail app</Button>
      </div>
      {sent && (
        <p className="mt-3 text-sm font-medium text-brand-700">
          Your mail app should be opening with the message ready to send. You can also write to
          support@aliauction.ca directly.
        </p>
      )}
    </form>
  );
}

function DocBody({ doc }: { doc: ContentDoc }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
      <nav aria-label="On this page" className="hidden lg:block">
        <div className="sticky top-24 space-y-2 text-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-700/40">On this page</p>
          {doc.sections.map((section, index) => (
            <a
              key={section.heading ?? index}
              href={`#section-${index}`}
              className="block border-l border-slate-200 py-1 pl-3 text-ink-700/70 hover:border-brand-500 hover:text-brand-800"
            >
              {section.heading ?? `Section ${index + 1}`}
            </a>
          ))}
          {doc.faq && doc.faq.length > 0 && (
            <a
              href="#faq"
              className="block border-l border-slate-200 py-1 pl-3 text-ink-700/70 hover:border-brand-500 hover:text-brand-800"
            >
              Common questions
            </a>
          )}
        </div>
      </nav>

      <div className="space-y-10">
        {doc.sections.map((section, index) => (
          <section key={section.heading ?? index} id={`section-${index}`} className="scroll-mt-24">
            {section.heading && (
              <h2 className="font-display text-2xl text-ink-900">{section.heading}</h2>
            )}
            {section.body?.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-relaxed text-ink-800">
                {paragraph}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-4 space-y-2.5">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-3 text-ink-800">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
            {section.steps && (
              <ol className="mt-5 grid gap-4 sm:grid-cols-2">
                {section.steps.map((step, stepIndex) => (
                  <li
                    key={step.title}
                    className="surface p-5"
                  >
                    <span className="font-display text-3xl text-brand-300">
                      {String(stepIndex + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-1 font-semibold text-ink-900">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-700/70">{step.text}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}

        {doc.faq && doc.faq.length > 0 && (
          <section id="faq" className="scroll-mt-24">
            <h2 className="font-display text-2xl text-ink-900">Common questions</h2>
            <div className="mt-4 divide-y divide-cream-200 border-y border-slate-200">
              {doc.faq.map((item) => (
                <details key={item.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink-900">
                    {item.question}
                    <span
                      aria-hidden="true"
                      className="text-brand-600 transition group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-ink-700/70">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export function ContentPage({ slug: slugProp }: { slug?: string }) {
  const params = useParams();
  const slug = slugProp ?? params.slug ?? '';
  const doc = contentBySlug.get(slug);

  usePageMeta({ title: doc?.title ?? 'Not found', description: doc?.intro });

  if (!doc) {
    return <Navigate to="/not-found" replace />;
  }

  return (
    <article className="pb-10">
      <header className="page-hero px-6 py-10 text-cream-50 sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-brass-500/20 blur-[100px]"
        />
        <p className="eyebrow text-brass-300">{doc.eyebrow}</p>
        <h1 className="font-display mt-3 max-w-3xl text-3xl leading-tight sm:text-4xl">
          {doc.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-cream-100/70">{doc.intro}</p>
        {doc.updated && (
          <p className="mt-4 text-xs uppercase tracking-[0.14em] text-cream-100/40">
            Last updated {doc.updated}
          </p>
        )}
      </header>

      <div className="mt-10">
        <DocBody doc={doc} />
      </div>

      {slug === 'contact' && <ContactForm />}

      <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-brand-900 px-6 py-6 text-white">
        <div>
          <p className="font-display text-xl">Ready to find your lot?</p>
          <p className="text-sm text-brand-100">
            Thirty live auctions, all in Canadian dollars, all backed by buyer protection.
          </p>
        </div>
        <Link
          to="/search"
          className="inline-flex min-h-11 items-center rounded-lg bg-white px-5 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-50"
        >
          Browse auctions
        </Link>
      </footer>
    </article>
  );
}
