create schema if not exists private;

alter table public.site_settings
  add column if not exists hero_description text not null default 'اختر القسم المناسب، استمع للنطق الصحيح، ثم كرر الكلمة خطوة بخطوة.',
  add column if not exists footer_text text not null default 'برنامج تخاطب متخصص — إعداد وإشراف أ/ سارة أيمن علي إسماعيل',
  add column if not exists admin_launcher_hidden boolean not null default false;

insert into public.site_settings (id)
values ('main')
on conflict (id) do nothing;

create or replace function private.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  admin_count int;
begin
  select count(*) into admin_count
  from public.user_roles
  where role = 'admin'::public.app_role;

  if admin_count = 0 then
    insert into public.user_roles (user_id, role)
    values (new.id, 'admin')
    on conflict do nothing;

    insert into public.site_settings (id, admin_launcher_hidden)
    values ('main', true)
    on conflict (id)
    do update set admin_launcher_hidden = true, updated_at = now();
  else
    insert into public.user_roles (user_id, role)
    values (new.id, 'user')
    on conflict do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_assign_role on auth.users;
create trigger on_auth_user_created_assign_role
after insert on auth.users
for each row
execute function private.handle_new_user();

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
on public.categories
for all
to public
using (private.has_role(auth.uid(), 'admin'::public.app_role))
with check (private.has_role(auth.uid(), 'admin'::public.app_role));

drop policy if exists "Anyone can view visible categories" on public.categories;
create policy "Anyone can view visible categories"
on public.categories
for select
to public
using ((visible = true) or private.has_role(auth.uid(), 'admin'::public.app_role));

drop policy if exists "Admins can manage items" on public.items;
create policy "Admins can manage items"
on public.items
for all
to public
using (private.has_role(auth.uid(), 'admin'::public.app_role))
with check (private.has_role(auth.uid(), 'admin'::public.app_role));

drop policy if exists "Anyone can view visible items" on public.items;
create policy "Anyone can view visible items"
on public.items
for select
to public
using ((visible = true) or private.has_role(auth.uid(), 'admin'::public.app_role));

drop policy if exists "Admins can insert site settings" on public.site_settings;
create policy "Admins can insert site settings"
on public.site_settings
for insert
to public
with check (private.has_role(auth.uid(), 'admin'::public.app_role));

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
on public.site_settings
for update
to public
using (private.has_role(auth.uid(), 'admin'::public.app_role));

drop policy if exists "Anyone can view site settings" on public.site_settings;
create policy "Anyone can view site settings"
on public.site_settings
for select
to public
using (true);

drop policy if exists "Admins can manage roles" on public.user_roles;
create policy "Admins can manage roles"
on public.user_roles
for all
to public
using (private.has_role(auth.uid(), 'admin'::public.app_role))
with check (private.has_role(auth.uid(), 'admin'::public.app_role));

drop policy if exists "Admins can view all roles" on public.user_roles;
create policy "Admins can view all roles"
on public.user_roles
for select
to public
using (private.has_role(auth.uid(), 'admin'::public.app_role));

drop policy if exists "Users can view their own roles" on public.user_roles;
create policy "Users can view their own roles"
on public.user_roles
for select
to public
using (auth.uid() = user_id);

revoke all on function public.admin_exists() from public, anon, authenticated;
revoke all on function public.has_role(uuid, public.app_role) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

update public.site_settings
set admin_launcher_hidden = exists (
  select 1 from public.user_roles where role = 'admin'::public.app_role
),
    updated_at = now()
where id = 'main';