-- ============================================================================
-- sanhaewon.com initial schema
-- ============================================================================
-- Creates: profiles, sermons, library_items, watch_history
-- RLS policies are applied in a separate migration after auth decisions.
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
-- profile auto-creation on signup
-- Maps auth.users → public.profiles. Username defaults to email local-part;
-- callers can override via raw_user_meta_data.username at signup.
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
    insert into public.profiles (id, username, name, role)
    values (
        new.id,
        coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
        coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
        'user'
    );
    return new;
end;
$$;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();
