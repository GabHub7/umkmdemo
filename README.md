# PasariaID — Marketplace UMKM 🇮🇩

> **Bersama UMKM, Indonesia Mendunia.**
> Marketplace produk UMKM Indonesia untuk pasar global — dibangun dengan **Next.js 16 + Supabase**, UI mobile-first sesuai desain.

Demo web yang dibuat persis mengikuti desain (10 layar): Login, Daftar, Beranda, Jelajahi, Detail Produk, Keranjang, Checkout, Pesanan Berhasil, Akun, Pesanan Selesai, dan Lacak Pesanan — plus 3 role (Admin, Penjual/UMKM, Pembeli) dengan alur approval, dan toggle bahasa **ID / EN**.

---

## ✨ Fitur

**Pembeli (Buyer)**
- Login & daftar (Supabase Auth, tanpa verifikasi email — langsung jalan untuk demo)
- Beranda: hero, kategori, promo (Flash Sale countdown, Gratis Ongkir, Terlaris), rekomendasi
- Jelajahi: pencarian + riwayat pencarian, filter kategori, urutkan
- Detail produk: galeri, spesifikasi, info toko, badge tepercaya
- Keranjang: pilih item, ubah jumlah, voucher, bagikan ke WhatsApp
- Checkout: alamat, kurir, voucher, metode pembayaran (mock)
- Pesanan: invoice, countdown bayar, "Bayar Sekarang" (mock), lacak pesanan, selesai + ulasan bintang
- Akun: poin, status pesanan, menu, multi-bahasa

**Penjual (UMKM / Seller)**
- "Buka Toko UMKM" → toko **menunggu persetujuan admin**
- Dashboard penjual: statistik, daftar produk
- Upload produk → produk **menunggu persetujuan admin**

**Admin**
- Dashboard ringkas (toko & produk menunggu, total pengguna, omzet)
- **Approval toko** UMKM (setujui / tolak)
- **Approval produk** (setujui / tolak)
- Daftar pengguna + role

**Lainnya**
- 🌐 Toggle bahasa **Indonesia / English** di setiap header
- 🎨 Tema hijau PasariaID, mobile-first (di-_center_ seperti mockup)
- 🔒 Row Level Security di Supabase

---

## 🧱 Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions, Turbopack) |
| Database & Auth | Supabase (Postgres + RLS) |
| Styling | Tailwind CSS v4 |
| Validasi | Zod |
| Ikon | lucide-react |
| Hosting | Vercel (free tier) |

---

## 🚀 Menjalankan secara lokal

```bash
npm install
cp .env.example .env.local   # isi kredensial Supabase
npm run dev                  # http://localhost:3000
```

### Environment variables (`.env.local`)

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Semua diambil dari **Supabase Dashboard → Project Settings → API**.

---

## 🗄️ Setup database (Supabase)

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, jalankan berurutan isi file di `supabase/migrations/`:
   1. `001_schema.sql` — tabel inti + trigger `handle_new_user`
   2. `002_rls.sql` — Row Level Security
   3. `003_seed.sql` — kategori + toko & produk demo (Tas Rotan Bali, Kopi Gayo, Batik Pekalongan, dll.)
   4. `004_seed_admin.sql` — akun admin siap pakai
3. Salin URL & keys ke environment variables.

> Trigger `handle_new_user` otomatis membuat profil + role **BUYER** setiap ada pendaftaran.

### Mencoba alur 3 role

- **Pembeli:** daftar lewat halaman `/daftar` — langsung bisa belanja.
- **Penjual:** dari **Akun → Buka Toko UMKM**, daftarkan toko → statusnya _menunggu_. Login sebagai admin untuk menyetujui, lalu upload produk (juga butuh approval).
- **Admin:** sudah otomatis dibuat oleh `004_seed_admin.sql`. Login dengan:

  | Username | Password |
  |----------|----------|
  | `admin` (atau `admin@pasaria.id`) | `admin123!` |

  Lalu buka `/admin`. Untuk menjadikan akun lain admin:
  ```sql
  update users set role_id = (select id from roles where name = 'ADMIN')
  where email = 'email-anda@contoh.com';
  ``` Seed sudah menyertakan **1 toko** (Tenun Lombok) & **1 produk** (Teh Hijau) berstatus _PENDING_ supaya antrian approval langsung terisi.

---

## ☁️ Deploy ke Vercel (gratis)

1. Push repo ini ke GitHub.
2. Di [vercel.com](https://vercel.com) → **Add New → Project** → import repo.
3. Tambahkan 4 environment variables di **Settings → Environment Variables**.
4. **Deploy.** Framework Next.js terdeteksi otomatis (lihat `vercel.json`).

Build command `next build`, output otomatis. Image optimizer dimatikan (`unoptimized`) agar hemat di free tier.

> ⚠️ **Penting:** isi dulu **4 environment variables** di Vercel **sebelum** deploy (atau set lalu **Redeploy**). Tanpa env Supabase, app akan tampil tapi kosong (tidak bisa login / tidak ada produk).

### Troubleshooting

- **`500: MIDDLEWARE_INVOCATION_FAILED` / halaman 500 saat baru deploy** → environment variables Supabase belum di-set di Vercel. Buka **Project → Settings → Environment Variables**, tambahkan ke-4 var, lalu **Deployments → Redeploy**.
- **Bisa buka tapi produk kosong & login gagal** → env sudah ada tapi project Supabase belum di-setup. Pastikan migration `001`–`004` sudah dijalankan di SQL Editor Supabase, dan URL/keys yang dipakai benar.

---

## 📁 Struktur

```
src/
  app/
    (auth)/        # login, daftar, lupa-password
    (store)/       # beranda, jelajahi, produk, keranjang, checkout, pesanan, akun, artikel
    seller/        # daftar toko, dashboard, produk, tambah produk
    admin/         # dashboard, approval toko & produk, pengguna
    actions/       # server action: ganti bahasa
  components/      # UI, header, bottom-nav, product card, brand logo
  features/        # server actions: auth, cart, checkout, seller, admin
  lib/             # supabase clients, auth-guard (3 role), i18n (ID/EN), data, utils
  schemas/         # validasi Zod
supabase/migrations/  # SQL schema, RLS, seed
```

---

Dibuat sebagai demo. Lisensi: privat.
