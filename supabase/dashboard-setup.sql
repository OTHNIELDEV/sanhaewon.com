-- ============================================================================
-- sanhaewon.com — one-shot DB setup for the Supabase Dashboard SQL Editor
-- ============================================================================
-- Combines:
--   20260518000001_initial_schema.sql
--   20260518000002_rls_policies.sql
--
-- HOW TO RUN:
--   1. Open https://supabase.com/dashboard/project/njxpcxllmcfmwzdbejpd/sql/new
--   2. Paste this entire file.
--   3. Click "Run".
--   4. Expect "Success. No rows returned".
--
-- Safe to re-run: tables use plain CREATE TABLE, so a second run errors on
-- "already exists" — that is expected if the schema is already applied.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- profiles: extends auth.users with app-specific fields
-- ----------------------------------------------------------------------------
create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    username text unique not null,
    name text not null,
    role text not null default 'user' check (role in ('user', 'admin')),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index profiles_username_idx on public.profiles (username);

-- ----------------------------------------------------------------------------
-- sermons: pastor archive videos (seeded from StorageService SEED_SERMONS)
-- ----------------------------------------------------------------------------
create table public.sermons (
    id bigserial primary key,
    title text not null,
    date text not null,                  -- format: "YYYY.MM"
    scripture text not null,
    summary text,
    video_id text not null,              -- YouTube ID
    year int not null,
    category text,
    book text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index sermons_date_desc_idx on public.sermons (date desc);
create index sermons_book_idx on public.sermons (book);
create index sermons_category_idx on public.sermons (category);
create index sermons_year_idx on public.sermons (year);

-- ----------------------------------------------------------------------------
-- library_items: caleb library content (unified static + user-created)
-- Replaces window.CALEB_LIBRARY_2_DATA + caleb_lib_{created,updated,deleted}
-- ----------------------------------------------------------------------------
create table public.library_items (
    id uuid primary key default gen_random_uuid(),
    legacy_id text unique,               -- original ID from caleb_data_2.js
    category text not null,
    sub_category text,
    title text not null,
    content text,
    video_link text,
    wr_2 text,
    wr_4 text,
    source text not null default 'user' check (source in ('static', 'user')),
    created_by uuid references public.profiles(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index library_items_category_idx on public.library_items (category);
create index library_items_subcategory_idx on public.library_items (sub_category);
create index library_items_created_at_desc_idx on public.library_items (created_at desc);
create index library_items_legacy_id_idx on public.library_items (legacy_id);

-- Full-text search across title/content (Korean — uses simple config)
create index library_items_search_idx on public.library_items
    using gin (to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(content, '')));

-- ----------------------------------------------------------------------------
-- watch_history: per-user view history with resume position
-- ----------------------------------------------------------------------------
create table public.watch_history (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.profiles(id) on delete cascade,
    content_id text not null,            -- sermon.id (as text) or library_items.id
    content_type text not null check (content_type in ('sermon', 'caleb_library')),
    title text not null,
    watched_at timestamptz not null default now(),
    last_position int not null default 0,
    duration int,
    completed boolean not null default false,
    unique (user_id, content_id, content_type)
);

create index watch_history_user_watched_desc_idx
    on public.watch_history (user_id, watched_at desc);

-- ----------------------------------------------------------------------------
-- updated_at trigger
-- ----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
    for each row execute function public.touch_updated_at();
create trigger sermons_touch before update on public.sermons
    for each row execute function public.touch_updated_at();
create trigger library_items_touch before update on public.library_items
    for each row execute function public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- is_admin() helper — used by every admin-gated policy
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
    select coalesce(
        (select role = 'admin' from public.profiles where id = auth.uid()),
        false
    );
$$;

-- ----------------------------------------------------------------------------
-- profile auto-creation on signup — auto-promotes the configured admin email
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
    v_role text;
begin
    v_role := case
        when new.email = 'castcity78@gmail.com' then 'admin'
        else 'user'
    end;

    insert into public.profiles (id, username, name, role)
    values (
        new.id,
        coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
        coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
        v_role
    );
    return new;
end;
$$;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Prevent self role escalation
-- ----------------------------------------------------------------------------
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
as $$
begin
    if old.role is distinct from new.role and not public.is_admin() then
        raise exception 'Only admins can change roles';
    end if;
    return new;
end;
$$;

create trigger profiles_prevent_role_change
    before update on public.profiles
    for each row execute function public.prevent_role_change();

-- ============================================================================
-- profiles — self/admin read, self update, admin all
-- ============================================================================
alter table public.profiles enable row level security;

create policy "profiles_self_or_admin_read"
    on public.profiles for select
    using (id = auth.uid() or public.is_admin());

create policy "profiles_self_update"
    on public.profiles for update
    using (id = auth.uid())
    with check (id = auth.uid());

create policy "profiles_admin_all"
    on public.profiles for all
    using (public.is_admin())
    with check (public.is_admin());

-- ============================================================================
-- sermons — public read, admin write
-- ============================================================================
alter table public.sermons enable row level security;

create policy "sermons_public_read"
    on public.sermons for select
    using (true);

create policy "sermons_admin_write"
    on public.sermons for all
    using (public.is_admin())
    with check (public.is_admin());

-- ============================================================================
-- library_items — public read, admin write
-- ============================================================================
alter table public.library_items enable row level security;

create policy "library_public_read"
    on public.library_items for select
    using (true);

create policy "library_admin_write"
    on public.library_items for all
    using (public.is_admin())
    with check (public.is_admin());

-- ============================================================================
-- watch_history — owner only (admins do NOT see other users' history)
-- ============================================================================
alter table public.watch_history enable row level security;

create policy "history_owner_all"
    on public.watch_history for all
    using (user_id = auth.uid())
    with check (user_id = auth.uid());
