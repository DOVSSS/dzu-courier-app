export type UserRole = 'USER' | 'RESTAURANT' | 'COURIER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
}

export interface OrderUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  
}

export type OrderType = 'FOOD' | 'TAXI' | 'COURIER' | 'PICKUP' | 'DINE_IN';

export type CourierVehicleType = 'CAR' | 'PICKUP' | 'TRUCK';

export interface OrderRestaurant {
  id: string;
  name: string;
  phone?: string | null;
  address?: string | null;
  lat?: number | null;
  lng?: number | null;
  section?: 'FOOD' | 'BEAUTY';
}

export interface Order {
  id: string;
  reference: string;
  status: string;
  type?: OrderType;
  courierId?: string | null;
  total: number;
  deliveryFee?: number;
  serviceFee?: number;
  deliveryAddress: string | null;
  deliveryLat?: number | null;
  deliveryLng?: number | null;
  destinationAddress?: string | null;
  destinationLat?: number | null;
  destinationLng?: number | null;
  vehicleType?: CourierVehicleType | null;
  outOfVillage?: boolean;
  comment: string | null;
  createdAt: string;
  updatedAt?: string;
  user: OrderUser | null;
  items: OrderItem[];
  restaurants?: OrderRestaurant[];
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY'
  | 'DELIVERING'
  | 'DELIVERED'
  | 'CANCELLED';