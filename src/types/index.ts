export interface Employee {
  id: string;
  name: string;
  color: string;
  password?: string;
}
export interface User {
  id: string;
  name: string;
  role: 'admin' | 'employee';
  employeeId?: string;
}
export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
}
export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}
export interface Sale {
  id: string;
  items: CartItem[];
  totalAmount: number;
  employeeId: string;
  employeeName: string;
  timestamp: number;
  checkoutTimestamp: number;
}