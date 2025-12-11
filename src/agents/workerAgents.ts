import { supabase } from '../lib/supabase';
import type { Customer, Product } from '../lib/database.types';

export interface AgentResponse {
  success: boolean;
  data?: unknown;
  message: string;
  agentType: string;
}

export class RecommendationAgent {
  async analyze(customer: Customer, context: Record<string, unknown>): Promise<AgentResponse> {
    const preferences = (customer.demographics as { preferences?: string[] })?.preferences || [];

    let query = supabase
      .from('products')
      .select('*')
      .limit(5);

    if (preferences.length > 0) {
      const categoryMap: Record<string, string> = {
        'fashion': 'Fashion',
        'electronics': 'Electronics',
        'tech': 'Electronics',
        'home': 'Home',
        'sports': 'Sports',
        'beauty': 'Beauty',
        'gaming': 'Electronics'
      };

      const categories = preferences.map(p => categoryMap[p.toLowerCase()]).filter(Boolean);
      if (categories.length > 0) {
        query = query.in('category', categories);
      }
    }

    const { data: products, error } = await query;

    if (error || !products) {
      return {
        success: false,
        message: 'Unable to fetch recommendations',
        agentType: 'recommendation'
      };
    }

    const currentPromos = context.currentPromotions as Array<{ code: string; description: string }> || [];
    const bundles = this.createBundles(products);

    return {
      success: true,
      data: {
        products,
        bundles,
        promotions: currentPromos
      },
      message: `Found ${products.length} personalized recommendations based on your interests in ${preferences.join(', ')}`,
      agentType: 'recommendation'
    };
  }

  private createBundles(products: Product[]) {
    if (products.length < 2) return [];

    return [{
      name: 'Popular Bundle',
      items: products.slice(0, 2),
      discount: 10,
      savings: products.slice(0, 2).reduce((sum, p) => sum + p.price, 0) * 0.1
    }];
  }
}

export class InventoryAgent {
  async checkStock(productId: string, preferredLocation?: string): Promise<AgentResponse> {
    const { data: inventory, error } = await supabase
      .from('inventory')
      .select(`
        *,
        product:products(*),
        store:stores(*)
      `)
      .eq('product_id', productId);

    if (error || !inventory) {
      return {
        success: false,
        message: 'Unable to check inventory',
        agentType: 'inventory'
      };
    }

    const availability = inventory.map((item: unknown) => {
      const inv = item as { quantity: number; store: { name: string; location: string; type: string } };
      return {
        store: inv.store.name,
        location: inv.store.location,
        type: inv.store.type,
        quantity: inv.quantity,
        available: inv.quantity > 0,
        options: this.getAvailabilityOptions(inv.quantity, inv.store.type)
      };
    });

    const nearestStore = preferredLocation
      ? availability.find(a => a.location.toLowerCase() === preferredLocation.toLowerCase())
      : availability.find(a => a.quantity > 0);

    return {
      success: true,
      data: {
        availability,
        nearestStore
      },
      message: nearestStore
        ? `Available at ${nearestStore.store} (${nearestStore.quantity} in stock)`
        : 'Currently out of stock at all locations',
      agentType: 'inventory'
    };
  }

  private getAvailabilityOptions(quantity: number, storeType: string) {
    const options = [];
    if (quantity > 0) {
      options.push('ship_to_home');
      if (storeType !== 'warehouse') {
        options.push('click_collect', 'in_store');
      }
    }
    return options;
  }
}

export class PaymentAgent {
  async processPayment(
    amount: number,
    method: string,
    customerId: string
  ): Promise<AgentResponse> {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const failureRate = 0.05;
    const shouldFail = Math.random() < failureRate;

    if (shouldFail) {
      return {
        success: false,
        message: 'Payment declined. Please try another payment method.',
        agentType: 'payment'
      };
    }

    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    return {
      success: true,
      data: {
        transactionId,
        amount,
        method,
        customerId,
        status: 'authorized',
        timestamp: new Date().toISOString()
      },
      message: `Payment of $${amount.toFixed(2)} processed successfully via ${method}`,
      agentType: 'payment'
    };
  }

  async retryPayment(_transactionId: string, newMethod: string): Promise<AgentResponse> {
    return this.processPayment(0, newMethod, '');
  }
}

export class FulfillmentAgent {
  async scheduleFulfillment(
    orderId: string,
    type: 'ship_to_home' | 'click_collect' | 'in_store',
    storeId?: string
  ): Promise<AgentResponse> {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + (type === 'ship_to_home' ? 3 : 1));

