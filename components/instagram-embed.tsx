"use client";
import { useEffect, useState } from "react";
import clsx from "clsx";

interface InstagramEmbedProps {
  postUrl: string;
  className?: string;
  showLink?: boolean; // whether to show direct link in caption
}

export function InstagramEmbed({ postUrl, className, showLink = true }: InstagramEmbedProps) {
  const [caption, setCaption] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch(`/api/instagram?url=${encodeURIComponent(postUrl)}`);
        const data = await res.json();
        if (cancelled) return;
        if (data.error) {
          setError(data.error);
        } else {
          setCaption(data.caption);
          setFallback(Boolean(data.fallback));
        }
      } catch (e: any) {
        if (!cancelled) setError(e?.message || 'Unknown error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [postUrl]);

  return (
    <figure className={clsx("max-w-md min-w-[24rem]", className, "mt-12")}>
      <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-white">
        <iframe
          src={`${postUrl}embed`}
          width="400"
          height="480"
          frameBorder={0}
          scrolling="no"
          allowTransparency
          loading="lazy"
          style={{ border: 'none', width: '100%', display: 'block' }}
          title="Instagram Post"
        ></iframe>
      </div>
      <figcaption className="mt-4 text-center text-xs md:text-sm text-gray-700 px-2 space-y-1">
        {loading && <span className="animate-pulse text-gray-400">Bijschrift laden…</span>}
        {!loading && error && (
          <span className="text-red-600">Kon bijschrift niet laden.</span>
        )}
        {!loading && !error && (
          <>
            {showLink && (
              <p>
                <a
                  href={postUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-pink-600 hover:text-pink-700 font-medium hover:underline"
                >
                  Bekijk op Instagram
                </a>
              </p>
            )}
          </>
        )}
      </figcaption>
    </figure>
  );
}
