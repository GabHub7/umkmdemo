import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    full_name: z.string().min(2, "Nama minimal 2 karakter"),
    email: z.string().email("Email tidak valid"),
    phone: z.string().min(8, "Nomor HP tidak valid"),
    password: z.string().min(8, "Password minimal 8 karakter"),
    confirm_password: z.string(),
    agree: z.boolean().refine((v) => v === true, "Setujui syarat & ketentuan"),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Password tidak cocok",
    path: ["confirm_password"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const storeSchema = z.object({
  name: z.string().min(2, "Nama toko minimal 2 karakter"),
  description: z.string().min(10, "Deskripsi minimal 10 karakter"),
  city: z.string().min(2, "Kota wajib diisi"),
  province: z.string().min(2, "Provinsi wajib diisi"),
});
export type StoreInput = z.infer<typeof storeSchema>;

export const productSchema = z.object({
  name: z.string().min(3, "Nama produk minimal 3 karakter"),
  description: z.string().min(10, "Deskripsi minimal 10 karakter"),
  price: z.coerce.number().min(1, "Harga wajib diisi"),
  original_price: z.coerce.number().optional(),
  stock: z.coerce.number().min(0),
  weight_gram: z.coerce.number().min(1, "Berat wajib diisi"),
  category_id: z.string().min(1, "Pilih kategori"),
  image_url: z.string().url("URL gambar tidak valid"),
  material: z.string().optional(),
  size: z.string().optional(),
});
export type ProductInput = z.infer<typeof productSchema>;
