"use client";

/**
 * The project's presentation: one large slide, prev/next, a strip of every
 * slide, and a full-screen view of the same thing.
 *
 * Only the current slide and its two neighbours are loaded at full size, so a
 * deck of eighteen costs a visitor three pictures until they page through it.
 *
 * ← / → and a sideways swipe move between slides. The full-screen view is a
 * native modal `<dialog>`, which brings its own focus trap and Escape.
 */

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  ACCENT_BORDER,
  BORDER_FRAME,
  BORDER_SUBTLE,
} from "@/features/projects/detail/tokens";
import type { ProjectSlide } from "@/features/projects/media";

/** Sideways travel, in px, that counts as a swipe rather than a tap. */
const SWIPE = 40;

function RoundButton({
  label,
  className,
  ...props
}: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "ring-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
        "border border-[rgba(248,241,231,0.22)] bg-background text-foreground",
        "transition-colors duration-300 hover:border-primary hover:bg-primary",
        "disabled:pointer-events-none disabled:opacity-35",
        className,
      )}
      {...props}
    />
  );
}

/** The stacked slides: neighbours sit underneath at zero opacity, preloaded. */
function SlideStage({
  slides,
  index,
  sizes,
}: {
  slides: ProjectSlide[];
  index: number;
  sizes: string;
}) {
  return slides.map((slide, position) =>
    Math.abs(position - index) > 1 ? null : (
      <Image
        key={slide.src}
        src={slide.src}
        alt={position === index ? slide.title : ""}
        aria-hidden={position !== index}
        fill
        sizes={sizes}
        draggable={false}
        className={cn(
          "select-none object-contain transition-opacity duration-300",
          position === index ? "opacity-100" : "opacity-0",
        )}
      />
    ),
  );
}

export function ProjectSlides({
  slides,
  title,
  className,
}: {
  slides: ProjectSlide[];
  title: string;
  className?: string;
}) {
  const reduce = useReducedMotion() ?? false;
  const [index, setIndex] = React.useState(0);
  const [open, setOpen] = React.useState(false);
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const stripRef = React.useRef<HTMLUListElement>(null);
  const touchStart = React.useRef<{ x: number; y: number } | null>(null);

  const last = slides.length - 1;
  const step = (delta: number) =>
    setIndex((current) => Math.min(last, Math.max(0, current + delta)));

  // Scrolls the strip only: `scrollIntoView` could move the page as well.
  React.useEffect(() => {
    const strip = stripRef.current;
    const item = strip?.children[index] as HTMLElement | undefined;
    if (!strip || !item) return;
    strip.scrollTo({
      left: item.offsetLeft - (strip.clientWidth - item.clientWidth) / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [index, reduce]);

  // Hold the page still behind the full-screen view, without the shift that
  // losing the scrollbar would cause.
  React.useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const { overflow, paddingRight } = root.style;
    const gutter = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (gutter > 0) root.style.paddingRight = `${gutter}px`;
    return () => {
      root.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
    };
  }, [open]);

  if (slides.length === 0) return null;

  const enlarge = () => {
    dialogRef.current?.showModal();
    setOpen(true);
  };

  // Shared by the page and the dialog, which is a child of the same element.
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  };

  const swipe = {
    onTouchStart: (event: React.TouchEvent) => {
      const touch = event.touches[0];
      touchStart.current =
        event.touches.length === 1
          ? { x: touch.clientX, y: touch.clientY }
          : null;
    },
    onTouchEnd: (event: React.TouchEvent) => {
      const start = touchStart.current;
      touchStart.current = null;
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.x;
      const dy = event.changedTouches[0].clientY - start.y;
      if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) {
        step(dx > 0 ? -1 : 1);
      }
    },
  };

  const previous = (
    <RoundButton
      label="Previous slide"
      disabled={index === 0}
      onClick={() => step(-1)}
    >
      <ChevronLeft aria-hidden className="h-5 w-5" strokeWidth={2} />
    </RoundButton>
  );
  const next = (
    <RoundButton
      label="Next slide"
      disabled={index === last}
      onClick={() => step(1)}
    >
      <ChevronRight aria-hidden className="h-5 w-5" strokeWidth={2} />
    </RoundButton>
  );
  const counter = (
    <span className="shrink-0 font-sans text-[13px] tabular-nums text-foreground-subtle">
      {index + 1} / {slides.length}
    </span>
  );

  return (
    <section
      aria-label={`${title} in slides`}
      className={className}
      onKeyDown={onKeyDown}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 className="font-display text-[clamp(1.9rem,3.6vw,3.2rem)] text-foreground">
          {title} in slides
        </h2>
        <p className="max-w-[44ch] font-sans text-[15.5px] leading-[1.6] text-foreground-muted">
          What it does first, then how it works. {slides.length} slides, no
          technical background needed for the first few.
        </p>
      </div>

      <div
        className="group/stage relative mt-[clamp(18px,2vw,28px)] overflow-hidden rounded-[18px] border bg-[#0B0A0A]"
        style={{ borderColor: BORDER_FRAME }}
      >
        <button
          type="button"
          onClick={enlarge}
          aria-label={`View slide ${index + 1} full screen`}
          className="relative block aspect-video w-full cursor-zoom-in focus-visible:-outline-offset-4"
          {...swipe}
        >
          <SlideStage
            slides={slides}
            index={index}
            sizes="(max-width: 1600px) 94vw, 1500px"
          />
          <span
            aria-hidden
            className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/80 text-foreground transition-colors duration-300 group-hover/stage:bg-primary"
          >
            <Maximize2 className="h-4 w-4" strokeWidth={2} />
          </span>
        </button>
      </div>

      <div className="mt-4 flex items-center gap-3">
        {previous}
        {next}
        <p
          aria-live="polite"
          className="min-w-0 flex-1 pl-1 font-sans text-[15px] font-medium leading-[1.4] text-foreground sm:text-[16px]"
        >
          {slides[index].title}
        </p>
        {counter}
      </div>

      <ul
        ref={stripRef}
        className="relative mt-4 flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, position) => {
          const active = position === index;
          return (
            <li key={slide.src} className="w-[112px] shrink-0 sm:w-[140px]">
              <button
                type="button"
                onClick={() => setIndex(position)}
                aria-label={`Slide ${position + 1}: ${slide.title}`}
                aria-current={active ? "true" : undefined}
                className="relative block aspect-video w-full overflow-hidden rounded-[8px] border-2 focus-visible:-outline-offset-2"
                style={{ borderColor: active ? ACCENT_BORDER : BORDER_SUBTLE }}
              >
                <Image
                  src={slide.src}
                  alt=""
                  fill
                  sizes="140px"
                  className={cn(
                    "object-cover transition-opacity duration-300",
                    active ? "opacity-100" : "opacity-55 hover:opacity-90",
                  )}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={`${title} slides, full screen`}
        data-lenis-prevent
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-background text-foreground backdrop:bg-background"
      >
        {open && (
          <div className="flex h-full flex-col gap-3 p-3 sm:p-5">
            <div className="relative min-h-0 flex-1" {...swipe}>
              <SlideStage slides={slides} index={index} sizes="100vw" />
            </div>
            <div className="flex items-center gap-3">
              {previous}
              {next}
              <p className="min-w-0 flex-1 truncate pl-1 font-sans text-[15px] font-medium">
                {slides[index].title}
              </p>
              {counter}
              <RoundButton
                label="Close full screen"
                onClick={() => dialogRef.current?.close()}
              >
                <X aria-hidden className="h-5 w-5" strokeWidth={2} />
              </RoundButton>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
