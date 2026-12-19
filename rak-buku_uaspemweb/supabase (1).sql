-- Jalankan di Supabase: SQL Editor > New query > Run
create table if not exists buku (
  id bigint generated always as identity primary key,
  judul text not null,
  penulis text not null,
  genre text,
  status text not null default 'Ingin dibaca',
  rating int check (rating between 1 and 5),
  created_at timestamptz default now()
);

alter table buku enable row level security;

create policy "baca publik"   on buku for select using (true);
create policy "tambah publik" on buku for insert with check (true);
create policy "ubah publik"   on buku for update using (true) with check (true);
create policy "hapus publik"  on buku for delete using (true);

insert into buku (judul, penulis, genre, status, rating) values
 ('Laskar Pelangi','Andrea Hirata','Novel','Selesai',5),
 ('Atomic Habits','James Clear','Pengembangan diri','Sedang dibaca',null),
 ('Bumi Manusia','Pramoedya Ananta Toer','Sastra','Ingin dibaca',null);
