export type TableStatus = "available" | "occupied" | "reserved";
export type OrderType = "dine_in" | "takeaway";
export type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "refunded";
export type PaymentMethod = "cash" | "qris" | "card";
export type KitchenTicketStatus = "new" | "preparing" | "ready" | "cancelled";
export type ActorRole = "cashier" | "kitchen" | "owner" | "system";
export type DiscountPreset = 0 | 5 | 10;

export type Restaurant = {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  created_at: string;
};

export type Category = {
  id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  display_order: number;
  created_at: string;
};

export type Product = {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
  updated_at: string;
};

export type RestaurantTable = {
  id: string;
  restaurant_id: string;
  table_number: string;
  capacity: number;
  status: TableStatus;
};

export type Order = {
  id: string;
  restaurant_id: string;
  order_number: string;
  table_id: string | null;
  order_type: OrderType;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  subtotal: number;
  discount: number;
  total: number;
  notes: string | null;
  idempotency_key: string | null;
  created_at: string;
  completed_at: string | null;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  notes: string | null;
};

export type Payment = {
  id: string;
  order_id: string;
  payment_method: PaymentMethod;
  amount: number;
  payment_status: PaymentStatus;
  paid_at: string | null;
};

export type KitchenTicket = {
  id: string;
  order_id: string;
  status: KitchenTicketStatus;
  received_at: string;
  started_at: string | null;
  ready_at: string | null;
};

export type ActivityLog = {
  id: string;
  restaurant_id: string;
  actor_role: ActorRole;
  action: string;
  entity_type: string;
  entity_id: string | null;
  description: string;
  created_at: string;
};

export type DemoState = {
  id: string;
  generation: number;
  last_reset_at: string;
  next_reset_at: string;
  is_resetting: boolean;
};

type TableDef<Row extends Record<string, unknown>> = {
  Row: Row;
  Insert: Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};

export type CreatePaidOrderItemInput = {
  product_id: string;
  quantity: number;
  notes?: string | null;
};

export type CreatePaidOrderResult = {
  order_id: string;
  order_number: string;
  order_type: OrderType;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  table_id: string | null;
  subtotal: number;
  discount: number;
  total: number;
  created_at: string;
  is_duplicate: boolean;
};

export type UpdateKitchenStatusResult = {
  ticket_id: string;
  order_id: string;
  order_number: string;
  ticket_status: "preparing" | "ready";
  order_status: "preparing" | "ready";
  updated_at: string;
};

export type CompleteOrderResult = {
  order_id: string;
  order_number: string;
  order_status: "completed";
  table_id: string | null;
  completed_at: string;
};

export type CancelOrderResult = {
  order_id: string;
  order_number: string;
  order_status: "cancelled";
  payment_status: "refunded";
  ticket_status: "cancelled";
  table_id: string | null;
};

export type Database = {
  public: {
    Tables: {
      restaurants: TableDef<Restaurant>;
      categories: TableDef<Category>;
      products: TableDef<Product>;
      restaurant_tables: TableDef<RestaurantTable>;
      orders: TableDef<Order>;
      order_items: TableDef<OrderItem>;
      payments: TableDef<Payment>;
      kitchen_tickets: TableDef<KitchenTicket>;
      activity_logs: TableDef<ActivityLog>;
      demo_state: TableDef<DemoState>;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_paid_order: {
        Args: {
          p_order_type: OrderType;
          p_table_id: string | null;
          p_payment_method: PaymentMethod;
          p_discount_percent: DiscountPreset;
          p_items: CreatePaidOrderItemInput[];
          p_idempotency_key: string;
          p_notes?: string | null;
        };
        Returns: CreatePaidOrderResult;
      };
      update_kitchen_status: {
        Args: {
          p_ticket_id: string;
          p_new_status: "preparing" | "ready";
        };
        Returns: UpdateKitchenStatusResult;
      };
      complete_order: {
        Args: {
          p_order_id: string;
        };
        Returns: CompleteOrderResult;
      };
      cancel_order: {
        Args: {
          p_order_id: string;
          p_reason?: string | null;
        };
        Returns: CancelOrderResult;
      };
      upsert_product: {
        Args: {
          p_product_id: string | null;
          p_category_id: string;
          p_name: string;
          p_description: string | null;
          p_price: number;
          p_image_url: string | null;
          p_is_available: boolean;
        };
        Returns: Product;
      };
      check_rate_limit: {
        Args: {
          p_key: string;
          p_max_requests: number;
          p_window_seconds: number;
        };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
