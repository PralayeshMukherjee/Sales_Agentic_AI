export interface Database {
  public: {
    Tables: {
      customers: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string | null;
          loyalty_tier: string;
          loyalty_points: number;
          preferred_channel: string | null;
          demographics: Record<string, unknown>;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['customers']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['customers']['Insert']>;
      };
      products: {
        Row: {
          id: string;
          sku: string;
          name: string;
          category: string;
          attributes: Record<string, unknown>;
          price: number;
          image_url: string | null;
          description: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['products']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['products']['Insert']>;
      };
      stores: {
        Row: {
          id: string;
          name: string;
          location: string;
          address: string | null;
          type: string;
          created_at: string;
        };
      };
      inventory: {
        Row: {
          id: string;
          product_id: string;
          store_id: string;
          quantity: number;
          updated_at: string;
        };
      };
      orders: {
        Row: {
          id: string;
          customer_id: string | null;
          order_number: string;
          items: Array<{
            sku: string;
            name: string;
            price: number;
            quantity: number;
          }>;
          total_amount: number;
          discount_applied: number;
          status: string;
          fulfillment_type: string | null;
          payment_method: string | null;
          created_at: string;
        };
        Insert: {
          customer_id: string;
          order_number: string;
          items: Array<{
            sku: string;
            name: string;
            price: number;
            quantity: number;
          }>;
          total_amount: number;
          discount_applied: number;
          status: string;
          fulfillment_type: string | null;
          payment_method: string | null;
        };
      };
      promotions: {
        Row: {
          id: string;
          code: string;
          description: string | null;
          discount_type: string;
          discount_value: number;
          valid_from: string;
          valid_until: string | null;
          active: boolean;
        };
      };
      conversations: {
        Row: {
          id: string;
          customer_id: string;
          session_id: string;
          channel: string;
          messages: Array<{
            role: string;
            content: string;
            timestamp: string;
          }>;
          context: Record<string, unknown>;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          customer_id: string;
          session_id: string;
          channel: string;
          messages: Array<{
            role: string;
            content: string;
            timestamp: string;
          }>;
          context: Record<string, unknown>;
          status: string;
        };
        Update: {
          messages?: Array<{
            role: string;
            content: string;
            timestamp: string;
          }>;
          context?: Record<string, unknown>;
          status?: string;
          updated_at?: string;
        };
      };
      agent_interactions: {
        Row: {
          id: string;
          conversation_id: string;
          agent_type: string;
          action: string;
          input_data: Record<string, unknown>;
          output_data: Record<string, unknown>;
          timestamp: string;
        };
        Insert: {
          conversation_id: string;
          agent_type: string;
          action: string;
          input_data: Record<string, unknown>;
          output_data: Record<string, unknown>;
        };
      };
    };
  };
}

export type Customer = Database['public']['Tables']['customers']['Row'];
export type Product = Database['public']['Tables']['products']['Row'];
export type Store = Database['public']['Tables']['stores']['Row'];
export type Inventory = Database['public']['Tables']['inventory']['Row'];
export type Order = Database['public']['Tables']['orders']['Row'];
export type Promotion = Database['public']['Tables']['promotions']['Row'];
export type Conversation = Database['public']['Tables']['conversations']['Row'];
export type AgentInteraction = Database['public']['Tables']['agent_interactions']['Row'];
