/**
 * Evora and the Musa Driving Theory app, as rows.
 *
 * `supabase/migrations/0013_project_video.sql` inserts these same two projects,
 * and adds the `video_url` column their thumbnails need. Migrations here are
 * run by hand, so until that one has been, the public pages lead with these
 * copies. Once the column exists the database is the only source: editing,
 * reordering or deleting either project in /admin behaves normally.
 */

import type { ProjectImageRow, ProjectRow } from "@/features/projects/types";

function images(
  project: string,
  shots: [file: string, alt: string][],
): ProjectImageRow[] {
  return shots.map(([file, alt], position) => ({
    id: `${project}-${position}`,
    project_id: project,
    url: `/work/${project}/${file}.webp`,
    storage_path: null,
    alt,
    display_order: position,
  }));
}

export const BUILT_IN_PROJECTS: ProjectRow[] = [
  {
    id: "evora",
    slug: "evora",
    title: "Evora",
    subtitle: "Fashion store and admin platform",
    description:
      "A complete online fashion store with the back office behind it: an immersive storefront, checkout, inventory, order management and an AI shopping assistant.",
    category: "Full Stack",
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Express.js",
      "PostgreSQL",
      "Prisma",
      "Tailwind CSS",
      "GSAP",
      "Framer Motion",
      "Three.js",
      "Playwright",
    ],
    features: [
      {
        icon: "sparkles",
        title: "Immersive storefront",
        description:
          "A hero slideshow and a clothes rail whose pieces turn to face you on hover.",
      },
      {
        icon: "shield",
        title: "Server-priced checkout",
        description:
          "Prices, totals and stock are always decided on the server, never in the browser.",
      },
      {
        icon: "database",
        title: "Stock that never oversells",
        description:
          "When two customers want the last item, only one checkout succeeds.",
      },
      {
        icon: "dashboard",
        title: "Full admin dashboard",
        description:
          "Orders, refunds, products, inventory, coupons, customers and an audit log.",
      },
      {
        icon: "message",
        title: "Shopping assistant",
        description:
          "Answers questions using the live catalog and the customer's own orders.",
      },
      {
        icon: "workflow",
        title: "Reliable background jobs",
        description:
          "Emails and payment checks retry on their own and never block an order.",
      },
    ],
    year: "2026",
    role: "Full Stack Developer",
    live_demo_url: null,
    source_code_url: "https://github.com/alpharabbit9/Evora",
    status: "published",
    featured: true,
    display_order: 0,
    showcase_image_id: "evora-0",
    video_url: "/work/evora/preview.mp4",
    images: images("evora", [
      ["hero", "The Evora home page hero with a model walking in front of the word Heritage"],
      ["arrivals", "Recent Arrivals: jackets and hoodies hanging from a clothes rail"],
      ["dark-edit", "The Dark Edit: a grid of black leather jackets, boots and blazers"],
      ["shop", "The shop page with category filters beside the product grid"],
      ["product", "A product page for a leather biker jacket with size selection"],
      ["admin-overview", "The admin overview with sales figures, best sellers and latest orders"],
      ["admin-order", "An order in the admin dashboard with its status, items and history"],
      ["admin-inventory", "The admin inventory list with stock levels for every product size"],
    ]),
    about: [
      "Evora is a dark-leaning fashion label and the demo store for CommerceCore, an e-commerce platform I built end to end. Shoppers browse, save, order and track their purchases. Behind it, an admin team runs the whole shop.",
      "The Next.js storefront and admin talk to a separate Express API with a background worker, all over one PostgreSQL database. It is a finished build that has not launched as a live shop.",
    ],
    highlights: [],
    challenge:
      "Most online stores look alike, and the difficult parts stay hidden until something goes wrong: two people buying the last item, a payment that finishes after the browser closes, or an email that fails.",
    solution:
      "I paired an editorial storefront with a strict backend. Stock is claimed atomically, repeated checkouts create one order, and payments are confirmed by the provider rather than by a browser redirect.",
    impact:
      "The result is a store that feels alive and holds up under pressure, with automated tests covering checkout, payments, refunds and access control.",
  },
  {
    id: "musa",
    slug: "musa-driving-theory",
    title: "Musa Driving Theory",
    subtitle: "Live class app for a UK driving school",
    description:
      "A client project for a UK driving school. Students join live video theory classes from their phone or a browser, while the school manages people, groups and attendance in one place.",
    category: "Client Project",
    technologies: [
      "Flutter",
      "TypeScript",
      "Node.js",
      "Express.js",
      "Next.js",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "LiveKit",
      "Docker",
      "Firebase",
      "Twilio",
    ],
    features: [
      {
        icon: "users",
        title: "One app, three roles",
        description:
          "Students, instructors and admins each see the tools they need.",
      },
      {
        icon: "globe",
        title: "Live video classes",
        description:
          "Video, chat and screen sharing, with class controls for the instructor.",
      },
      {
        icon: "lock",
        title: "Safe join codes",
        description:
          "A link or code opens the class, and the server checks every student who joins.",
      },
      {
        icon: "chart",
        title: "Automatic attendance",
        description: "Recorded from the time each student spent in the class.",
      },
      {
        icon: "dashboard",
        title: "School admin",
        description:
          "Approve registrations, manage groups and send announcements.",
      },
      {
        icon: "message",
        title: "Reminders",
        description: "Notifications for upcoming, changed and cancelled classes.",
      },
    ],
    year: "2026",
    role: "Full Stack Developer",
    live_demo_url: null,
    source_code_url: null,
    status: "published",
    featured: true,
    display_order: 1,
    showcase_image_id: "musa-0",
    video_url: "/work/musa/preview.mp4",
    images: images("musa", [
      ["live-class", "A live class on two phones, one showing the speaker and one showing everyone in a grid"],
      ["student", "Student screens: home, a class and their profile"],
      ["class", "Joining a class: entering the code, the camera check and the class list"],
      ["screen-share", "An instructor sharing road sign slides with a student during class"],
      ["instructor", "Instructor screens: home, scheduling a class and starting it"],
      ["admin", "Admin screens: home, people and groups"],
      ["web-admin", "The school's admin dashboard in a web browser"],
      ["website-join", "The website page where a student enters a class code"],
      ["website-camera-check", "The website's camera and microphone check before a class"],
    ]),
    about: [
      "I built this for the Musa Driving Theory Training Center, a UK school that teaches theory online. Students sign up with their mobile number, the school approves them, and a shared code or link takes them straight into class.",
      "The mobile app is made with Flutter, with a Next.js website for anyone joining from a browser. An Express API decides who may enter each class, and LiveKit carries the video and sound.",
    ],
    highlights: [],
    challenge:
      "The school needed one place to run live lessons, approve students and know who actually attended, without asking learners to juggle several tools.",
    solution:
      "One app adapts to each role. Every join is checked against the student's account, group and class, and attendance comes from the video service's own signed records.",
    impact:
      "The app, API and website are built and being prepared for release, bringing sign-up, live teaching and attendance together in one system.",
  },
];

export function getBuiltInProject(slug: string): ProjectRow | null {
  return BUILT_IN_PROJECTS.find((project) => project.slug === slug) ?? null;
}

/** Same order the migration sets: these two, RabbitVerse, then the rest. */
export function withBuiltInProjects(
  raw: unknown[],
  normalise: (row: unknown) => ProjectRow,
): ProjectRow[] {
  const rows = raw.map(normalise);
  const migrated =
    raw.length === 0 || "video_url" in (raw[0] as Record<string, unknown>);
  if (migrated) return rows;

  const isThird = (row: ProjectRow) => row.slug === "rabbitverse";
  return [
    ...BUILT_IN_PROJECTS,
    ...rows.filter(isThird),
    ...rows.filter((row) => !isThird(row)),
  ];
}
