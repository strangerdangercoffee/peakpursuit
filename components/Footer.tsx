import Link from "next/link";
import { GOOGLE_REVIEWS_URL, TRIPADVISOR_URL } from "@/lib/contact";
import Logo from "@/components/Logo";
import { ALL_TREKS } from "@/data/treks";
import { trekHref } from "@/lib/treks";

const FOOTER_TREKS: [string, string][] = [
  ["ebc", "Everest Base Camp"],
  ["3passes", "Three High Passes"],
  ["amadablam", "Ama Dablam BC"],
  ["gokyo", "Gokyo Lakes & Ri"],
  ["lobuche", "Lobuche Peak"],
];
/** A trek's own page once it has one, otherwise its card on /treks. */
const hrefFor = (id: string) => {
  const t = ALL_TREKS.find((x) => x.id === id);
  return t ? trekHref(t) : `/treks?trek=${id}`;
};

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container-default">
        <div className="footer-grid">
          <div>
            <span className="footer-logo">
              <Logo variant="signature" tone="light" size={44} />
            </span>
            <p className="footer-desc">
              Himalayan Guiding, With Care. A Nepali-owned and operated trekking company
              in Kathmandu, running private and small-group treks planned around you.
            </p>
            {/* Only links that go somewhere: Google now, Tripadvisor once TRIPADVISOR_URL is set. */}
            <div className="footer-social">
              <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" aria-label="Peak Pursuit on Google">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21.35 11.1H12v3.2h5.35c-.5 2.4-2.6 3.9-5.35 3.9a6.2 6.2 0 1 1 0-12.4c1.5 0 2.9.55 3.95 1.5l2.4-2.4A9.6 9.6 0 0 0 12 2.4a9.6 9.6 0 1 0 0 19.2c5.5 0 9.5-3.9 9.5-9.4 0-.4-.05-.75-.15-1.1z" />
                </svg>
              </a>
              {TRIPADVISOR_URL && (
                <a href={TRIPADVISOR_URL} target="_blank" rel="noopener noreferrer" aria-label="Peak Pursuit on Tripadvisor">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <circle cx="7" cy="13" r="4" />
                    <circle cx="17" cy="13" r="4" />
                    <circle cx="7" cy="13" r="1.2" fill="currentColor" />
                    <circle cx="17" cy="13" r="1.2" fill="currentColor" />
                    <path d="M3 8.5c2.5-2 5.6-3 9-3s6.5 1 9 3" />
                  </svg>
                </a>
              )}
            </div>
          </div>
          <div>
            <div className="footer-heading">Treks</div>
            <ul className="footer-links">
              {FOOTER_TREKS.map(([id, label]) => (
                <li key={id}><Link href={hrefFor(id)}>{label}</Link></li>
              ))}
              <li><Link href="/treks">View All Treks →</Link></li>
            </ul>
          </div>
          <div>
            <div className="footer-heading">Company</div>
            <ul className="footer-links">
              <li><Link href="/about">About Us</Link></li>
              <li><Link href="/prepare">Prepare for Your Trek</Link></li>
              <li><a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer">Google Reviews</a></li>
              <li><Link href="/admin">Guide Portal</Link></li>
            </ul>
          </div>
          <div>
            <div className="footer-heading">Contact &amp; Book</div>
            <ul className="footer-links" style={{ marginBottom: "1.5rem" }}>
              <li><a href="mailto:support@peakpursuitnepal.com">support@peakpursuitnepal.com</a></li>
              <li><a href="tel:+9779851173143">+977 985-1173143</a></li>
              <li><a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer">Thamel, Kathmandu, Nepal</a></li>
            </ul>
            <Link
              href="/book"
              className="btn btn-primary"
              style={{ width: "100%", justifyContent: "center", marginBottom: "0.75rem" }}
            >
              Book a Trek
            </Link>
            <a
              href="https://wa.me/9779851173143"
              className="btn btn-outline-amber"
              style={{ width: "100%", justifyContent: "center" }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
              </svg>
              WhatsApp Us
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Peak Pursuit Trekking · Kathmandu, Nepal</span>
          <span style={{ display: "flex", gap: "1.5rem" }}>
            <Link href="/privacy" style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.82rem" }}>Privacy Policy</Link>
            <Link href="/terms" style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.82rem" }}>Terms</Link>
            <Link href="/cancellation" style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.82rem" }}>Cancellation</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
