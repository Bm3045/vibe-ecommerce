export interface Product {
  _id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  image?: string;
  inStock: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
  name: string;
  price: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
  sessionId?: string;
}

export interface Receipt {
  orderId: string;
  customer: {
    name: string;
    email: string;
  };
  items: CartItem[];
  total: number;
  timestamp: string;
  status: string;
  shippingAddress: string;
  paymentMethod: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface CheckoutForm {
  name: string;
  email: string;
}