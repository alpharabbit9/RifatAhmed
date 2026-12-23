"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Section links are absolute (`/#about`, not `#about`) so the navbar works
 * from every route: on the home page `SmoothScroll` recognises the same-path
 * fragment and scrolls to it, and from `/projects` the browser navigates home
 * and lands on the section.
 *
 * Two of these are real pages rather than fragments. Projects is the archive
 * of everything published, of which the home section shows only the featured
 * set; Achievements is the certificate wall, which lives entirely on its own
 * route and appears nowhere on the home page.
 */
const NAV_ITEMS = {
  left: [
    { label: "Home", href: "/#home" },
    { label: "About", href: "/#about" },
    { label: "Projects", href: "/projects" },
  ],
  right: [
    { label: "Experience", href: "/#experience" },
    { label: "Achievements", href: "/achievements" },
    { label: "Contact", href: "/#contact" },
  ],
};

/** Home-page section ids → the nav label they light up. Services has no link
 *  of its own, so nothing is underlined while it is on screen. */
const SECTION_LABELS: Record<string, string> = {
  home: "Home",
  about: "About",
  projects: "Projects",
  experience: "Experience",
  services: "",
  contact: "Contact",
};

/** The label of the section crossing the middle of the viewport. */
function useSectionLabel(enabled: boolean): string {
  const [label, setLabel] = useState("Home");

  useEffect(() => {
    if (!enabled) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setLabel(SECTION_LABELS[entry.target.id]);
        }
      },
      // Collapses the observed area to a thin band just above centre, so one
      // section owns it at a time however tall the sections are.
      { rootMargin: "-45% 0px -54% 0px" },
    );

    for (const id of Object.keys(SECTION_LABELS)) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [enabled]);

  return label;
}

/**
 * Which link is underlined, from the route. On the home page the sections
 * share one route, so `useSectionLabel` decides there instead. `/projects`
 * and `/projects/<slug>` both belong to Projects.
 */
function activeNavLabel(pathname: string): string {
  if (pathname.startsWith("/projects")) return "Projects";
  if (pathname.startsWith("/achievements")) return "Achievements";
  return "";
}

const BORDER = "rgba(248, 241, 231, 0.14)";

function NavLink({
  href,
  label,
  active = false,
}: {
  href: string;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn(
        "group relative flex items-center whitespace-nowrap font-sans text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors",
        active
          ? "text-foreground"
          : "text-[rgba(248,241,231,0.65)] hover:text-foreground",
      )}
    >
      {label}
      <span
        className={cn(
          "absolute -bottom-2 left-0 h-[2px] w-full origin-left bg-accent-display transition-transform duration-300 ease-out",
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
        )}
      />
    </Link>
  );
}

