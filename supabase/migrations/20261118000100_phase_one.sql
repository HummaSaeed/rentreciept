create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  email text not null default '' check (char_length(email) <= 320),
  phone text check (phone is null or char_length(phone) <= 40),
  business_name text check (business_name is null or char_length(business_name) <= 160),
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.profiles (id) on delete restrict,
  property_name text not null check (char_length(trim(property_name)) between 1 and 120),
  property_type text not null check (
    property_type in ('single_family', 'multi_family', 'condo', 'townhouse', 'apartment', 'other')
  ),
  address_line_1 text not null check (char_length(trim(address_line_1)) between 1 and 200),
  address_line_2 text check (address_line_2 is null or char_length(address_line_2) <= 200),
  city text not null check (char_length(trim(city)) between 1 and 100),
  state text not null check (char_length(trim(state)) between 1 and 100),
  zip_code text not null check (char_length(trim(zip_code)) between 1 and 20),
  country text not null default 'United States' check (char_length(trim(country)) between 1 and 100),
  notes text check (notes is null or char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  constraint properties_id_landlord_unique unique (id, landlord_id)
);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.profiles (id) on delete restrict,
  property_id uuid not null,
  unit_number text not null check (char_length(trim(unit_number)) between 1 and 40),
  bedrooms numeric(4, 1) check (bedrooms is null or bedrooms between 0 and 999),
  bathrooms numeric(4, 1) check (bathrooms is null or bathrooms between 0 and 999),
  monthly_rent numeric(12, 2) not null check (monthly_rent >= 0),
  rent_due_day smallint not null default 1 check (rent_due_day between 1 and 31),
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint units_property_landlord_fk
    foreign key (property_id, landlord_id)
    references public.properties (id, landlord_id) on delete restrict,
  constraint units_property_unit_number_unique unique (property_id, unit_number),
  constraint units_id_property_landlord_unique unique (id, property_id, landlord_id)
);

create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.profiles (id) on delete restrict,
  full_name text not null check (char_length(trim(full_name)) between 1 and 120),
  email text check (email is null or char_length(email) <= 320),
  phone text check (phone is null or char_length(phone) <= 40),
  status text not null default 'active' check (status in ('active', 'inactive', 'archived')),
  notes text check (notes is null or char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  constraint tenants_archive_status_match
    check ((status = 'archived') = (archived_at is not null)),
  constraint tenants_id_landlord_unique unique (id, landlord_id)
);

