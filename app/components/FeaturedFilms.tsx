import Link from "next/link";
import type { VideoCategory } from "../content/video-library";

const featuredOrder = ["tiktok-20261021-christmas-baking-molds", "beauty-fashion-20261103-beauty-03", "chanel-hand-cream-concept"];

export default function FeaturedFilms({ categories }: { categories: VideoCategory[] }) {
  const opener = categories.flatMap(category => category.videos).find(video => video.id === "glowing-wings");
  const videos = categories.flatMap(category => category.videos.filter(video => video.featured).map(video => ({ video, category })));
  const featured = featuredOrder.flatMap(id => videos.filter(item => item.video.id === id));
  if (!opener && !featured.length) return null;
  return (
    <section className="featured-films" aria-labelledby="featured-films-title">
      <div className="featured-films__heading"><h3 id="featured-films-title">精选作品</h3></div>
      <div className={opener ? "featured-films__with-opener" : undefined}>
      {opener && (
        <figure className="featured-opener">
          <video controls playsInline preload="none" width="720" height="1280"
            poster={opener.poster} src={opener.src} aria-label={opener.title} />
          <figcaption>
            <span>开场短片</span>
            <h4>{opener.title}</h4>
            <p>{opener.subtitle}</p>
          </figcaption>
        </figure>
      )}
      <div className="featured-films__grid">
        {featured.map(({ video, category }) => (
          <Link className="featured-film" prefetch={false} key={video.id} href={`/commerce/${category.slug}/#${video.id}`}>
            <img src={video.featuredPoster || video.poster} alt="" width="176" height="220" loading="lazy" decoding="async" />
            <span className="featured-film__copy"><span className="featured-film__category">{category.title}</span><strong>{video.title}</strong><span className="featured-film__action">查看作品 <span aria-hidden="true">↗</span></span></span>
          </Link>
        ))}
      </div>
      </div>
    </section>
  );
}
