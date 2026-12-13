-- =========================================================
-- Saad Zubair Portfolio — database schema
-- =========================================================

-- ---------- 1. Site content (all text & settings) ----------
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- 2. Projects ----------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tag text not null default 'PERSONAL PROJECT',
  description text not null default '',
  tech text[] not null default '{}',
  live_url text,
  github_url text,
  accent text not null default '#095AFA',
  images text[] not null default '{}',
  visible boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- 3. Skills (3D keyboard keys) ----------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Frontend',
  description text not null default '',
  color text not null default '#095AFA',
  ink text not null default '#FFFFFF',
  glyph text not null default '',
  sort int not null default 0
);

-- ---------- 4. Education (degree, intermediate, matric) ----------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  level text not null,
  title text not null default '',
  institute text not null default '',
  city text not null default '',
  years text not null default '',
  grade text not null default '',
  status text not null default '',
  certificate_url text,
  sort int not null default 0
);

-- ---------- 5. Certificates ----------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  institute text not null default '',
  year text not null default '',
  file_url text,
  featured boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- 6. Services ----------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  features text[] not null default '{}',
  color text not null default '#3B82F6',
  color2 text not null default '#22D3EE',
  image_url text,
  sort int not null default 0
);

-- ---------- 7. Messages (contact form inbox) ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  need text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- =========================================================
-- Security (Row Level Security)
-- =========================================================
alter table public.site_content enable row level security;
alter table public.projects     enable row level security;
alter table public.skills       enable row level security;
alter table public.education    enable row level security;
alter table public.certificates enable row level security;
alter table public.services     enable row level security;
alter table public.messages     enable row level security;

create policy "public read site_content" on public.site_content for select to anon, authenticated using (true);
create policy "public read skills"       on public.skills       for select to anon, authenticated using (true);
create policy "public read education"    on public.education    for select to anon, authenticated using (true);
create policy "public read certificates" on public.certificates for select to anon, authenticated using (true);
create policy "public read services"     on public.services     for select to anon, authenticated using (true);
create policy "public read projects"     on public.projects     for select to anon, authenticated
  using (visible = true or (select auth.uid()) is not null);

create policy "admin all site_content" on public.site_content for all to authenticated using (true) with check (true);
create policy "admin all projects"     on public.projects     for all to authenticated using (true) with check (true);
create policy "admin all skills"       on public.skills       for all to authenticated using (true) with check (true);
create policy "admin all education"    on public.education    for all to authenticated using (true) with check (true);
create policy "admin all certificates" on public.certificates for all to authenticated using (true) with check (true);
create policy "admin all services"     on public.services     for all to authenticated using (true) with check (true);

create policy "anyone send message"   on public.messages for insert to anon, authenticated with check (true);
create policy "admin read messages"   on public.messages for select to authenticated using (true);
create policy "admin update messages" on public.messages for update to authenticated using (true) with check (true);
create policy "admin delete messages" on public.messages for delete to authenticated using (true);

-- =========================================================
-- Storage: public bucket "media" for images, audio, PDFs
-- =========================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "admin upload media" on storage.objects for insert to authenticated with check (bucket_id = 'media');
create policy "admin update media" on storage.objects for update to authenticated using (bucket_id = 'media');
create policy "admin delete media" on storage.objects for delete to authenticated using (bucket_id = 'media');

-- =========================================================
-- Starting data (you can change all of it from the admin)
-- =========================================================
insert into public.skills (name, category, description, color, ink, glyph, sort) values
('HTML5','Frontend','Semantic, accessible page structure.','#E34F26','#FFFFFF','H5',1),
('CSS3','Frontend','Layouts, animations and responsive styling.','#1572B6','#FFFFFF','C3',2),
('JavaScript','Frontend','Interactive UI logic and DOM work.','#F7DF1E','#1A1A1A','JS',3),
('React','Frontend','Component-based apps with hooks and state.','#61DAFB','#06202A','⚛',4),
('UI/UX','Design','Clean, user-friendly interface design.','#EC4899','#FFFFFF','UX',5),
('Python','Backend','Backend logic, scripts and automation.','#3776AB','#FFD43B','Py',6),
('FastAPI','Backend','Fast Python APIs with automatic docs.','#009688','#FFFFFF','⚡',7),
('Node.js','Backend','JavaScript on the server.','#339933','#FFFFFF','Nd',8),
('REST API','Backend','Designing and connecting clean API endpoints.','#0EA5E9','#FFFFFF','{ }',9),
('npm','Tools','Packages and project scripts.','#CB3837','#FFFFFF','np',10),
('Supabase','Database','Postgres database, auth and storage.','#3ECF8E','#06281A','Sb',11),
('MongoDB','Database','Flexible NoSQL document database.','#47A248','#FFFFFF','Mg',12),
('Figma','Design','Wireframes and UI mockups before code.','#A259FF','#FFFFFF','Fg',13),
('Canva','Design','Quick graphics, posts and visuals.','#00C4CC','#FFFFFF','Cv',14),
('Git','Tools','Version control on every project.','#F05032','#FFFFFF','Gt',15),
('GitHub','Tools','Code hosting, collaboration and deploys.','#6E7681','#FFFFFF','GH',16),
('VS Code','Tools','My everyday code editor.','#007ACC','#FFFFFF','VS',17);

