import Link from "next/link";
import {
  PAGE_BODY,
  PAGES,
  type SeoPageId,
  absoluteUrl,
  breadcrumbJsonLd,
  personJsonLd,
  organizationJsonLd,
  websiteJsonLd,
  profilePageJsonLd,
} from "@/app/lib/seo";

interface SeoContentProps {
  page: SeoPageId;
  /** Extra JSON-LD objects for this page */
  extraJsonLd?: Record<string, unknown>[];
}

/**
 * Server-rendered, crawlable copy for OS-style client pages.
 * Visually minimal so the desktop UI stays primary; fully available to crawlers and screen readers.
 */
export function SeoContent({ page, extraJsonLd = [] }: SeoContentProps) {
  const body = PAGE_BODY[page];
  const meta = PAGES[page];

  const graphs: Record<string, unknown>[] = [
    websiteJsonLd(),
    personJsonLd(),
    organizationJsonLd(),
    breadcrumbJsonLd(page),
    ...extraJsonLd,
  ];
  if (page === "about") {
    graphs.push(profilePageJsonLd());
  }

  const nav = (Object.keys(PAGES) as SeoPageId[]).filter(
    (id) => PAGES[id].index && id !== "home"
  );

  return (
    <section
      aria-label="Portfolio summary for search engines and accessibility"
      className="seo-content"
      data-seo-page={page}
    >
      {graphs.map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
        />
      ))}

      <header>
        <p>
          <Link href="/">{PAGES.home.title.split("|")[0].trim()}</Link>
          {page !== "home" && (
            <>
              {" / "}
              <span>{meta.title.split("—")[0].trim().split("|")[0].trim()}</span>
            </>
          )}
        </p>
        <h1>{body.h1}</h1>
      </header>

      {body.paragraphs.map((text, i) => (
        <p key={i}>{text}</p>
      ))}

      {body.bullets && body.bullets.length > 0 && (
        <ul>
          {body.bullets.map((item) => (
            <li key={item}>
              {item.startsWith("http") ? (
                <a href={item} rel="noopener noreferrer">
                  {item}
                </a>
              ) : item.includes("https://") ? (
                (() => {
                  const parts = item.split(" — ");
                  if (parts.length === 2 && parts[1].startsWith("http")) {
                    return (
                      <>
                        {parts[0]} —{" "}
                        <a href={parts[1]} rel="noopener noreferrer">
                          {parts[1]}
                        </a>
                      </>
                    );
                  }
                  return item;
                })()
              ) : (
                item
              )}
            </li>
          ))}
        </ul>
      )}

      <nav aria-label="Site sections">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          {nav.map((id) => (
            <li key={id}>
              <Link href={PAGES[id].path}>{id.charAt(0).toUpperCase() + id.slice(1)}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <footer>
        <p>
          <a href={absoluteUrl("/")}>{meta.path === "/" ? "srza.ir" : absoluteUrl(meta.path)}</a>
          {" · "}
          <a href="mailto:sobhan.rasoulzadeh.asl@gmail.com">Email</a>
          {" · "}
          <a href="https://github.com/Sobhan-SRZA" rel="noopener noreferrer">
            GitHub
          </a>
        </p>
      </footer>
    </section>
  );
}