export function NotchNavbar({
  className,
  ...props
}: React.HTMLAttributes<HTMLElement> & { logo?: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const sectionLabel = useSectionLabel(isHome);
  const activeLabel = isHome ? sectionLabel : activeNavLabel(pathname);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsMobileMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMobileMenuOpen]);

  return (
    <>
      <a
        href="#content"
        className="fixed left-4 top-3 z-[60] -translate-y-20 rounded-full bg-foreground px-5 py-2.5 font-sans text-[13px] font-semibold text-background transition-transform focus-visible:translate-y-0"
      >
        Skip to content
      </a>

      <header
        className={cn("fixed inset-x-0 top-0 z-50 flex h-20 px-0", className)}
        {...props}
      >
        {/* Left side bar — flexible */}
        <div className="relative z-20 h-[52px] min-w-0 flex-1 bg-background">
          <svg
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
          >
            <line
              x1="0"
              y1="51.5"
              x2="100%"
              y2="51.5"
              stroke={BORDER}
              strokeWidth={1}
            />
          </svg>
        </div>

        {/* Notch container */}
        <div className="relative z-10 -ml-px flex h-20 shrink-0">
          {/* Left corner */}
          <div className="relative h-full w-[56px] shrink-0">
            <div
              className="absolute inset-0 bg-background"
              style={{ clipPath: "path('M0 0 H56 V80 C28 80 28 52 0 52 Z')" }}
            />
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 56 80"
            >
              <path
                d="M0 51.5 C28 51.5 28 79.5 56 79.5"
                fill="none"
                stroke={BORDER}
                strokeWidth={1}
              />
            </svg>
          </div>

          {/* Center content */}
          <div className="relative -ml-px h-full min-w-0 flex-1">
            <div className="absolute inset-0 bg-background">
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
              >
                <line
                  x1="0"
                  y1="79.5"
                  x2="100%"
                  y2="79.5"
                  stroke={BORDER}
                  strokeWidth={1}
                />
              </svg>
            </div>

            <div className="relative flex h-full w-full items-center justify-between px-3 pt-3 lg:px-10">
              {/* Desktop left nav */}
              <nav aria-label="Primary" className="hidden shrink-0 items-center gap-7 lg:flex xl:gap-9">
                {NAV_ITEMS.left.map((item) => (
                  <NavLink
                    key={item.label}
                    {...item}
                    active={item.label === activeLabel}
                  />
                ))}
              </nav>

              {/* Mobile menu button */}
              <button
                ref={menuButtonRef}
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-full text-foreground-muted transition-colors hover:text-foreground ring-brand lg:hidden"
                onClick={() => setIsMobileMenuOpen((v) => !v)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>

              {/* Logo */}
              <div className="mx-2 flex shrink-0 justify-center lg:mx-5">
                {props.logo || (
                  <Link
                    href="/#home"
                    className="group relative flex items-center justify-center"
                  >
                    <Image
                      src="/images/logo.png"
                      alt="Rifat Ahmed"
                      width={38}
                      height={38}
                      className="h-9 w-9 object-contain transition-transform group-hover:scale-105"
                      priority
                    />
                  </Link>
                )}
              </div>

              {/* Desktop right nav */}
              <nav aria-label="Secondary" className="hidden shrink-0 items-center gap-7 lg:flex xl:gap-9">
                {NAV_ITEMS.right.map((item) => (
                  <NavLink
                    key={item.label}
                    {...item}
                    active={item.label === activeLabel}
                  />
                ))}
              </nav>

              {/* Mobile spacer to balance the menu button */}
              <div aria-hidden className="h-11 w-11 lg:hidden" />
            </div>
          </div>

          {/* Right corner */}
          <div className="relative -ml-px h-full w-[56px] shrink-0">
            <div
              className="absolute inset-0 bg-background"
              style={{ clipPath: "path('M0 0 H56 V52 C28 52 28 80 0 80 Z')" }}
            />
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 56 80"
            >
              <path
                d="M0 79.5 C28 79.5 28 51.5 56 51.5"
                fill="none"
                stroke={BORDER}
                strokeWidth={1}
              />
            </svg>
          </div>
        </div>

        {/* Right side bar — flexible */}
        <div className="relative z-20 -ml-px h-[52px] min-w-0 flex-1 bg-background">
          <svg
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
          >
            <line
              x1="0"
              y1="51.5"
              x2="100%"
              y2="51.5"
              stroke={BORDER}
              strokeWidth={1}
            />
          </svg>
        </div>
      </header>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-20 z-40 border-b border-border-light bg-background p-4 shadow-lg lg:hidden"
          >
            <nav aria-label="Menu" className="flex flex-col gap-1">
              {[...NAV_ITEMS.left, ...NAV_ITEMS.right].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-3.5 font-sans text-sm font-medium uppercase tracking-[0.08em]",
                    "transition-colors hover:bg-surface-elevated hover:text-foreground",
                    item.label === activeLabel
                      ? "bg-accent-soft text-foreground"
                      : "text-foreground-muted",
                  )}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip-link target: the navbar opens every page, so what follows it is
          the content. */}
      <span id="content" tabIndex={-1} className="outline-none" />
    </>
  );
}
