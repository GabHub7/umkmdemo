-- ============================================================
-- PasariaID — Seed data (roles, categories, demo stores & products)
-- Product line-up mirrors the approved UI design.
-- ============================================================

-- ---------- roles ----------
insert into roles (name, description) values
  ('ADMIN', 'Administrator platform'),
  ('SELLER', 'Penjual / UMKM'),
  ('BUYER', 'Pembeli')
on conflict (name) do nothing;

-- ---------- categories ----------
insert into categories (slug, name_id, name_en, icon, sort_order) values
  ('fashion',      'Fashion',          'Fashion',         'shirt',        1),
  ('kerajinan',    'Kerajinan',        'Handicraft',      'palette',      2),
  ('kopi-teh',     'Kopi & Teh',       'Coffee & Tea',    'coffee',       3),
  ('rempah',       'Rempah',           'Spices',          'leaf',         4),
  ('makanan-kering','Makanan Kering',  'Dried Food',      'package',      5),
  ('home-decor',   'Home Decor',       'Home Decor',      'lamp',         6),
  ('aksesoris',    'Aksesoris',        'Accessories',     'watch',        7),
  ('batik-tekstil','Batik & Tekstil',  'Batik & Textile', 'layers',       8),
  ('peralatan-dapur','Peralatan Dapur','Kitchenware',     'utensils',     9)
on conflict (slug) do nothing;

-- ---------- demo seller users (display only; auth_id null) ----------
insert into users (email, full_name, phone, role_id, status) values
  ('balicraft@demo.pasaria.id',  'Bali Craft',       '0812-0000-0001', (select id from roles where name='SELLER'), 'ACTIVE'),
  ('kopinusantara@demo.pasaria.id','Kopi Nusantara', '0812-0000-0002', (select id from roles where name='SELLER'), 'ACTIVE'),
  ('batikkita@demo.pasaria.id',  'Batik Kita',       '0812-0000-0003', (select id from roles where name='SELLER'), 'ACTIVE'),
  ('tenunlombok@demo.pasaria.id','Tenun Lombok',     '0812-0000-0004', (select id from roles where name='SELLER'), 'ACTIVE')
on conflict (email) do nothing;

-- ---------- stores ----------
insert into stores (owner_id, name, slug, description, city, province, logo_url, rating, rating_count, chat_response_rate, status) values
  ((select id from users where email='balicraft@demo.pasaria.id'),    'Bali Craft',      'bali-craft',      'Kerajinan tangan berkualitas dari para pengrajin Bali.', 'Gianyar', 'Bali', null, 4.9, 1200, 98, 'APPROVED'),
  ((select id from users where email='kopinusantara@demo.pasaria.id'),'Kopi Nusantara',  'kopi-nusantara',  'Biji kopi pilihan dari dataran tinggi Nusantara.',       'Takengon','Aceh', null, 4.9, 860, 97, 'APPROVED'),
  ((select id from users where email='batikkita@demo.pasaria.id'),    'Batik Kita',      'batik-kita',      'Batik tulis & cap asli Pekalongan.',                     'Pekalongan','Jawa Tengah', null, 4.8, 540, 96, 'APPROVED'),
  ((select id from users where email='tenunlombok@demo.pasaria.id'),  'Tenun Lombok',    'tenun-lombok',    'Tenun ikat tradisional khas Lombok.',                    'Lombok','NTB', null, 5.0, 0, 95, 'PENDING')
on conflict (slug) do nothing;