    const fulfillmentDetails = {
      orderId,
      type,
      estimatedDate: deliveryDate.toISOString(),
      trackingNumber: type === 'ship_to_home' ? `TRACK-${Date.now()}` : undefined,
      storeId: type !== 'ship_to_home' ? storeId : undefined
    };

    const messages = {
      'ship_to_home': `Order scheduled for home delivery. Expected arrival: ${deliveryDate.toLocaleDateString()}`,
      'click_collect': `Order ready for pickup at store by ${deliveryDate.toLocaleDateString()}`,
      'in_store': 'Item reserved for in-store pickup today'
    };

    return {
      success: true,
      data: fulfillmentDetails,
      message: messages[type],
      agentType: 'fulfillment'
    };
  }
}

export class LoyaltyAgent {
  async applyOffers(
    customerId: string,
    cartTotal: number,
    promoCode?: string
  ): Promise<AgentResponse> {
    const { data: customer } = await supabase
      .from('customers')
      .select('*')
      .eq('id', customerId)
      .maybeSingle();

    if (!customer) {
      return {
        success: false,
        message: 'Customer not found',
        agentType: 'loyalty'
      };
    }

    const typedCustomer = customer as { loyalty_tier: string; loyalty_points: number };

    let discount = 0;
    let pointsEarned = Math.floor(cartTotal * 0.05);
    const appliedOffers: Array<{
      type: string;
      code: string;
      description: string | null;
      discount: number;
    }> = [];

    if (promoCode) {
      const { data: promo } = await supabase
        .from('promotions')
        .select('*')
        .eq('code', promoCode)
        .eq('active', true)
        .maybeSingle();

      if (promo) {
        const typedPromo = promo as { discount_type: string; discount_value: number; code: string; description: string | null };
        if (typedPromo.discount_type === 'percentage') {
          discount = cartTotal * (typedPromo.discount_value / 100);
        } else {
          discount = typedPromo.discount_value;
        }
        appliedOffers.push({
          type: 'promo_code',
          code: typedPromo.code,
          description: typedPromo.description,
          discount
        });
      }
    }

    const tierBonuses: Record<string, number> = {
      'bronze': 0,
      'silver': 1.5,
      'gold': 2,
      'platinum': 3
    };

    const tierBonus = tierBonuses[typedCustomer.loyalty_tier] || 0;
    pointsEarned = Math.floor(pointsEarned * (tierBonus > 0 ? tierBonus : 1));

    return {
      success: true,
      data: {
        discount,
        pointsEarned,
        currentPoints: typedCustomer.loyalty_points,
        newTotal: cartTotal - discount,
        savings: discount,
        appliedOffers
      },
      message: `${discount > 0 ? `$${discount.toFixed(2)} discount applied! ` : ''}You'll earn ${pointsEarned} loyalty points on this purchase.`,
      agentType: 'loyalty'
    };
  }
}

export class SupportAgent {
  async handlePostPurchase(
    orderId: string,
    action: 'track' | 'return' | 'exchange' | 'feedback'
  ): Promise<AgentResponse> {
    const { data: order } = await supabase
      .from('orders')
      .select('*')
      .eq('order_number', orderId)
      .maybeSingle();

    if (!order) {
      return {
        success: false,
        message: 'Order not found',
        agentType: 'support'
      };
    }

    const typedOrder = order as { status: string; fulfillment_type: string };

    const actions = {
      track: {
        message: `Order ${orderId} is ${typedOrder.status}. ${typedOrder.fulfillment_type === 'ship_to_home' ? 'Tracking number: TRACK-123456' : 'Ready for pickup'}`,
        data: { status: typedOrder.status, orderId }
      },
      return: {
        message: 'Return initiated. You will receive a return label via email within 24 hours.',
        data: { returnId: `RET-${Date.now()}`, orderId }
      },
      exchange: {
        message: 'Exchange request received. Our team will contact you within 24 hours.',
        data: { exchangeId: `EXC-${Date.now()}`, orderId }
      },
      feedback: {
        message: 'Thank you for your feedback! We value your input.',
        data: { feedbackId: `FB-${Date.now()}`, orderId }
      }
    };

    const response = actions[action];

    return {
      success: true,
      data: response.data,
      message: response.message,
      agentType: 'support'
    };
  }
}
