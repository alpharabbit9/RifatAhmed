/**
 * Demo videos and slide decks, by project slug.
 *
 * These files ship with the site under `public/work/<folder>/`, so they are
 * listed here rather than in the database: the same project gets them whether
 * its row comes from Supabase or from `built-in.ts`, and no migration is
 * involved. A project without an entry simply shows neither.
 *
 * To add one: put `demo.mp4`, `preview.mp4` and `slides/NN-name.webp` (16:9)
 * in its folder, then describe them below.
 */

export interface ProjectDemo {
  /** The full film, with sound. */
  src: string;
  /** Length as shown to visitors, e.g. "2:07". */
  duration: string;
}

export interface ProjectSlide {
  src: string;
  /** The slide's own headline: its caption, and its alt text. */
  title: string;
}

export interface ProjectMedia {
  /** Short silent loop for the card; a `video_url` on the row wins over it. */
  preview: string;
  demo: ProjectDemo;
  slides: ProjectSlide[];
}

function deck(folder: string, slides: [file: string, title: string][]): ProjectSlide[] {
  return slides.map(([file, title], index) => ({
    src: `/work/${folder}/slides/${String(index + 1).padStart(2, "0")}-${file}.webp`,
    title,
  }));
}

const PROJECT_MEDIA: Record<string, ProjectMedia> = {
  evora: {
    preview: "/work/evora/preview.mp4",
    demo: { src: "/work/evora/demo.mp4", duration: "3:16" },
    slides: deck("evora", [
      ["cover", "CommerceCore: how a complete online store works"],
      ["what-it-is", "A shop in front, a back office behind"],
      ["storefront", "The shop window"],
      ["customer-journey", "Five steps from browsing to the doorstep"],
      ["admin", "The back office"],
      ["architecture", "How the pieces fit together"],
      ["modular-monolith", "One building, eighteen rooms"],
      ["trust-the-server", "The browser asks, the server decides"],
      ["placing-an-order", "Placing an order is all or nothing"],
      ["last-jacket", "Two shoppers, one last jacket"],
      ["payments", "A redirect is not a receipt"],
      ["order-lifecycle", "Every order follows the same map"],
      ["background-jobs", "If email is down, the order still stands"],
      ["assistant", "An assistant that looks things up"],
      ["data-model", "What the database remembers"],
      ["security", "Three locks on every private page"],
      ["proof", "Tested where it could go wrong"],
      ["close", "Built end to end"],
    ]),
  },
  "musa-driving-theory": {
    preview: "/work/musa/preview.mp4",
    demo: { src: "/work/musa/demo.mp4", duration: "3:44" },
    slides: deck("musa", [
      ["cover", "Live theory classes for a UK driving school"],
      ["one-app-three-roles", "One app. Your role decides what you see."],
      ["student-journey", "From a phone number to a seat in class"],
      ["instructors", "Instructors run the whole class from a phone"],
      ["admins", "The school controls who gets in"],
      ["website", "No app installed? The same class opens in a browser."],
      ["light-and-dark", "Pearl by day, obsidian by night"],
      ["architecture", "How the pieces connect"],
      ["sign-in", "Signing in with a phone number, and no password"],
      ["join-check", "A code opens the page. The server decides who walks in."],
      ["room-guard", "A valid ticket isn't enough, so a guard checks again"],
      ["attendance", "Attendance comes from time in the room"],
      ["notifications", "The class and its alert are saved together"],
      ["decisions", "Five choices, and what each one replaced"],
      ["results", "150 test users joined within three seconds"],
    ]),
  },
  rabbitverse: {
    preview: "/work/rabbitverse/preview.mp4",
    demo: { src: "/work/rabbitverse/demo.mp4", duration: "2:07" },
    slides: deck("rabbitverse", [
      ["cover", "Rabbit Verse: one app for projects, workouts, money and mood"],
      ["the-idea", "Four parts of life, one place"],
      ["dashboard", "The dashboard shows today at a glance"],
      ["one-sentence", "Type one sentence. It becomes three entries."],
      ["four-sections", "Each section does its own job well"],
      ["ai-planner", "Describe an idea and get a plan"],
      ["system-map", "The whole system on one page"],
      ["page-load", "What happens when you open it"],
      ["ai-logging", "The AI suggests. You decide what is saved."],
      ["safety-nets", "Four limits protect one shared AI key"],
      ["life-score", "How the Life Score is worked out"],
      ["database", "21 tables, grouped by what they hold"],
      ["privacy", "Your entries stay yours, even if the code slips"],
      ["time", "One moment can be two different days"],
      ["design", "A calm look, with a companion you choose"],
      ["quality", "Every change is checked before it counts"],
      ["closing", "See your life. Not just live it."],
    ]),
  },
};

export function getProjectMedia(slug: string): ProjectMedia | undefined {
  return Object.hasOwn(PROJECT_MEDIA, slug) ? PROJECT_MEDIA[slug] : undefined;
}
