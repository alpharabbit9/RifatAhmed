"use client";

/**
 * The picture at the top of a project card.
 *
 * With a `video`, it behaves like a video thumbnail: the screenshot shows
 * first, then the silent clip plays over it whenever the card is on screen,
 * with a "Demo" tag, the time left and a progress line. Only cards on screen
 * play, and nothing is downloaded before then.
 *
 * It does not start by itself for visitors who prefer reduced motion or have
 * data saving on; the pause/play button still works for them. That button is a
 * sibling of the card's link, never inside it.
 */

import * as React from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { ImageOff, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

function prefersLessData(): boolean {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return connection?.saveData ?? false;
}

function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function Placeholder() {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-2.5"
      style={{
        backgroundImage:
          "radial-gradient(90% 90% at 70% 10%, color-mix(in srgb, var(--primary) 32%, transparent) 0%, transparent 70%)",
      }}
    >
      <ImageOff
        aria-hidden
        className="h-6 w-6 text-accent-text"
        strokeWidth={1.4}
      />
      <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground-subtle">
        Screenshot coming soon
      </p>
    </div>
  );
}

export function ProjectThumbnail({
  src,
  alt,
  video,
  title,
}: {
  src: string | null;
  alt: string;
  video?: string;
  /** Names the pause/play button. */
  title: string;
}) {
  const reduce = useReducedMotion() ?? false;
  const frameRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const timeRef = React.useRef<HTMLSpanElement>(null);
  const progressRef = React.useRef<HTMLSpanElement>(null);

  const [imageFailed, setImageFailed] = React.useState(false);
  const [videoFailed, setVideoFailed] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const [started, setStarted] = React.useState(false);
  /** The visitor's own choice, which outranks autoplay from then on. */
  const choice = React.useRef<"play" | "pause" | null>(null);

  const hasVideo = Boolean(video) && !videoFailed;

  React.useEffect(() => {
    const frame = frameRef.current;
    const clip = videoRef.current;
    if (!hasVideo || !frame || !clip) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const auto = !reduce && !prefersLessData();
        const wanted = choice.current ? choice.current === "play" : auto;

        if (entry.isIntersecting && wanted) {
          // Rejected when the browser blocks autoplay; the screenshot stays.
          clip.play().catch(() => {});
        } else {
          clip.pause();
        }
      },
      { threshold: 0.5 },
    );

    observer.observe(frame);
    return () => observer.disconnect();
  }, [hasVideo, reduce]);

  const onTimeUpdate = () => {
    const clip = videoRef.current;
    if (!clip || !clip.duration) return;
    // Written straight to the DOM: this fires several times a second.
    if (timeRef.current) {
      timeRef.current.textContent = formatTime(clip.duration - clip.currentTime);
    }
    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${clip.currentTime / clip.duration})`;
    }
  };

  const toggle = () => {
    const clip = videoRef.current;
    if (!clip) return;
    if (clip.paused) {
      choice.current = "play";
      clip.play().catch(() => {});
    } else {
      choice.current = "pause";
      clip.pause();
    }
  };

  return (
    <div
      ref={frameRef}
      className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[13px] bg-[#0B0A0A]"
    >
      {src && !imageFailed ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
          className={cn(
            "object-contain object-center transition-[transform,opacity] duration-700 ease-out",
            started ? "opacity-0" : "group-hover/card:scale-[1.03]",
          )}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <Placeholder />
      )}

      {hasVideo && (
        <>
          <video
            ref={videoRef}
            src={video}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden
            tabIndex={-1}
            onPlaying={() => {
              setStarted(true);
              setPlaying(true);
            }}
            onPause={() => setPlaying(false)}
            onTimeUpdate={onTimeUpdate}
            onError={() => {
              setStarted(false);
              setVideoFailed(true);
            }}
            className={cn(
              "absolute inset-0 h-full w-full object-contain transition-opacity duration-500",
              started ? "opacity-100" : "opacity-0",
            )}
          />

          <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/80 px-2.5 py-1 font-sans text-[11px] font-semibold text-foreground">
            <Play aria-hidden className="h-2.5 w-2.5 fill-current" />
            Demo
          </span>

          <span
            ref={timeRef}
            aria-hidden
            className={cn(
              "pointer-events-none absolute bottom-3 left-3 rounded-[5px] bg-black/80 px-1.5 py-0.5",
              "font-sans text-[11px] font-semibold tabular-nums text-foreground",
              !started && "invisible",
            )}
          />

          {/* Above the card's stretched link, so it is its own target. */}
          <button
            type="button"
            onClick={toggle}
            aria-label={`${playing ? "Pause" : "Play"} the ${title} demo`}
            className="ring-brand absolute bottom-0.5 right-0.5 z-20 flex h-11 w-11 items-center justify-center rounded-full"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/80 text-foreground transition-colors duration-200 hover:bg-primary">
              {playing ? (
                <Pause aria-hidden className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play aria-hidden className="h-3.5 w-3.5 translate-x-px fill-current" />
              )}
            </span>
          </button>

          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15"
          >
            <span
              ref={progressRef}
              className="block h-full origin-left scale-x-0 bg-accent-display"
            />
          </span>
        </>
      )}
    </div>
  );
}
