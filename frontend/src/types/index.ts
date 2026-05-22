export type DriverStatus = 'active' | 'exception' | 'available' | 'offline';
export type OrderStatus = 'in_transit' | 'pending' | 'delivered' | 'exception';
export type ExceptionType =
  | 'flat_tire'
  | 'vehicle_breakdown'
  | 'route_closure'
  | 'driver_illness'
  | 'traffic_delay';
export type EventStatus = 'pending' | 'approved' | 'rejected';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Driver {
  id: string;
  name: string;
  status: DriverStatus;
  coordinates: Coordinates;
  capacity: number;
  current_load: number;
  assigned_order_id: string | null;
  vehicle: string;
}

export interface Order {
  id: string;
  customer_name: string;
  address: string;
  status: OrderStatus;
  assigned_driver_id: string | null;
  pickup_coordinates: Coordinates;
  delivery_coordinates: Coordinates;
  priority: string;
  package_size: string;
}

export interface AlternativeAction {
  action: string;
  reasoning: string;
  estimated_delay_minutes: number;
}

export interface AgentResponse {
  recommended_action: string;
  reasoning: string;
  estimated_delay_minutes: number;
  confidence_score: number;
  alternative_actions: AlternativeAction[];
  risk_factors: string[];
}

export interface ExceptionEvent {
  id: string;
  driver_id: string;
  order_id: string;
  exception_type: ExceptionType;
  description: string;
  agent_response: AgentResponse | null;
  status: EventStatus;
  timestamp: string;
}

export interface AppState {
  drivers: Driver[];
  orders: Order[];
  events: ExceptionEvent[];
}