create table public.leases (
  id uuid primary key default gen_random_uuid(),
  landlord_id uuid not null references public.profiles (id) on delete restrict,
  property_id uuid not null,
  unit_id uuid not null,
  tenant_id uuid not null,
  lease_start_date date not null,
  lease_end_date date,
  monthly_rent numeric(12, 2) not null check (monthly_rent >= 0),
  security_deposit numeric(12, 2) not null default 0 check (security_deposit >= 0),
  rent_due_day smallint not null default 1 check (rent_due_day between 1 and 31),
  status text not null default 'active' check (status in ('active', 'ended', 'terminated')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leases_valid_dates check (lease_end_date is null or lease_end_date >= lease_start_date),
  constraint leases_property_landlord_fk
    foreign key (property_id, landlord_id)
    references public.properties (id, landlord_id) on delete restrict,
  constraint leases_unit_property_landlord_fk
    foreign key (unit_id, property_id, landlord_id)
    references public.units (id, property_id, landlord_id) on delete restrict,
  constraint leases_tenant_landlord_fk
    foreign key (tenant_id, landlord_id)
    references public.tenants (id, landlord_id) on delete restrict
);

create unique index leases_one_active_per_unit
  on public.leases (unit_id)
  where status = 'active';

create index properties_landlord_created_idx on public.properties (landlord_id, created_at desc);
create index units_landlord_property_idx on public.units (landlord_id, property_id);
create index tenants_landlord_created_idx on public.tenants (landlord_id, created_at desc);
create index leases_landlord_tenant_status_idx on public.leases (landlord_id, tenant_id, status);
create index leases_landlord_property_status_idx on public.leases (landlord_id, property_id, status);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger properties_set_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();
create trigger units_set_updated_at
  before update on public.units
  for each row execute function public.set_updated_at();
create trigger tenants_set_updated_at
  before update on public.tenants
  for each row execute function public.set_updated_at();
create trigger leases_set_updated_at
  before update on public.leases
  for each row execute function public.set_updated_at();

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.complete_landlord_onboarding(
  p_full_name text,
  p_business_name text,
  p_phone text,
  p_property_name text,
  p_property_type text,
  p_address_line_1 text,
  p_address_line_2 text,
  p_city text,
  p_state text,
  p_zip_code text,
  p_country text,
  p_unit_number text,
  p_bedrooms numeric,
  p_bathrooms numeric,
  p_monthly_rent numeric,
  p_rent_due_day smallint
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_landlord_id uuid := (select auth.uid());
  v_property_id uuid;
  v_completed_at timestamptz;
begin
  if v_landlord_id is null then
    raise exception 'Authentication required';
  end if;

  select onboarding_completed_at
    into v_completed_at
    from public.profiles
    where id = v_landlord_id
    for update;

  if not found then
    raise exception 'Landlord profile not found';
  end if;

  if v_completed_at is not null then
    return;
  end if;

  update public.profiles
    set full_name = p_full_name,
        business_name = nullif(trim(p_business_name), ''),
        phone = nullif(trim(p_phone), '')
    where id = v_landlord_id;

  insert into public.properties (
    landlord_id, property_name, property_type, address_line_1, address_line_2,
    city, state, zip_code, country
  )
  values (
    v_landlord_id, p_property_name, p_property_type, p_address_line_1,
    nullif(trim(p_address_line_2), ''), p_city, p_state, p_zip_code, p_country
  )
  returning id into v_property_id;

  insert into public.units (
    landlord_id, property_id, unit_number, bedrooms, bathrooms,
    monthly_rent, rent_due_day
  )
  values (
    v_landlord_id, v_property_id, p_unit_number, p_bedrooms, p_bathrooms,
    p_monthly_rent, p_rent_due_day
  );

  update public.profiles
    set onboarding_completed_at = now()
    where id = v_landlord_id;
end;
$$;

revoke all on function public.complete_landlord_onboarding(
  text, text, text, text, text, text, text, text, text, text, text, text,
  numeric, numeric, numeric, smallint
) from public, anon;
grant execute on function public.complete_landlord_onboarding(
  text, text, text, text, text, text, text, text, text, text, text, text,
  numeric, numeric, numeric, smallint
) to authenticated;

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.units enable row level security;
alter table public.tenants enable row level security;
alter table public.leases enable row level security;

create policy profiles_select_own on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy properties_select_own on public.properties
  for select to authenticated using ((select auth.uid()) = landlord_id);
create policy properties_insert_own on public.properties
  for insert to authenticated with check ((select auth.uid()) = landlord_id);
create policy properties_update_own on public.properties
  for update to authenticated
  using ((select auth.uid()) = landlord_id)
  with check ((select auth.uid()) = landlord_id);

create policy units_select_own on public.units
  for select to authenticated using ((select auth.uid()) = landlord_id);
create policy units_insert_own on public.units
  for insert to authenticated with check ((select auth.uid()) = landlord_id);
create policy units_update_own on public.units
  for update to authenticated
  using ((select auth.uid()) = landlord_id)
  with check ((select auth.uid()) = landlord_id);

create policy tenants_select_own on public.tenants
  for select to authenticated using ((select auth.uid()) = landlord_id);
create policy tenants_insert_own on public.tenants
  for insert to authenticated with check ((select auth.uid()) = landlord_id);
create policy tenants_update_own on public.tenants
  for update to authenticated
  using ((select auth.uid()) = landlord_id)
  with check ((select auth.uid()) = landlord_id);

create policy leases_select_own on public.leases
  for select to authenticated using ((select auth.uid()) = landlord_id);
create policy leases_insert_own on public.leases
  for insert to authenticated with check ((select auth.uid()) = landlord_id);
create policy leases_update_own on public.leases
  for update to authenticated
  using ((select auth.uid()) = landlord_id)
  with check ((select auth.uid()) = landlord_id);

revoke all on public.profiles, public.properties, public.units, public.tenants, public.leases
  from anon, public;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.properties, public.units, public.tenants, public.leases
  to authenticated;
