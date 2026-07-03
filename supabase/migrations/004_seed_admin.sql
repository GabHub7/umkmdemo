-- ============================================================
-- PasariaID — Seed admin account
-- Login: username "admin" (atau email admin@pasaria.id) / password admin123!
-- Jalankan SETELAH 001, 002, 003.
-- ============================================================

do $$
declare
  admin_uid uuid;
begin
  -- idempotent: skip kalau sudah ada
  if exists (select 1 from auth.users where email = 'admin@pasaria.id') then
    return;
  end if;

  admin_uid := gen_random_uuid();

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, email_change,
    email_change_token_new, recovery_token
  ) values (
    '00000000-0000-0000-0000-000000000000', admin_uid, 'authenticated', 'authenticated',
    'admin@pasaria.id', crypt('admin123!', gen_salt('bf')),
    now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Administrator"}',
    now(), now(), '', '', '', ''
  );

  insert into auth.identities (
    provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    admin_uid::text, admin_uid,
    jsonb_build_object('sub', admin_uid::text, 'email', 'admin@pasaria.id'),
    'email', now(), now(), now()
  );
end $$;

-- trigger handle_new_user membuat profil sebagai BUYER → naikkan ke ADMIN
update public.users
  set role_id = (select id from roles where name = 'ADMIN'),
      full_name = coalesce(nullif(full_name, ''), 'Administrator')
  where email = 'admin@pasaria.id';
