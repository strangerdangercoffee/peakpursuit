import Link from "next/link";
import "./legal.css";

const PAGES = [
  { href: "/privacy", label: "Privacy policy" },
  { href: "/terms", label: "Terms" },
  { href: "/cancellation", label: "Cancellation" },
] as const;

export default function LegalDoc({
  title,
  href,
  children,
}: {
  title: string;
  href: (typeof PAGES)[number]["href"];
  children: React.ReactNode;
}) {
  return (
    <article className="legal">
      <div className="legal-inner">
        <h1 className="display-md">{title}</h1>
        <p className="legal-updated">Updated 18 December 2026</p>
        {children}
        <nav className="legal-related" aria-label="Policies">
          {PAGES.map((p) => (
            <Link key={p.href} href={p.href} aria-current={p.href === href ? "page" : undefined}>
              {p.label}
            </Link>
          ))}
        </nav>
      </div>
    </article>
  );
}
