-- Run this in your Supabase SQL Editor to set up permanent storage

create table if not exists public.profiles (
  id text primary key,
  name text not null,
  age integer not null default 30,
  gender text not null default 'Female',
  blood_group text not null default 'O+',
  data jsonb not null,
  categories jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Allow all access to profiles"
  on public.profiles
  for all
  using (true)
  with check (true);

-- Storage bucket for medical report PDFs & images
insert into storage.buckets (id, name, public)
values ('medical-reports', 'medical-reports', true)
on conflict (id) do nothing;

create policy "Allow public read medical-reports"
  on storage.objects
  for select
  using (bucket_id = 'medical-reports');

create policy "Allow public insert medical-reports"
  on storage.objects
  for insert
  with check (bucket_id = 'medical-reports');