-- ---------- products ----------
insert into products (store_id, category_id, slug, name, description, price, original_price, stock, weight_gram, material, size, emoji, accent, images, rating, rating_count, sold_count, is_featured, status) values
  ((select id from stores where slug='bali-craft'),     (select id from categories where slug='kerajinan'),
    'tas-rotan-bali-premium', 'Tas Rotan Bali Premium',
    'Tas rotan handmade berkualitas tinggi hasil kerajinan pengrajin Bali. Dibuat dari rotan alami pilihan, kuat, ringan, dan ramah lingkungan. Cocok untuk aktivitas sehari-hari maupun acara spesial.',
    120000, 150000, 18, 350, 'Rotan Alami, Kulit Sintetis', 'Diameter 20 cm', '👜', '#f3ece0',
    '["https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=700&q=70"]'::jsonb,
    4.8, 120, 380, true, 'APPROVED'),

  ((select id from stores where slug='kopi-nusantara'), (select id from categories where slug='kopi-teh'),
    'kopi-arabica-gayo-premium-250g', 'Kopi Arabica Gayo Premium 250g',
    'Biji kopi arabica Gayo premium dari dataran tinggi Aceh. Diroasting medium untuk cita rasa seimbang dengan aroma khas. Tersedia dalam kemasan 250 gram.',
    85000, null, 120, 300, 'Biji Kopi Arabica', '250 gram', '☕', '#e7efe6',
    '["https://images.unsplash.com/photo-1610889556528-9a770e32642f?auto=format&fit=crop&w=700&q=70"]'::jsonb,
    4.9, 250, 250, true, 'APPROVED'),

  ((select id from stores where slug='batik-kita'),     (select id from categories where slug='fashion'),
    'kemeja-batik-tulis-pekalongan', 'Kemeja Batik Tulis Pekalongan',
    'Kemeja batik tulis asli Pekalongan dengan motif klasik. Bahan katun premium yang adem dan nyaman dipakai. Cocok untuk acara formal maupun kasual.',
    185000, 205000, 40, 400, 'Katun Premium', 'M, L, XL', '👔', '#efe7df',
    '["https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=700&q=70"]'::jsonb,
    4.9, 98, 210, true, 'APPROVED'),

  ((select id from stores where slug='bali-craft'),     (select id from categories where slug='home-decor'),
    'anyaman-mendong-set-3-pcs', 'Anyaman Mendong Set 3 Pcs',
    'Set anyaman mendong isi 3 pcs untuk dekorasi rumah. Dibuat tangan dari serat mendong alami yang kuat dan estetik.',
    64000, 80000, 25, 500, 'Serat Mendong Alami', 'Set 3 ukuran', '🧺', '#f1ede2',
    '["https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=700&q=70"]'::jsonb,
    4.7, 76, 76, true, 'APPROVED'),

  ((select id from stores where slug='kopi-nusantara'), (select id from categories where slug='makanan-kering'),
    'sambal-teri-medan', 'Sambal Teri Medan',
    'Sambal teri pedas gurih khas Medan. Dibuat dari teri pilihan dan cabai segar tanpa pengawet.',
    45000, null, 80, 250, 'Teri, Cabai', '180 gram', '🌶️', '#fbeae6',
    '["https://images.unsplash.com/photo-1589010588553-46e8e7c21788?auto=format&fit=crop&w=700&q=70"]'::jsonb,
    4.8, 64, 130, false, 'APPROVED'),

  ((select id from stores where slug='bali-craft'),     (select id from categories where slug='aksesoris'),
    'gelang-manik-kayu', 'Gelang Manik Kayu Etnik',
    'Gelang manik kayu dengan sentuhan etnik Nusantara. Ringan, nyaman, dan cocok untuk gaya kasual.',
    35000, 50000, 60, 100, 'Kayu, Manik', 'All size', '📿', '#efeae2',
    '["https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=700&q=70"]'::jsonb,
    4.6, 41, 90, false, 'APPROVED'),

  ((select id from stores where slug='batik-kita'),     (select id from categories where slug='batik-tekstil'),
    'kain-tenun-ikat', 'Kain Tenun Ikat Premium',
    'Kain tenun ikat premium dengan pewarna alami. Cocok untuk busana maupun dekorasi.',
    175000, null, 30, 450, 'Katun Tenun', '200 x 110 cm', '🧵', '#ece9f1',
    '["https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=700&q=70"]'::jsonb,
    4.9, 53, 70, false, 'APPROVED'),

  ((select id from stores where slug='bali-craft'),     (select id from categories where slug='aksesoris'),
    'tas-anyaman-hijau', 'Tas Anyaman Pandan Hijau',
    'Tas anyaman pandan warna hijau alami. Handmade, kuat, dan ramah lingkungan.',
    95000, 110000, 22, 320, 'Daun Pandan', 'Diameter 25 cm', '👜', '#e8f1ea',
    '["https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=700&q=70"]'::jsonb,
    4.7, 38, 60, false, 'APPROVED'),

  -- a PENDING product so the admin approval queue has content on day one
  ((select id from stores where slug='kopi-nusantara'), (select id from categories where slug='kopi-teh'),
    'teh-hijau-premium', 'Teh Hijau Premium 100g',
    'Teh hijau premium dari perkebunan dataran tinggi. Aroma segar dan rasa lembut.',
    55000, null, 70, 150, 'Daun Teh Hijau', '100 gram', '🍵', '#e7efe6',
    '[]'::jsonb,
    5.0, 0, 0, false, 'PENDING')
on conflict (slug) do nothing;

-- ---------- vouchers ----------
insert into vouchers (code, label, type, value, min_spend) values
  ('PASARIA30', 'Diskon Rp 30.000 min. belanja Rp 200.000', 'FIXED', 30000, 200000),
  ('GRATISONGKIR', 'Gratis Ongkir ke Seluruh Dunia', 'SHIPPING', 20000, 0),
  ('UMKM10', 'Diskon 10% produk UMKM', 'PERCENT', 10, 100000)
on conflict (code) do nothing;
