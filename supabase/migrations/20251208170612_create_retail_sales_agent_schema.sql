/*
  # Retail Sales Agent System Schema

  1. New Tables
    - `customers`
      - `id` (uuid, primary key)
      - `name` (text)
      - `email` (text, unique)
      - `phone` (text)
      - `loyalty_tier` (text: bronze, silver, gold, platinum)
      - `loyalty_points` (integer)
      - `preferred_channel` (text)
      - `demographics` (jsonb: age, location, preferences)
      - `created_at` (timestamptz)
    
    - `products`
      - `id` (uuid, primary key)
      - `sku` (text, unique)
      - `name` (text)
      - `category` (text)
      - `attributes` (jsonb: size, color, brand, etc.)
      - `price` (decimal)
      - `image_url` (text)
      - `description` (text)
      - `created_at` (timestamptz)
    
    - `stores`
      - `id` (uuid, primary key)
      - `name` (text)
      - `location` (text)
      - `address` (text)
      - `type` (text: warehouse, retail, flagship)
      - `created_at` (timestamptz)
    
    - `inventory`
      - `id` (uuid, primary key)
      - `product_id` (uuid, foreign key)
      - `store_id` (uuid, foreign key)
      - `quantity` (integer)
      - `updated_at` (timestamptz)
    
    - `orders`
      - `id` (uuid, primary key)
      - `customer_id` (uuid, foreign key)
      - `order_number` (text, unique)
      - `items` (jsonb: array of products)
      - `total_amount` (decimal)
      - `discount_applied` (decimal)
      - `status` (text: pending, confirmed, shipped, delivered, cancelled)
      - `fulfillment_type` (text: ship_to_home, click_collect, in_store)
      - `payment_method` (text)
      - `created_at` (timestamptz)
    
    - `promotions`
      - `id` (uuid, primary key)
      - `code` (text, unique)
      - `description` (text)
      - `discount_type` (text: percentage, fixed)
      - `discount_value` (decimal)
      - `valid_from` (timestamptz)
      - `valid_until` (timestamptz)
      - `active` (boolean, default true)
    
    - `conversations`
      - `id` (uuid, primary key)
      - `customer_id` (uuid, foreign key)
      - `session_id` (text, unique)
      - `channel` (text: web, mobile, whatsapp, telegram, kiosk, voice)
      - `messages` (jsonb: array of message history)
      - `context` (jsonb: current state, preferences, cart)
      - `status` (text: active, completed, abandoned)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `agent_interactions`
      - `id` (uuid, primary key)
      - `conversation_id` (uuid, foreign key)
      - `agent_type` (text: sales, recommendation, inventory, payment, fulfillment, loyalty, support)
      - `action` (text)
      - `input_data` (jsonb)
      - `output_data` (jsonb)
      - `timestamp` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated access
*/

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  loyalty_tier text DEFAULT 'bronze',
  loyalty_points integer DEFAULT 0,
  preferred_channel text,
  demographics jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text UNIQUE NOT NULL,
  name text NOT NULL,
  category text NOT NULL,
  attributes jsonb DEFAULT '{}',
  price decimal(10,2) NOT NULL,
  image_url text,
  description text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  location text NOT NULL,
  address text,
  type text DEFAULT 'retail',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  store_id uuid REFERENCES stores(id) ON DELETE CASCADE,
  quantity integer DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  order_number text UNIQUE NOT NULL,
  items jsonb DEFAULT '[]',
  total_amount decimal(10,2) NOT NULL,
  discount_applied decimal(10,2) DEFAULT 0,
  status text DEFAULT 'pending',
  fulfillment_type text,
  payment_method text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  description text,
  discount_type text NOT NULL,
  discount_value decimal(10,2) NOT NULL,
  valid_from timestamptz DEFAULT now(),
  valid_until timestamptz,
  active boolean DEFAULT true
);

CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  session_id text UNIQUE NOT NULL,
  channel text NOT NULL,
  messages jsonb DEFAULT '[]',
  context jsonb DEFAULT '{}',
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agent_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE,
  agent_type text NOT NULL,
  action text NOT NULL,
  input_data jsonb DEFAULT '{}',
  output_data jsonb DEFAULT '{}',
  timestamp timestamptz DEFAULT now()
);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to products"
  ON products FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read access to stores"
  ON stores FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read access to inventory"
  ON inventory FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read access to promotions"
  ON promotions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public access to customers"
  ON customers FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public access to orders"
  ON orders FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public access to conversations"
  ON conversations FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public access to agent interactions"
  ON agent_interactions FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);