insert into public.projects (name, tag, description, tech, live_url, accent, sort) values
('Saad Mobile Shop','CLIENT PROJECT','A phone store for new and used iPhones and Android phones, with a secure admin panel for products, orders, pre-orders and live order tracking.','{React,FastAPI,Supabase,Vercel}','https://saad-mobile-shop.vercel.app','#3B82F6',1),
('CityPulse AI','IN PROGRESS','Smart-city traffic intelligence for Islamabad: live traffic map, analytics, congestion prediction, route intelligence and a virtual traffic lab.','{React,TypeScript,FastAPI,Leaflet,Three.js,PostgreSQL}',null,'#22D3EE',2),
('Kashmir Mall','IN PROGRESS','An immersive 3D clothing store for men, women and kids, with a walk-in showroom and avatar try-on, plus a full admin panel.','{React,Supabase,Three.js}',null,'#F5B451',3),
('SkyCast','PERSONAL PROJECT','A weather app with live search, hourly and 7-day forecasts, sunrise and sunset, air quality and backgrounds that change with the weather.','{HTML,CSS,JavaScript,"Weather API"}',null,'#38BDF8',4);

insert into public.services (title, description, features, color, color2, sort) values
('Business Websites','Fast, modern websites that turn visitors into customers.','{"Responsive on every screen","SEO-friendly structure","Contact & WhatsApp forms","Fast, secure hosting"}','#3B82F6','#22D3EE',1),
('E-commerce Stores','Online shops with products, cart, orders and an admin panel.','{"Product & stock management","Cart and order flow","Order tracking for buyers","Admin dashboard"}','#10B981','#84CC16',2),
('Web Apps & Dashboards','Custom tools with logins, data and real-time features.','{"Login & user roles","REST APIs (FastAPI / Node)","Supabase or MongoDB","Charts & analytics"}','#A855F7','#EC4899',3),
('UI/UX Design','Clean Figma designs you can see and approve before coding.','{Wireframes,"High-fidelity mockups","Clickable prototypes","Design systems"}','#F59E0B','#EF4444',4);

insert into public.education (level, title, status, sort) values
('degree','BS Software Engineering','Graduated',1),
('intermediate','','',2),
('matric','','',3);

insert into public.site_content (key, value) values
('hero', '{"badge":"Available for work","showBadge":true,"name":"Saad Zubair","smallLine":"SOFTWARE DEVELOPER · UI DESIGNER","typingPrefix":"I build","typingWords":["websites.","web apps.","UI designs.","React apps."],"orbit":["React","HTML","CSS","JavaScript","Python","Node.js","UI/UX","SE Graduate"]}'),
('about', '{"heading":"A developer who *designs*, a designer who *codes*.","paragraph":"I''m Saad Zubair, a software developer. I build fast, professional websites and web apps — from business sites to online stores — and make sure they look great on every device.","resumeUrl":null,"showResume":true}'),
('intro', '{"mode":"audio","fileUrl":null,"captions":[]}'),
('branding', '{"logoText":"SZ","logoColor":"#095AFA","logoUrl":null,"curtain":"glass","curtainImage":null,"curtainDim":45,"blur":18,"curtainLabel":"SAAD ZUBAIR","curtainLogo":true,"darkPrimary":"#095AFA","lightPrimary":"#0024CB","faviconUrl":null}'),
('contact', '{"whatsapp":"","email":"","linkedin":"","instagram":"","emailAlerts":true}'),
('seo', '{"title":"Saad Zubair — Software Developer","description":"I build fast, professional websites and web apps for businesses.","shareImage":null}'),
('courses', '["Object-Oriented Programming","Data Structures","Database Systems","Web Engineering","Software Design & Architecture","Software Requirements"]'),
('steps', '[{"title":"Discuss","text":"A quick call or WhatsApp chat to understand your goals and budget."},{"title":"Design","text":"A Figma mockup of your site that you review and approve."},{"title":"Develop","text":"I build it, test it on every screen and share progress."},{"title":"Launch","text":"Your site goes live on your domain, with help after launch."}]'),
('sections', '{"hero":true,"about":true,"education":true,"skills":true,"projects":true,"services":true,"contact":true}')
on conflict (key) do nothing;