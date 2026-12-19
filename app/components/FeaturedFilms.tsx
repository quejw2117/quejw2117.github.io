"use client";

import Link from "next/link";
import { useRef } from "react";
import type { VideoCategory } from "../content/video-library";

const openerOrder = ["pet-light-ball", "root-volume-spray"];
const featuredOrder = [
  "glowing-wings",
  "tiktok-20261021-christmas-baking-molds",
  "beauty-fashion-20261103-beauty-03",
  "chanel-hand-cream-concept",
];

export default function FeaturedFilms({ categories }: { categories: VideoCategory[] }) {
  const activePlayer = useRef<HTMLVideoElement | null>(null);
  const videos = categories.flatMap(category => category.videos.map(video => ({ video, category })));
  const selectFilms = (ids: string[]) => ids.flatMap(id => videos.filter(item => item.video.id === id));
  const openers = selectFilms(openerOrder);
  const featured = selectFilms(featuredOrder);
  if (!openers.length && !featured.length) return null;
  return (
    <section className="featured-films" aria-labelledby="featured-films-title">
      <div className="featured-films__heading"><h3 id="featured-films-title">精选作品</h3></div>
      {openers.length > 0 && (
        <div className="featured-films__openers">
          {openers.map(({ video, category }) => (
            <figure className="featured-opener" key={video.id}>
              <video
                controls playsInline preload="none" width="720" height="1280"
                poster={video.poster} aria-label={video.title}
                onPlay={({ currentTarget }) => {
                  if (activePlayer.current !== currentTarget) activePlayer.current?.pause();
                  activePlayer.current = currentTarget;
                }}
              >
                {video.mobileSrc && (
                  <source media="(max-width: 768px), (hover: none) and (pointer: coarse)" src={video.mobileSrc} type="video/mp4" />
                )}
                <source src={video.src} type="video/mp4" />
              </video>
              <figcaption>
                <span>{category.title}</span>
                <h4>{video.title}</h4>
                <p>{video.subtitle}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      <div className="featured-films__grid">
        {featured.map(({ video, category }) => (
          <Link className="featured-film" prefetch={false} key={video.id} href={`/commerce/${category.slug}/#${video.id}`}>
            <img src={video.featuredPoster || video.poster} alt="" width="176" height="220" loading="lazy" decoding="async" />
            <span className="featured-film__copy"><span className="featured-film__category">{category.title}</span><strong>{video.title}</strong><span className="featured-film__action">查看作品 <span aria-hidden="true">↗</span></span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}
