export type OrderStatus = "pending" | "processing" | "completed" | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  imageUrl: string;
  price: number;
  quantity: number;
}

export interface Shipping {
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  shipping: Shipping;
  createdAt: Date;
}

export interface NewOrderRequest {
  items: { productId: string; quantity: number }[];
  shipping: Shipping;
  idempotencyKey: string;
}
