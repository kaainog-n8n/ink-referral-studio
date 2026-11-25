-- ===== Roles =====
create type public.app_role as enum ('admin', 'client');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  whatsapp text,
  referral_code text not null unique,
  referred_by uuid references public.profiles(id) on delete set null,
  adult_confirmed boolean not null default false,
  consent_at timestamptz,
  created_at timestamptz not null default now(),
  constraint no_self_referral check (referred_by is null or referred_by <> id)
);
create index on public.profiles(referred_by);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin')
$$;

-- ===== Core tables =====
create table public.studio_settings (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check (singleton),
  deposit_percent int not null default 30 check (deposit_percent between 0 and 100),
  deposit_deadline_hours int not null default 24 check (deposit_deadline_hours > 0),
  reward_rules_text text,
  created_at timestamptz not null default now()
);
insert into public.studio_settings default values;

create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('orcamento','sessao','tatuagem-10-flores')),
  whatsapp text not null,
  first_tattoo boolean not null,
  style text,
  body_area text,
  idea text check (char_length(idea) <= 2000),
  consumed boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.booking_requests(user_id);

create table public.booking_request_images (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.booking_requests(id) on delete cascade,
  storage_path text not null,
  created_at timestamptz not null default now()
);
create index on public.booking_request_images(request_id);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  request_id uuid references public.booking_requests(id) on delete set null,
  cal_booking_uid text unique,
  type text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending','confirmed','declined','cancelled','done','no_show')),
  total_cents int check (total_cents >= 0),
  deposit_cents int check (deposit_cents >= 0),
  created_at timestamptz not null default now()
);
create index on public.appointments(user_id);
create index on public.appointments(starts_at);
create index on public.appointments(status);

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.profiles(id) on delete cascade,
  referred_id uuid not null unique references public.profiles(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete set null,
  status text not null default 'pending' check (status in ('pending','ready','validated','rejected')),
  validated_by uuid references public.profiles(id) on delete set null,
  validated_at timestamptz,
  reject_reason text,
  created_at timestamptz not null default now(),
  check (referrer_id <> referred_id)
);
create index on public.referrals(referrer_id);
create index on public.referrals(status);

create table public.reward_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'available' check (status in ('available','scheduled','redeemed')),
  appointment_id uuid references public.appointments(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.reward_claims(user_id);

create table public.installment_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete set null,
  asaas_installment_id text unique,
  total_cents int not null check (total_cents >= 0),
  installments_count int not null check (installments_count > 0),
  status text not null default 'active' check (status in ('active','paid','cancelled')),
  created_at timestamptz not null default now()
);
create index on public.installment_plans(user_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete set null,
  plan_id uuid references public.installment_plans(id) on delete set null,
  installment_number int,
  asaas_payment_id text unique,
  kind text not null check (kind in ('deposit','balance','installment')),
  method text check (method in ('pix','credit_card','boleto','cash')),
  amount_cents int not null check (amount_cents >= 0),
  status text not null default 'pending' check (status in ('pending','paid','overdue','refunded','cancelled')),
  due_date date,
  paid_at timestamptz,
  invoice_url text,
  created_at timestamptz not null default now()
);
create index on public.payments(user_id);
create index on public.payments(plan_id);
create index on public.payments(status);

create table public.portfolio_posts (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  caption text,
  style text,
  position int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.portfolio_posts(published, position);

create table public.post_likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.portfolio_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);
create index on public.post_likes(user_id);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null,
  payload jsonb not null,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (provider, event_id)
);

-- ===== Grants =====
grant select on public.profiles to authenticated;
grant update (full_name, whatsapp, avatar_url, adult_confirmed, consent_at) on public.profiles to authenticated;
grant all on public.profiles to service_role;
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
grant select, update on public.studio_settings to authenticated;
grant all on public.studio_settings to service_role;
grant select, insert, update, delete on public.booking_requests, public.booking_request_images, public.appointments,
  public.referrals, public.reward_claims, public.installment_plans, public.payments, public.portfolio_posts, public.post_likes to authenticated;
grant all on public.booking_requests, public.booking_request_images, public.appointments, public.referrals, public.reward_claims,
  public.installment_plans, public.payments, public.portfolio_posts, public.post_likes, public.webhook_events to service_role;
grant select on public.portfolio_posts to anon;

