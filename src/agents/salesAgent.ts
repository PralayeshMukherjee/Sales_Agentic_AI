import { supabase } from '../lib/supabase';
import type { Customer } from '../lib/database.types';
import {
  RecommendationAgent,
  InventoryAgent,
  PaymentAgent,
  FulfillmentAgent,
  LoyaltyAgent,
  SupportAgent
} from './workerAgents';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  agentType?: string;
}

interface ConversationContext {
  customerId: string;
  channel: string;
  cart: Array<{
    productId: string;
    productName: string;
    price: number;
    quantity: number;
  }>;
  currentStep: 'greeting' | 'browsing' | 'product_details' | 'checkout' | 'payment' | 'confirmation' | 'support';
  selectedProducts: string[];
  promoCode?: string;
  fulfillmentType?: 'ship_to_home' | 'click_collect' | 'in_store';
  paymentMethod?: string;
  orderId?: string;
}

export class SalesAgent {
  private recommendationAgent: RecommendationAgent;
  private inventoryAgent: InventoryAgent;
  private paymentAgent: PaymentAgent;
  private fulfillmentAgent: FulfillmentAgent;
  private loyaltyAgent: LoyaltyAgent;
  private supportAgent: SupportAgent;

  private conversationId: string | null = null;
  private context: ConversationContext;
  private messages: Message[] = [];

  constructor() {
    this.recommendationAgent = new RecommendationAgent();
    this.inventoryAgent = new InventoryAgent();
    this.paymentAgent = new PaymentAgent();
    this.fulfillmentAgent = new FulfillmentAgent();
    this.loyaltyAgent = new LoyaltyAgent();
    this.supportAgent = new SupportAgent();

    this.context = {
      customerId: '',
      channel: 'web',
      cart: [],
      currentStep: 'greeting',
      selectedProducts: []
    };
  }

  async initializeConversation(customerId: string, channel: string): Promise<void> {
    this.context.customerId = customerId;
    this.context.channel = channel;

    const { data: customer } = await supabase
      .from('customers')
      .select('*')
      .eq('id', customerId)
      .maybeSingle();

    if (!customer) {
      throw new Error('Customer not found');
    }

    const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const { data: conversation } = await supabase
      .from('conversations')
      .insert({
        customer_id: customerId,
        session_id: sessionId,
        channel,
        messages: [],
        context: this.context as unknown as Record<string, unknown>,
        status: 'active'
      } as never)
      .select()
      .single();

    if (conversation) {
      this.conversationId = (conversation as { id: string }).id;
    }

    const greetingMessage = this.generateGreeting(customer);
    await this.addMessage('assistant', greetingMessage, 'sales');
  }

  async switchChannel(newChannel: string): Promise<string> {
    const oldChannel = this.context.channel;
    this.context.channel = newChannel;

    await this.updateConversation();

    const message = `Seamlessly switched from ${oldChannel} to ${newChannel}. Your session and cart have been preserved.`;
    await this.addMessage('system', message, 'sales');

    return message;
  }

  async processMessage(userMessage: string): Promise<string> {
    await this.addMessage('user', userMessage, 'sales');

    const intent = this.detectIntent(userMessage);
    let response = '';

    switch (intent) {
      case 'browse':
        response = await this.handleBrowsing();
        break;
      case 'product_inquiry':
        response = await this.handleProductInquiry(userMessage);
        break;
      case 'add_to_cart':
        response = await this.handleAddToCart(userMessage);
        break;
      case 'check_inventory':
        response = await this.handleInventoryCheck(userMessage);
        break;
      case 'apply_promo':
        response = await this.handlePromoCode(userMessage);
        break;
      case 'checkout':
        response = await this.handleCheckout();
        break;
      case 'payment':
        response = await this.handlePayment(userMessage);
        break;
      case 'support':
        response = await this.handleSupport(userMessage);
        break;
      default:
        response = await this.handleGeneral(userMessage);
    }

    await this.addMessage('assistant', response, 'sales');
    return response;
  }

  private detectIntent(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('browse') || lowerMessage.includes('show') || lowerMessage.includes('recommend')) {
      return 'browse';
    }
    if (lowerMessage.includes('add to cart') || lowerMessage.includes('add this') || lowerMessage.includes('buy')) {
      return 'add_to_cart';
    }
    if (lowerMessage.includes('stock') || lowerMessage.includes('available') || lowerMessage.includes('inventory')) {
      return 'check_inventory';
    }
    if (lowerMessage.includes('promo') || lowerMessage.includes('coupon') || lowerMessage.includes('discount')) {
      return 'apply_promo';
    }
    if (lowerMessage.includes('checkout') || lowerMessage.includes('purchase') || lowerMessage.includes('complete')) {
      return 'checkout';
    }
    if (lowerMessage.includes('pay') || lowerMessage.includes('card') || lowerMessage.includes('payment')) {
      return 'payment';
    }
    if (lowerMessage.includes('track') || lowerMessage.includes('return') || lowerMessage.includes('exchange')) {
      return 'support';
    }
    if (lowerMessage.includes('details') || lowerMessage.includes('tell me more') || lowerMessage.includes('about')) {
      return 'product_inquiry';
    }

