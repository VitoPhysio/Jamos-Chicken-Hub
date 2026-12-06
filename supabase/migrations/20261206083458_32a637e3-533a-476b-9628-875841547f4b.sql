create type public.app_role as enum ('admin','staff','customer');
create type public.sale_type as enum ('weight','unit','package');

create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.update_updated_at_column() returns trigger language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end; $$;

create table public.categories (id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique, description text, sort_order int not null default 0, is_active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
grant select on public.categories to anon, authenticated; grant insert, update, delete on public.categories to authenticated; grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Public reads active categories" on public.categories for select to anon, authenticated using (is_active);
create policy "Admins manage categories" on public.categories for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger categories_updated before update on public.categories for each row execute function public.update_updated_at_column();

create table public.products (id uuid primary key default gen_random_uuid(), category_id uuid not null references public.categories(id) on delete restrict, name text not null, slug text not null unique, chicken_type text not null, short_description text, description text, preparation_info text, storage_condition text, sale_type sale_type not null, price numeric(12,0) not null check (price >= 0), unit_label text not null default 'kg', min_quantity numeric(10,0) not null default 1, quantity_step numeric(10,0) not null default 1, weight_options int[] not null default '{}', allow_custom_weight boolean not null default false, stock_quantity numeric(12,0) not null default 0, images text[] not null default '{}', is_featured boolean not null default false, is_active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index products_category_idx on public.products(category_id);
grant select on public.products to anon, authenticated; grant insert, update, delete on public.products to authenticated; grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Public reads active products" on public.products for select to anon, authenticated using (is_active);
create policy "Admins manage products" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger products_updated before update on public.products for each row execute function public.update_updated_at_column();

insert into public.categories (name, slug, description, sort_order) values
('Broiler Chicken','broiler','Whole birds and popular cuts',1),
('Local Chicken','local','Indigenous free-range chicken',2),
('Edible Parts','edible-parts','Liver, gizzards, hearts, feet and more',3);

insert into public.products (category_id,name,slug,chicken_type,short_description,description,preparation_info,storage_condition,sale_type,price,unit_label,min_quantity,quantity_step,weight_options,allow_custom_weight,stock_quantity,images,is_featured) values
((select id from categories where slug='broiler'),'Whole Dressed Broiler','whole-broiler','Broiler','Cleaned whole broiler, ready to cook','Fresh, cleaned and dressed broiler chicken.','Dressed, feathers and innards removed','Chilled 0–4°C','unit',22000,'bird',1,1,'{}',false,40,'{https://images.unsplash.com/photo-1587593810167-a84920ea0781?w=800}',true),
((select id from categories where slug='broiler'),'Chicken Breast','chicken-breast','Broiler','Lean boneless breast, sold by weight','Tender breast meat, great for grilling.','Skin-on, bone-in or boneless on request','Chilled 0–4°C','weight',18000,'kg',250,250,'{250,500,750,1000,1500,2000}',true,30000,'{https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=800}',true),
((select id from categories where slug='broiler'),'Drumsticks','drumsticks','Broiler','Juicy drumsticks by weight','Perfect for frying and roasting.','Trimmed','Chilled 0–4°C','weight',16000,'kg',500,250,'{500,750,1000,1500,2000}',true,25000,'{https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800}',false),
((select id from categories where slug='broiler'),'Wings Pack','wings-pack','Broiler','1kg pack of wings','Ready for BBQ.','Tips trimmed','Chilled 0–4°C','package',14000,'1kg pack',1,1,'{}',false,20,'{https://images.unsplash.com/photo-1608039755401-742074f0548d?w=800}',false),
((select id from categories where slug='local'),'Whole Local Chicken','whole-local','Local / Indigenous','Free-range local bird, dressed','Rich flavour, ideal for slow stews.','Dressed','Chilled 0–4°C','unit',38000,'bird',1,1,'{}',false,15,'{https://images.unsplash.com/photo-1612170153139-6f881ff067e0?w=800}',true),
((select id from categories where slug='edible-parts'),'Gizzards','gizzards','Broiler','Cleaned gizzards by weight','Cleaned and ready to cook.','Cleaned','Chilled 0–4°C','weight',12000,'kg',250,250,'{250,500,1000}',false,10000,'{https://images.unsplash.com/photo-1594221708779-94832f4320d1?w=800}',false),
((select id from categories where slug='edible-parts'),'Chicken Liver','chicken-liver','Broiler','Fresh liver by weight','Rich in iron.','Cleaned','Chilled 0–4°C','weight',10000,'kg',250,250,'{250,500,1000}',false,8000,'{https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?w=800}',false);