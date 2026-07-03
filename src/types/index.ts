export interface Category {
  id: string;
  slug: string;
  name_id: string;
  name_en: string;
  icon: string;
  sort_order: number;
}

export interface Store {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string | null;
  province: string | null;
  logo_url: string | null;
  rating: number;
  rating_count: number;
  chat_response_rate: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  created_at: string;
}

export interface Product {
  id: string;
  store_id: string;
  category_id: string | null;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  original_price: number | null;
  stock: number;
  weight_gram: number;
  material: string | null;
  size: string | null;
  images: string[];
  accent: string;
  rating: number;
  rating_count: number;
  sold_count: number;
  is_featured: boolean;
  status: "PENDING" | "APPROVED" | "REJECTED";
  created_at: string;
  // joined
  store?: Store;
  category?: Category;
}

export interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  selected: boolean;
  product: Product;
}

export interface Address {
  id: string;
  user_id: string;
  recipient_name: string;
  phone: string;
  full_address: string;
  city: string;
  postal_code: string;
  is_default: boolean;
}

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "COMPLETED"
  | "CANCELLED";

export interface Order {
  id: string;
  invoice_number: string;
  user_id: string;
  status: OrderStatus;
  subtotal: number;
  shipping_cost: number;
  discount: number;
  total: number;
  courier: string | null;
  tracking_number: string | null;
  recipient_name: string | null;
  shipping_address: string | null;
  recipient_phone: string | null;
  created_at: string;
  paid_at: string | null;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  store_id: string;
  product_name: string;
  product_image: string | null;
  product_accent?: string;
  price: number;
  quantity: number;
  subtotal: number;
}