    return 'general';
  }

  private async handleBrowsing(): Promise<string> {
    const { data: customer } = await supabase
      .from('customers')
      .select('*')
      .eq('id', this.context.customerId)
      .single();

    const { data: promos } = await supabase
      .from('promotions')
      .select('*')
      .eq('active', true);

    const result = await this.recommendationAgent.analyze(customer as never, {
      currentPromotions: promos || []
    });

    await this.logAgentInteraction('recommendation', 'analyze_preferences', {
      customerId: this.context.customerId
    }, result.data);

    this.context.currentStep = 'browsing';
    await this.updateConversation();

    return result.message;
  }

  private async handleProductInquiry(_message: string): Promise<string> {
    const { data: products } = await supabase
      .from('products')
      .select('*')
      .limit(3);

    if (products && products.length > 0) {
      const product = products[0] as { name: string; description: string; price: number };
      return `Let me tell you about ${product.name}: ${product.description}. It's priced at $${product.price}. Would you like to check availability or add it to your cart?`;
    }

    return 'I can help you find the perfect product. What are you looking for today?';
  }

  private async handleAddToCart(_message: string): Promise<string> {
    const { data: products } = await supabase
      .from('products')
      .select('*')
      .limit(1);

    if (products && products.length > 0) {
      const product = products[0] as { id: string; name: string; price: number };
      this.context.cart.push({
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: 1
      });

      this.context.currentStep = 'product_details';
      await this.updateConversation();

      return `Great! I've added ${product.name} to your cart. Your current total is $${this.getCartTotal().toFixed(2)}. Would you like to continue shopping or proceed to checkout?`;
    }

    return 'Please select a product to add to your cart.';
  }

  private async handleInventoryCheck(_message: string): Promise<string> {
    if (this.context.cart.length === 0) {
      return 'Please add items to your cart first.';
    }

    const productId = this.context.cart[0].productId;
    const { data: customer } = await supabase
      .from('customers')
      .select('*')
      .eq('id', this.context.customerId)
      .single();

    const location = customer ? ((customer as { demographics: Record<string, unknown> }).demographics as { location?: string })?.location : undefined;

    const result = await this.inventoryAgent.checkStock(productId, location);

    await this.logAgentInteraction('inventory', 'check_stock', {
      productId,
      location
    }, result.data);

    return result.message;
  }

  private async handlePromoCode(message: string): Promise<string> {
    const codeMatch = message.match(/\b[A-Z0-9]{5,15}\b/);
    const promoCode = codeMatch ? codeMatch[0] : 'WELCOME20';

    this.context.promoCode = promoCode;
    this.context.currentStep = 'checkout';

    const result = await this.loyaltyAgent.applyOffers(
      this.context.customerId,
      this.getCartTotal(),
      promoCode
    );

    await this.logAgentInteraction('loyalty', 'apply_offers', {
      customerId: this.context.customerId,
      promoCode
    }, result.data);

    await this.updateConversation();

    return result.message;
  }

  private async handleCheckout(): Promise<string> {
    if (this.context.cart.length === 0) {
      return 'Your cart is empty. Please add items before checking out.';
    }

    this.context.currentStep = 'checkout';
    await this.updateConversation();

    const loyaltyResult = await this.loyaltyAgent.applyOffers(
      this.context.customerId,
      this.getCartTotal(),
      this.context.promoCode
    );

    await this.logAgentInteraction('loyalty', 'calculate_total', {
      cart: this.context.cart
    }, loyaltyResult.data);

    const data = loyaltyResult.data as { newTotal: number; savings: number };

    return `Ready to checkout! Your total is $${data.newTotal.toFixed(2)} ${data.savings > 0 ? `(You saved $${data.savings.toFixed(2)}!)` : ''}. How would you like to pay? (credit card, UPI, or gift card)`;
  }

  private async handlePayment(message: string): Promise<string> {
    const paymentMethods: Record<string, string> = {
      'credit': 'credit_card',
      'card': 'credit_card',
      'upi': 'upi',
      'gift': 'gift_card'
    };

    let paymentMethod = 'credit_card';
    for (const [key, value] of Object.entries(paymentMethods)) {
      if (message.toLowerCase().includes(key)) {
        paymentMethod = value;
        break;
      }
    }

    this.context.paymentMethod = paymentMethod;
    this.context.currentStep = 'payment';

    const loyaltyResult = await this.loyaltyAgent.applyOffers(
      this.context.customerId,
      this.getCartTotal(),
      this.context.promoCode
    );

    const loyaltyData = loyaltyResult.data as { newTotal: number };

    const paymentResult = await this.paymentAgent.processPayment(
      loyaltyData.newTotal,
      paymentMethod,
      this.context.customerId
    );

    await this.logAgentInteraction('payment', 'process_payment', {
      amount: loyaltyData.newTotal,
      method: paymentMethod
    }, paymentResult.data);

    if (!paymentResult.success) {
      return paymentResult.message + ' Would you like to try another payment method?';
    }

    const fulfillmentType = this.context.fulfillmentType || 'ship_to_home';
    const orderNumber = `ORD-${Date.now()}`;

    await supabase.from('orders').insert({
      customer_id: this.context.customerId,
      order_number: orderNumber,
      items: this.context.cart.map(item => ({
        sku: item.productId,
        name: item.productName,
        price: item.price,
        quantity: item.quantity
      })),
      total_amount: loyaltyData.newTotal,
      discount_applied: this.getCartTotal() - loyaltyData.newTotal,
      status: 'confirmed',
      fulfillment_type: fulfillmentType,
      payment_method: paymentMethod
    } as never);

    this.context.orderId = orderNumber;

    const fulfillmentResult = await this.fulfillmentAgent.scheduleFulfillment(
      orderNumber,
      fulfillmentType
    );

    await this.logAgentInteraction('fulfillment', 'schedule', {
      orderId: orderNumber,
      type: fulfillmentType
    }, fulfillmentResult.data);

    this.context.currentStep = 'confirmation';
    await this.updateConversation();

    return `${paymentResult.message}\n\nOrder confirmed! ${fulfillmentResult.message}\n\nOrder Number: ${orderNumber}\n\nThank you for shopping with us! You can track your order anytime.`;
  }

  private async handleSupport(message: string): Promise<string> {
    if (!this.context.orderId) {
      return 'Please provide your order number for support.';
    }

    let action: 'track' | 'return' | 'exchange' | 'feedback' = 'track';
    if (message.toLowerCase().includes('return')) action = 'return';
    if (message.toLowerCase().includes('exchange')) action = 'exchange';
    if (message.toLowerCase().includes('feedback')) action = 'feedback';

    const result = await this.supportAgent.handlePostPurchase(
      this.context.orderId,
      action
    );

    await this.logAgentInteraction('support', action, {
      orderId: this.context.orderId
    }, result.data);

    return result.message;
  }

  private async handleGeneral(_message: string): Promise<string> {
    return `I'm here to help you with your shopping! You can:\n- Browse products\n- Check inventory\n- Add items to cart\n- Apply promo codes\n- Checkout\n- Track orders\n\nWhat would you like to do?`;
  }

  private generateGreeting(customer: Customer | null): string {
    if (!customer) {
      return 'Welcome! How can I assist you today?';
    }
    const timeOfDay = new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening';
    return `Good ${timeOfDay}, ${customer.name}! Welcome back. As a ${customer.loyalty_tier} member with ${customer.loyalty_points} points, you have access to exclusive offers. How can I assist you today?`;
  }

  private getCartTotal(): number {
    return this.context.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  private async addMessage(role: 'user' | 'assistant' | 'system', content: string, agentType: string): Promise<void> {
    const message: Message = {
      role,
      content,
      timestamp: new Date().toISOString(),
      agentType
    };

    this.messages.push(message);
    await this.updateConversation();
  }

  private async updateConversation(): Promise<void> {
    if (!this.conversationId) return;

    await supabase
      .from('conversations')
      .update({
        messages: this.messages as never,
        context: this.context as unknown as Record<string, unknown>,
        updated_at: new Date().toISOString()
      } as never)
      .eq('id', this.conversationId);
  }

  private async logAgentInteraction(
    agentType: string,
    action: string,
    inputData: Record<string, unknown>,
    outputData: unknown
  ): Promise<void> {
    if (!this.conversationId) return;

    await supabase.from('agent_interactions').insert({
      conversation_id: this.conversationId,
      agent_type: agentType,
      action,
      input_data: inputData,
      output_data: outputData as Record<string, unknown>
    } as never);
  }

  getMessages(): Message[] {
    return this.messages;
  }

  getContext(): ConversationContext {
    return this.context;
  }
}
