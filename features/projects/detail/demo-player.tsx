"use client";

/**
 * The full demo film in the case study's main frame.
 *
 * Nothing is downloaded until the visitor presses play; then it starts from
 * the beginning with sound and the browser's own controls. That is the
 * difference from a card's preview clip, which loops silently by itself.
 */

import * as React from "react";
import Image from "next/image";
import { Play } from "lucide-react";

export function DemoPlayer({
  src,
  poster,
  label,
  duration,
  onError,
}: {
  src: string;
  poster: string;
  label: string;
  duration: string;
  onError: () => void;
}) {
  const [started, setStarted] = React.useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  // The play button unmounts, so the keyboard moves on to the video itself.
  React.useEffect(() => {
    if (started) videoRef.current?.focus({ preventScroll: true });
  }, [started]);

  if (started) {
    return (
      <video
        ref={videoRef}
        src={src}
        aria-label={label}
        autoPlay
        controls
        playsInline
        onError={onError}
        className="h-full w-full object-contain"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setStarted(true)}
      aria-label={`Play ${label}, ${duration}, with sound`}
      className="group/play absolute inset-0 focus-visible:-outline-offset-4"
    >
      {poster && (
        <Image
          src={poster}
          alt=""
          fill
          priority
          sizes="(max-width: 1024px) 94vw, 56vw"
          className="object-contain"
        />
      )}
      <span aria-hidden className="absolute inset-0 bg-black/35 transition-colors duration-300 group-hover/play:bg-black/20" />
      <span
        aria-hidden
        className="absolute left-1/2 top-1/2 inline-flex h-14 -translate-x-1/2 -translate-y-1/2 items-center gap-3 whitespace-nowrap rounded-full bg-primary pl-5 pr-6 font-sans text-[15px] font-semibold text-primary-foreground transition-colors duration-300 group-hover/play:bg-primary-hover"
      >
        <Play className="h-4 w-4 fill-current" />
        Watch the demo
        <span className="font-medium tabular-nums opacity-75">{duration}</span>
      </span>
    </button>
  );
}
