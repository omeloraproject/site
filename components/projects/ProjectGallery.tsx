"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { ProjectPhoto } from "@/lib/projects";

/**
 * Project photos. One main photo at its own proportions, with a row of thumbnails
 * underneath when there is more than one. No photos renders nothing.
 */
export function ProjectGallery({ photos, title }: { photos: ProjectPhoto[]; title: string }) {
  const [index, setIndex] = useState(0);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  if (photos.length === 0) return null;
  const current = photos[Math.min(index, photos.length - 1)];
  const many = photos.length > 1;

  // Arrow keys move between thumbnails, like a toolbar.
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const jump = e.key === "Home" ? 0 : e.key === "End" ? photos.length - 1 : null;
    if (!step && jump === null) return;
    e.preventDefault();
    const next = jump ?? (index + step + photos.length) % photos.length;
    setIndex(next);
    thumbs.current[next]?.focus();
  }

  return (
    <figure className="pp-gallery">
      <div className="pp-gallery-main">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={current.id}
          src={current.src}
          alt={many ? `${title}, photo ${index + 1} of ${photos.length}` : title}
          width={current.width ?? undefined}
          height={current.height ?? undefined}
          decoding="async"
        />
      </div>
      {many && (
        <div className="pp-gallery-thumbs" role="toolbar" aria-label="Project photos" onKeyDown={onKey}>
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              ref={(el) => {
                thumbs.current[i] = el;
              }}
              type="button"
              className="pp-gallery-thumb"
              aria-label={`Show photo ${i + 1} of ${photos.length}`}
              aria-pressed={i === index}
              tabIndex={i === index ? 0 : -1}
              onClick={() => setIndex(i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.thumb} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}
