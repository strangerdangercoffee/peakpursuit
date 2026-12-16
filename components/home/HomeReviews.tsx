import { Stars } from "@/components/Icon";
import type { Review, Reviews } from "@/lib/googleReviews";

/**
 * "What trekkers say" on the homepage. With live Google data, each review carries the
 * reviewer's photo, name and profile link, plus a link to the review on Google Maps, as
 * Google's display rules ask. Long reviews are cut off visually, with the link to read the rest.
 */
function Byline({ r, large }: { r: Review; large?: boolean }) {
  const name = r.profileUrl ? (
    <a href={r.profileUrl} target="_blank" rel="noopener noreferrer" className="rv-name">{r.name}</a>
  ) : (
    <span className="rv-name">{r.name}</span>
  );
  return (
    <figcaption className={`rv-by${large ? " rv-by-lg" : ""}`}>
      {r.photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={r.photoUrl} alt="" width={large ? 44 : 36} height={large ? 44 : 36} loading="lazy" referrerPolicy="no-referrer" className="rv-avatar" />
      ) : (
        <span className="rv-avatar rv-avatar-initial" aria-hidden="true">{r.name.charAt(0)}</span>
      )}
      <span className="rv-meta">
        {name}
        {(r.when || r.reviewUrl) && (
          <span className="rv-when">
            {r.reviewUrl ? (
              <a href={r.reviewUrl} target="_blank" rel="noopener noreferrer">
                {r.when ? `${r.when} on ` : "Read on "}
                <span translate="no" className="rv-gm">Google Maps</span>
              </a>
            ) : (
              r.when
            )}
            {r.translated && <> · Translated by Google</>}
          </span>
        )}
      </span>
    </figcaption>
  );
}

export default function HomeReviews({ data }: { data: Reviews }) {
  const { featured, rest } = data;
  const list = rest.slice(0, 4);
  return (
    <section className="section home-reviews" id="reviews" aria-labelledby="reviews-title">
      <div className="container-default">
        <div className="home-reviews-head">
          <h2 className="display-md" id="reviews-title">What trekkers say</h2>
          <a href={data.mapsUrl} target="_blank" rel="noopener noreferrer" className="home-reviews-rating">
            <Stars count={Math.round(Number(data.score))} />
            <span>
              <strong>{data.score}</strong> on <span translate="no" className="rv-gm">Google Maps</span> from {data.count} reviews
            </span>
          </a>
        </div>

        <div className="home-reviews-grid">
          {featured && (
            <figure className="home-review-featured">
              <blockquote>
                <p className="rv-text rv-text-lg">&ldquo;{featured.text}&rdquo;</p>
              </blockquote>
              <Byline r={featured} large />
            </figure>
          )}
          {list.length > 0 && (
            <ul className="home-review-list">
              {list.map((r) => (
                <li key={r.name + r.text.slice(0, 20)}>
                  <figure>
                    <blockquote>
                      <p className="rv-text">&ldquo;{r.text}&rdquo;</p>
                    </blockquote>
                    <Byline r={r} />
                  </figure>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="home-reviews-foot">
          {data.fromGoogle && (
            <p className="home-reviews-source">
              Reviews from <span translate="no" className="rv-gm">Google Maps</span>, in Google&apos;s &ldquo;most relevant&rdquo; order.
            </p>
          )}
          <a href={data.mapsUrl} target="_blank" rel="noopener noreferrer" className="home-reviews-more">
            Read all {data.count} reviews on <span translate="no" className="rv-gm">Google Maps</span>
          </a>
        </div>
      </div>
    </section>
  );
}