-- ===== RLS =====
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.studio_settings enable row level security;
alter table public.booking_requests enable row level security;
alter table public.booking_request_images enable row level security;
alter table public.appointments enable row level security;
alter table public.referrals enable row level security;
alter table public.reward_claims enable row level security;
alter table public.installment_plans enable row level security;
alter table public.payments enable row level security;
alter table public.portfolio_posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.webhook_events enable row level security;

create policy "own or admin read profile" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "own roles read" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.is_admin());

create policy "settings read" on public.studio_settings for select to authenticated using (true);
create policy "settings admin update" on public.studio_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "own requests read" on public.booking_requests for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "own requests insert" on public.booking_requests for insert to authenticated with check (user_id = auth.uid() and consumed = false);
create policy "admin requests write" on public.booking_requests for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "own images read" on public.booking_request_images for select to authenticated
  using (public.is_admin() or exists (select 1 from public.booking_requests r where r.id = request_id and r.user_id = auth.uid()));
create policy "own images insert" on public.booking_request_images for insert to authenticated
  with check (exists (select 1 from public.booking_requests r where r.id = request_id and r.user_id = auth.uid() and r.consumed = false)
              and storage_path like auth.uid()::text || '/%');
create policy "own images delete" on public.booking_request_images for delete to authenticated
  using (public.is_admin() or exists (select 1 from public.booking_requests r where r.id = request_id and r.user_id = auth.uid() and r.consumed = false));

create policy "own appointments read" on public.appointments for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "admin appointments write" on public.appointments for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "own referrals read" on public.referrals for select to authenticated using (referrer_id = auth.uid() or referred_id = auth.uid() or public.is_admin());
create policy "admin referrals write" on public.referrals for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "own rewards read" on public.reward_claims for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "admin rewards write" on public.reward_claims for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "own plans read" on public.installment_plans for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "admin plans write" on public.installment_plans for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "own payments read" on public.payments for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "admin payments write" on public.payments for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "published posts public" on public.portfolio_posts for select to anon, authenticated using (published or public.is_admin());
create policy "admin posts write" on public.portfolio_posts for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "likes read" on public.post_likes for select to authenticated using (true);
create policy "own likes insert" on public.post_likes for insert to authenticated with check (user_id = auth.uid());
create policy "own likes delete" on public.post_likes for delete to authenticated using (user_id = auth.uid());

-- ===== Max 2 images per request =====
create or replace function public.enforce_max_request_images()
returns trigger language plpgsql set search_path = public as $$
begin
  perform 1 from public.booking_requests where id = new.request_id for update;
  if (select count(*) from public.booking_request_images where request_id = new.request_id) >= 2 then
    raise exception 'Máximo de 2 imagens por pedido';
  end if;
  return new;
end $$;
create trigger booking_request_images_max2 before insert on public.booking_request_images
  for each row execute function public.enforce_max_request_images();

-- ===== Referral code + profile on signup =====
create or replace function public.generate_referral_code()
returns text language plpgsql volatile set search_path = public as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..7 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.profiles where referral_code = code);
  end loop;
  return code;
end $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url, referral_code)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.email,
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    public.generate_referral_code()
  );
  insert into public.user_roles (user_id, role) values (new.id, 'client');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===== Set referrer once (by code), blocks self and existing clients =====
create or replace function public.set_referrer(_code text)
returns void language plpgsql security definer set search_path = public as $$
declare ref_id uuid;
begin
  if auth.uid() is null then raise exception 'Não autenticado'; end if;
  if exists (select 1 from public.profiles where id = auth.uid() and referred_by is not null) then
    raise exception 'Indicador já definido';
  end if;
  select id into ref_id from public.profiles where referral_code = upper(trim(_code));
  if ref_id is null then raise exception 'Código inválido'; end if;
  if ref_id = auth.uid() then raise exception 'Não é possível se autoindicar'; end if;
  if exists (select 1 from public.appointments where user_id = auth.uid() and status = 'done') then
    raise exception 'Indicação válida apenas para clientes novos';
  end if;
  update public.profiles set referred_by = ref_id where id = auth.uid();
end $$;
revoke execute on function public.set_referrer(text) from public, anon;
grant execute on function public.set_referrer(text) to authenticated;
revoke execute on function public.generate_referral_code() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;