import Link from 'next/link';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { pageMetadata } from '@/lib/seo';
import { articleSchema, faqSchema } from '@/lib/schema';
import { articles, getArticle, type ArticleBlock } from '@/content/articles';
import { getService, serviceHref } from '@/config/services';
import { Breadcrumbs, Eyebrow, FaqList, JsonLd, KnockMark, Arrow } from '@/components/ui';
import { CtaBand } from '@/components/sections';

export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  return pageMetadata({ title: a.title, description: a.description, path: `/resources/${a.slug}`, type: 'article', publishedTime: a.published, modifiedTime: a.updated });
}

/** Renders text with [label](href) links: internal paths use Next links, external ones open in a new tab. */
function Rich({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const [, label, href] = m;
    parts.push(
      href.startsWith('/') ? (
        <Link key={m.index} href={href} className="link">
          {label}
        </Link>
      ) : (
        <a key={m.index} href={href} className="link" target="_blank" rel="noopener">
          {label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ),
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function Block({ b }: { b: ArticleBlock }) {
  switch (b.type) {
    case 'p':
      return (
        <p className="mt-5">
          <Rich text={b.text} />
        </p>
      );
    case 'answer':
      return (
        <p className="mt-5 border-l-2 border-ink bg-paper p-5 font-bold leading-relaxed">
          <span className="sr-only">Short answer: </span>
          <Rich text={b.text} />
        </p>
      );
    case 'h2':
      return <h2 className="mt-14 text-[1.9rem]">{b.text}</h2>;
    case 'list':
      return (
        <ul className="mt-5 space-y-2.5">
          {b.items.map((it) => (
            <li key={it} className="flex gap-3">
              <span aria-hidden="true" className="mt-[0.85rem] h-[2px] w-3 flex-none bg-current opacity-50" />
              <span>
                <Rich text={it} />
              </span>
            </li>
          ))}
        </ul>
      );
    case 'note':
      return (
        <aside className="my-8 flex gap-4 border-l-2 border-brass bg-paper p-5 text-[1rem]">
          <KnockMark className="mt-1 h-4 w-auto flex-none text-brass" />
          <p>
            <Rich text={b.text} />
          </p>
        </aside>
      );
    case 'compare':
      return (
        <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Comparison table (scrolls horizontally)">
          <table className="data-table min-w-[36rem] text-[0.98rem]">
            <thead>
              <tr>
                {b.headers.map((h, i) => (
                  <th key={i} scope="col">
                    {h || <span className="sr-only">Aspect</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r) => (
                <tr key={r[0]}>
                  <th scope="row" className="font-bold">
                    {r[0]}
                  </th>
                  <td>{r[1]}</td>
                  <td>{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  const path = `/resources/${a.slug}`;
  // Closest guides first: most shared services, then newest. Keeps the advice section a connected network.
  const overlap = (x: (typeof articles)[number]) => x.related.filter((r) => a.related.includes(r)).length;
  const more = articles
    .filter((x) => x.slug !== a.slug)
    .sort((x, y) => overlap(y) - overlap(x) || (y.updated ?? y.published).localeCompare(x.updated ?? x.published))
    .slice(0, 4);
  return (
    <>
      <JsonLd
        data={articleSchema({ title: a.title, description: a.description, path, published: a.published, updated: a.updated, about: a.about, mentions: a.mentions, citations: a.sources })}
      />
      {a.faqs?.length ? <JsonLd data={faqSchema(a.faqs)} /> : null}
      <article>
        <header className="border-b border-line">
          <div className="wrap pt-8 pb-14">
            <Breadcrumbs items={[{ name: 'Advice & resources', path: '/resources' }, { name: a.title, path }]} />
            <div className="mt-10 max-w-4xl">
              <Eyebrow>{a.topic}</Eyebrow>
              <h1 className="mt-5 text-[2.4rem] leading-[1.08] sm:text-[3.2rem]">{a.title}</h1>
              <p className="mt-5 text-[1.2rem] text-muted">{a.summary}</p>
              <p className="mt-5 text-[0.95rem] text-muted">
                By {`Knock Twice Security Systems`} · <time dateTime={a.published}>{fmt(a.published)}</time> · {a.readingMinutes} min read
              </p>
            </div>
          </div>
        </header>
        <div className="wrap grid gap-14 py-16 lg:grid-cols-[minmax(0,42rem)_1fr]">
          <div className="text-[1.08rem] leading-[1.75]">
            {a.body.map((b, i) => (
              <Block key={i} b={b} />
            ))}
            {a.faqs?.length ? (
              <section aria-labelledby="article-faq" className="mt-14">
                <h2 id="article-faq" className="text-[1.9rem]">
                  Common questions
                </h2>
                <div className="mt-6">
                  <FaqList items={a.faqs} />
                </div>
              </section>
            ) : null}
            {a.sources?.length ? (
              <section aria-labelledby="article-sources" className="mt-12 text-[0.98rem]">
                <h2 id="article-sources" className="font-sans text-[0.85rem] font-bold uppercase tracking-[0.16em] text-muted">
                  Sources and further reading
                </h2>
                <ul className="mt-4 space-y-2">
                  {a.sources.map((src) => (
                    <li key={src.url}>
                      <a href={src.url} className="link" target="_blank" rel="noopener">
                        {src.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <p className="mt-12 border-t border-line pt-6 text-[0.95rem] text-muted">
              This article is general information, not advice for your specific equipment or home. Always follow the manufacturer’s instructions.
            </p>
          </div>
          <aside className="space-y-10 lg:pt-4">
            <div className="border-t-2 border-ink pt-5">
              <h2 className="font-sans text-[0.85rem] font-bold uppercase tracking-[0.16em] text-muted">Related services</h2>
              <ul className="mt-4 space-y-3">
                {a.related.map((r) => {
                  const s = getService(r);
                  return s ? (
                    <li key={r}>
                      <Link href={serviceHref(s.slug)} className="group inline-flex items-center gap-2 font-bold hover:text-brass-deep">
                        {s.name} <Arrow className="transition-transform group-hover:translate-x-1" />
                      </Link>
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
            <div className="border-t border-line pt-5">
              <h2 className="font-sans text-[0.85rem] font-bold uppercase tracking-[0.16em] text-muted">More advice</h2>
              <ul className="mt-4 space-y-3">
                {more.map((m) => (
                  <li key={m.slug}>
                    <Link href={`/resources/${m.slug}`} className="link">
                      {m.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </article>
      <CtaBand />
    </>
  );
}
