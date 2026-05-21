-- ============================================================================
-- RLS policies for sanhaewon.com
-- ----------------------------------------------------------------------------
-- Q3 = Public read (sermons + library_items readable by anon)
-- Q4 = Admin email castcity78@gmail.com auto-promoted on signup
-- ============================================================================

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
-- Replace handle_new_user to auto-promote the configured admin email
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
-- profiles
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
