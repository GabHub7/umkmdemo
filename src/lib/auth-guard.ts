import { redirect } from "next/navigation";
import {
  createClient,
  createServiceClient,
  type SupabaseServiceClient,
} from "@/lib/supabase/server";

export type RoleName = "ADMIN" | "SELLER" | "BUYER";

export interface CurrentUser {
  /** internal users.id (use for FKs) */
  id: string;
  /** Supabase auth uid */
  authId: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  avatarUrl: string | null;
  roleName: RoleName;
  points: number;
  memberSince: string;
  createdAt: string;
}

function normalizeRole(rel: unknown): RoleName {
  const rec = Array.isArray(rel) ? rel[0] : rel;
  const name = (rec as { name?: string } | null | undefined)?.name;
  return (name as RoleName) ?? "BUYER";
}

/**
 * Returns the logged-in user's internal profile (not the raw auth user),
 * or null when not authenticated. Never redirects — callers decide.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const service = createServiceClient();
  const { data: row } = await service
    .from("users")
    .select(
      "id, auth_id, email, full_name, phone, avatar_url, points, created_at, roles(name)"
    )
    .eq("auth_id", user.id)
    .single();

  if (!row) return null;

  return {
    id: row.id as string,
    authId: row.auth_id as string,
    email: row.email as string,
    fullName: (row.full_name as string | null) ?? null,
    phone: (row.phone as string | null) ?? null,
    avatarUrl: (row.avatar_url as string | null) ?? null,
    roleName: normalizeRole(row.roles),
    points: (row.points as number | null) ?? 0,
    memberSince: row.created_at as string,
    createdAt: row.created_at as string,
  };
}

export async function requireUser(redirectTo = "/login"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(redirectTo);
  return user;
}

export async function requireRole(
  roles: RoleName[],
  fallback = "/"
): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.roleName)) redirect(fallback);
  return user;
}

export interface AdminContext {
  user: CurrentUser;
  service: SupabaseServiceClient;
}

/** Returns admin context or null (callers respond 401/403). */
export async function requireAdmin(): Promise<AdminContext | null> {
  const user = await getCurrentUser();
  if (!user || user.roleName !== "ADMIN") return null;
  return { user, service: createServiceClient() };
}

export interface SellerStore {
  id: string;
  name: string;
  slug: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  city: string | null;
  province: string | null;
  logoUrl: string | null;
  description: string | null;
}

/** The store owned by the current seller, or null if none yet. */
export async function getMyStore(userId: string): Promise<SellerStore | null> {
  const service = createServiceClient();
  const { data } = await service
    .from("stores")
    .select("id, name, slug, status, city, province, logo_url, description")
    .eq("owner_id", userId)
    .maybeSingle();
  if (!data) return null;
  return {
    id: data.id as string,
    name: data.name as string,
    slug: data.slug as string,
    status: data.status as SellerStore["status"],
    city: (data.city as string | null) ?? null,
    province: (data.province as string | null) ?? null,
    logoUrl: (data.logo_url as string | null) ?? null,
    description: (data.description as string | null) ?? null,
  };
}
