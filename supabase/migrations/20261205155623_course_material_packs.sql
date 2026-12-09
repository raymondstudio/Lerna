alter table public.courses
  add constraint courses_id_user_id_unique unique (id, user_id);

create table public.course_material_packs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null,
  title text not null check (length(trim(title)) between 1 and 200),
  content text not null,
  sources jsonb not null default '[]'::jsonb,
  research_note text,
  created_at timestamptz not null default now(),
  constraint course_material_packs_course_owner_fkey
    foreign key (course_id, user_id)
    references public.courses (id, user_id)
    on delete cascade,
  constraint course_material_packs_sources_check
    check (jsonb_typeof(sources) = 'array' and jsonb_array_length(sources) > 0),
  constraint course_material_packs_content_check
    check (length(trim(content)) between 500 and 60000)
);

create index course_material_packs_owner_course_created_idx
  on public.course_material_packs (user_id, course_id, created_at desc);

alter table public.course_material_packs enable row level security;
revoke all on table public.course_material_packs from public, anon, authenticated;
grant select, insert, delete on table public.course_material_packs to service_role;