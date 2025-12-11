import { useState, useEffect } from 'react';
import { ShoppingCart, Package, TrendingUp, Award, Box, Headphones } from 'lucide-react';
import { supabase } from './lib/supabase';
import { SalesAgent } from './agents/salesAgent';
import { ChatInterface } from './components/ChatInterface';
import { ChannelSwitcher } from './components/ChannelSwitcher';
import type { Customer } from './lib/database.types';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  agentType?: string;
}

function App() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [salesAgent, setSalesAgent] = useState<SalesAgent | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentChannel, setCurrentChannel] = useState('web');
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    const { data } = await supabase
      .from('customers')
      .select('*')
      .order('loyalty_tier', { ascending: false })
      .limit(12);

    if (data) {
      setCustomers(data);
    }
  };

  const startConversation = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setMessages([]);
    setShowDemo(true);

    const agent = new SalesAgent();
    await agent.initializeConversation(customer.id, currentChannel);

    setSalesAgent(agent);
    setMessages(agent.getMessages());
  };

  const handleSendMessage = async (message: string) => {
    if (!salesAgent) return;

    setIsLoading(true);
    try {
      await salesAgent.processMessage(message);
      setMessages([...salesAgent.getMessages()]);
    } catch (error) {
      console.error('Error processing message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChannelSwitch = async (newChannel: string) => {
    if (!salesAgent) return;

    setCurrentChannel(newChannel);
    await salesAgent.switchChannel(newChannel);
    setMessages([...salesAgent.getMessages()]);
  };

  const agentIcons = [
    { name: 'Recommendation', icon: TrendingUp, color: 'bg-blue-500' },
    { name: 'Inventory', icon: Box, color: 'bg-green-500' },
    { name: 'Payment', icon: ShoppingCart, color: 'bg-purple-500' },
    { name: 'Fulfillment', icon: Package, color: 'bg-orange-500' },
    { name: 'Loyalty', icon: Award, color: 'bg-yellow-500' },
    { name: 'Support', icon: Headphones, color: 'bg-red-500' }
  ];

  if (!showDemo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              AI-Driven Conversational Sales Agent
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience seamless omnichannel retail with intelligent agent orchestration
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Worker Agents</h2>
              <div className="grid grid-cols-2 gap-4">
                {agentIcons.map((agent) => {
                  const Icon = agent.icon;
                  return (
                    <div
                      key={agent.name}
                      className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <div className={`${agent.color} p-3 rounded-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <span className="font-medium text-gray-700">{agent.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Key Features</h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <div className="font-semibold text-gray-900">Multi-Channel Support</div>
                    <div className="text-gray-600 text-sm">Web, Mobile, WhatsApp, Telegram, Kiosk, Voice</div>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <div className="font-semibold text-gray-900">Context Preservation</div>
                    <div className="text-gray-600 text-sm">Seamless channel switching without losing session</div>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                  <div>
                    <div className="font-semibold text-gray-900">Intelligent Orchestration</div>
                    <div className="text-gray-600 text-sm">6 specialized agents working in harmony</div>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <div>
                    <div className="font-semibold text-gray-900">End-to-End Flow</div>
                    <div className="text-gray-600 text-sm">From recommendation to post-purchase support</div>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Select a Customer to Start Demo</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {customers.map((customer) => (
                <button
                  key={customer.id}
                  onClick={() => startConversation(customer)}
                  className="p-6 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:shadow-md transition-all text-left"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">{customer.name}</h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        customer.loyalty_tier === 'platinum'
                          ? 'bg-purple-100 text-purple-700'
                          : customer.loyalty_tier === 'gold'
                          ? 'bg-yellow-100 text-yellow-700'
                          : customer.loyalty_tier === 'silver'
                          ? 'bg-gray-100 text-gray-700'
                          : 'bg-orange-100 text-orange-700'
                      }`}
                    >
                      {customer.loyalty_tier}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{customer.email}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {customer.loyalty_points} points • {customer.preferred_channel || 'web'} user
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => setShowDemo(false)}
            className="text-blue-600 hover:text-blue-700 font-medium mb-4"
          >
            ← Back to Customer Selection
          </button>
          <div className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedCustomer?.name}</h2>
                <p className="text-gray-600">
                  {selectedCustomer?.loyalty_tier} Member • {selectedCustomer?.loyalty_points} Points
                </p>
              </div>
              <div className="flex gap-2">
                {agentIcons.map((agent) => {
                  const Icon = agent.icon;
                  return (
                    <div
                      key={agent.name}
                      className={`${agent.color} p-2 rounded-lg`}
                      title={agent.name}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ChatInterface
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              channel={currentChannel}
            />
          </div>

          <div className="space-y-6">
            <ChannelSwitcher
              currentChannel={currentChannel}
              onChannelChange={handleChannelSwitch}
            />

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">Try These Commands</h3>
              <div className="space-y-2">
                {[
                  'Show me recommendations',
                  'Add to cart',
                  'Check stock availability',
                  'Apply promo code WELCOME20',
                  'Proceed to checkout',
                  'Pay with credit card',
                  'Track my order'
                ].map((command) => (
                  <button
                    key={command}
                    onClick={() => handleSendMessage(command)}
                    disabled={isLoading}
                    className="w-full text-left px-4 py-2 text-sm bg-gray-50 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {command}
                  </button>
                ))}
              </div>
            </div>

            {salesAgent && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">Session Context</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Step:</span>
                    <span className="font-medium">{salesAgent.getContext().currentStep}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cart Items:</span>
                    <span className="font-medium">{salesAgent.getContext().cart.length}</span>
                  </div>
                  {salesAgent.getContext().cart.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cart Total:</span>
                      <span className="font-medium">
                        ${salesAgent.getContext().cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
