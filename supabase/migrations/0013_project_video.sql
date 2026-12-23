-- ---------------------------------------------------------------------------
-- Demo videos for projects, plus the Evora and Musa Driving Theory projects
--
-- Adds `projects.video_url`: a short silent clip that plays as the card's
-- thumbnail and opens the case study's gallery. Then adds the two projects and
-- puts the list in order: Evora, Musa Driving Theory, RabbitVerse, the rest.
--
-- The rows mirror features/projects/built-in.ts, which the site shows until
-- this has run. Their files ship with the site under public/work/.
--
-- Run order: after 0005_project_case_study.sql. Safe to re-run: the projects
-- are added, and the order changed, only while neither project exists.
-- ---------------------------------------------------------------------------

alter table public.projects
  add column if not exists video_url text;

do $seed$
declare
  new_id uuid;
begin
  if exists (
    select 1 from public.projects where slug in ('evora', 'musa-driving-theory')
  ) then
    return;
  end if;

  update public.projects as p
  set display_order = ranked.position
  from (
    select id,
           row_number() over (
             order by (slug = 'rabbitverse') desc, display_order, created_at desc
           ) + 1 as position
    from public.projects
  ) as ranked
  where p.id = ranked.id;

  /* --- Evora --- */

  insert into public.projects (
    slug, title, subtitle, description, category, technologies, features, year, role, live_demo_url, source_code_url, video_url, status, featured, display_order, about, highlights, challenge, solution, impact
  ) values (
    'evora',
    'Evora',
    'Fashion store and admin platform',
    'A complete online fashion store with the back office behind it: an immersive storefront, checkout, inventory, order management and an AI shopping assistant.',
    'Full Stack',
    array['Next.js', 'React', 'TypeScript', 'Express.js', 'PostgreSQL', 'Prisma', 'Tailwind CSS', 'GSAP', 'Framer Motion', 'Three.js', 'Playwright']::text[],
    '[{"icon":"sparkles","title":"Immersive storefront","description":"A hero slideshow and a clothes rail whose pieces turn to face you on hover."},{"icon":"shield","title":"Server-priced checkout","description":"Prices, totals and stock are always decided on the server, never in the browser."},{"icon":"database","title":"Stock that never oversells","description":"When two customers want the last item, only one checkout succeeds."},{"icon":"dashboard","title":"Full admin dashboard","description":"Orders, refunds, products, inventory, coupons, customers and an audit log."},{"icon":"message","title":"Shopping assistant","description":"Answers questions using the live catalog and the customer''s own orders."},{"icon":"workflow","title":"Reliable background jobs","description":"Emails and payment checks retry on their own and never block an order."}]'::jsonb,
    '2026',
    'Full Stack Developer',
    null,
    'https://github.com/alpharabbit9/Evora',
    '/work/evora/preview.mp4',
    'published',
    true,
    0,
    array['Evora is a dark-leaning fashion label and the demo store for CommerceCore, an e-commerce platform I built end to end. Shoppers browse, save, order and track their purchases. Behind it, an admin team runs the whole shop.', 'The Next.js storefront and admin talk to a separate Express API with a background worker, all over one PostgreSQL database. It is a finished build that has not launched as a live shop.']::text[],
    '[]'::jsonb,
    'Most online stores look alike, and the difficult parts stay hidden until something goes wrong: two people buying the last item, a payment that finishes after the browser closes, or an email that fails.',
    'I paired an editorial storefront with a strict backend. Stock is claimed atomically, repeated checkouts create one order, and payments are confirmed by the provider rather than by a browser redirect.',
    'The result is a store that feels alive and holds up under pressure, with automated tests covering checkout, payments, refunds and access control.'
  )
  returning id into new_id;

  insert into public.project_images (project_id, url, alt, display_order) values
    (new_id, '/work/evora/hero.webp', 'The Evora home page hero with a model walking in front of the word Heritage', 0),
    (new_id, '/work/evora/arrivals.webp', 'Recent Arrivals: jackets and hoodies hanging from a clothes rail', 1),
    (new_id, '/work/evora/dark-edit.webp', 'The Dark Edit: a grid of black leather jackets, boots and blazers', 2),
    (new_id, '/work/evora/shop.webp', 'The shop page with category filters beside the product grid', 3),
    (new_id, '/work/evora/product.webp', 'A product page for a leather biker jacket with size selection', 4),
    (new_id, '/work/evora/admin-overview.webp', 'The admin overview with sales figures, best sellers and latest orders', 5),
    (new_id, '/work/evora/admin-order.webp', 'An order in the admin dashboard with its status, items and history', 6),
    (new_id, '/work/evora/admin-inventory.webp', 'The admin inventory list with stock levels for every product size', 7);

  update public.projects
  set showcase_image_id = (
    select id from public.project_images
    where project_id = new_id and display_order = 0
  )
  where id = new_id;

  /* --- Musa Driving Theory --- */

  insert into public.projects (
    slug, title, subtitle, description, category, technologies, features, year, role, live_demo_url, source_code_url, video_url, status, featured, display_order, about, highlights, challenge, solution, impact
  ) values (
    'musa-driving-theory',
    'Musa Driving Theory',
    'Live class app for a UK driving school',
    'A client project for a UK driving school. Students join live video theory classes from their phone or a browser, while the school manages people, groups and attendance in one place.',
    'Client Project',
    array['Flutter', 'TypeScript', 'Node.js', 'Express.js', 'Next.js', 'PostgreSQL', 'Prisma', 'Redis', 'LiveKit', 'Docker', 'Firebase', 'Twilio']::text[],
    '[{"icon":"users","title":"One app, three roles","description":"Students, instructors and admins each see the tools they need."},{"icon":"globe","title":"Live video classes","description":"Video, chat and screen sharing, with class controls for the instructor."},{"icon":"lock","title":"Safe join codes","description":"A link or code opens the class, and the server checks every student who joins."},{"icon":"chart","title":"Automatic attendance","description":"Recorded from the time each student spent in the class."},{"icon":"dashboard","title":"School admin","description":"Approve registrations, manage groups and send announcements."},{"icon":"message","title":"Reminders","description":"Notifications for upcoming, changed and cancelled classes."}]'::jsonb,
    '2026',
    'Full Stack Developer',
    null,
    null,
    '/work/musa/preview.mp4',
    'published',
    true,
    1,
    array['I built this for the Musa Driving Theory Training Center, a UK school that teaches theory online. Students sign up with their mobile number, the school approves them, and a shared code or link takes them straight into class.', 'The mobile app is made with Flutter, with a Next.js website for anyone joining from a browser. An Express API decides who may enter each class, and LiveKit carries the video and sound.']::text[],
    '[]'::jsonb,
    'The school needed one place to run live lessons, approve students and know who actually attended, without asking learners to juggle several tools.',
    'One app adapts to each role. Every join is checked against the student''s account, group and class, and attendance comes from the video service''s own signed records.',
    'The app, API and website are built and being prepared for release, bringing sign-up, live teaching and attendance together in one system.'
  )
  returning id into new_id;

  insert into public.project_images (project_id, url, alt, display_order) values
    (new_id, '/work/musa/live-class.webp', 'A live class on two phones, one showing the speaker and one showing everyone in a grid', 0),
    (new_id, '/work/musa/student.webp', 'Student screens: home, a class and their profile', 1),
    (new_id, '/work/musa/class.webp', 'Joining a class: entering the code, the camera check and the class list', 2),
    (new_id, '/work/musa/screen-share.webp', 'An instructor sharing road sign slides with a student during class', 3),
    (new_id, '/work/musa/instructor.webp', 'Instructor screens: home, scheduling a class and starting it', 4),
    (new_id, '/work/musa/admin.webp', 'Admin screens: home, people and groups', 5),
    (new_id, '/work/musa/web-admin.webp', 'The school''s admin dashboard in a web browser', 6),
    (new_id, '/work/musa/website-join.webp', 'The website page where a student enters a class code', 7),
    (new_id, '/work/musa/website-camera-check.webp', 'The website''s camera and microphone check before a class', 8);

  update public.projects
  set showcase_image_id = (
    select id from public.project_images
    where project_id = new_id and display_order = 0
  )
  where id = new_id;
end
$seed$;

-- PostgREST caches the schema; this makes the new column visible at once.
notify pgrst, 'reload schema';
