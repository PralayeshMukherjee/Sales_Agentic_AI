# AI-Driven Conversational Sales Agent

A comprehensive agentic AI solution for revolutionizing retail sales experiences across online and physical channels. This system emulates a top-tier sales associate through natural, personalized dialogue while orchestrating specialized worker agents to handle tasks from product discovery through checkout and post-purchase support.

## Problem Statement

Customers face fragmented experiences when moving between online browsing, mobile app shopping, messaging apps, and in-store interactions. Limited bandwidth among sales associates leads to missed up-sell and cross-sell opportunities. This solution aims to increase Average Order Value (AOV) and conversion rates by offering a unified, human-like conversational journey.

## Solution Overview

An intelligent agentic AI system featuring:

- **Sales Agent (Orchestrator)**: Central intelligence managing conversation flow, routing tasks, and maintaining context
- **6 Specialized Worker Agents**: Each handling specific aspects of the shopping experience
- **Multi-Channel Support**: Seamless experience across web, mobile, WhatsApp, Telegram, kiosk, and voice
- **Context Preservation**: Customers can switch channels without losing session data

## Architecture

### Sales Agent
The Sales Agent is the main orchestrator that:
- Manages multi-channel conversation flow
- Routes tasks to appropriate Worker Agents
- Handles context switching and session continuity
- Maintains customer state throughout the journey

### Worker Agents

1. **Recommendation Agent**
   - Analyzes customer profile, browsing history, and seasonal trends
   - Suggests products, bundles, and promotions
   - Personalizes recommendations based on preferences

2. **Inventory Agent**
   - Checks real-time stock across warehouses and stores
   - Offers "ship to home," "click & collect," or "in-store availability"
   - Provides nearest location with stock information

3. **Payment Agent**
   - Processes payments via multiple methods (credit card, UPI, gift cards)
   - Manages payment failures and retries
   - Secures transaction processing

4. **Fulfillment Agent**
   - Schedules delivery or reserve-in-store slots
   - Notifies logistics or store staff for pickup orders
   - Provides tracking information

5. **Loyalty and Offers Agent**
   - Applies loyalty points and coupon codes
   - Calculates final pricing and displays savings
   - Manages tier-based benefits

6. **Post-Purchase Support Agent**
   - Handles returns and exchanges
   - Tracks shipments
   - Solicits feedback

## Technology Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Icons**: Lucide React
- **State Management**: React Hooks

## Database Schema

- **customers**: Customer profiles with loyalty tier, points, and preferences
- **products**: Product catalog with SKUs, categories, attributes, and pricing
- **stores**: Store locations (warehouses, retail, flagship)
- **inventory**: Real-time stock levels across locations
- **orders**: Purchase history and order details
- **promotions**: Active promotions and discount codes
- **conversations**: Multi-channel conversation sessions
- **agent_interactions**: Logs of agent activities for analytics

## Features

### Multi-Channel Support
- Web chat interface
- Mobile app simulation
- WhatsApp/Telegram integration
- In-store kiosk
- Voice assistant compatibility

### Context Switching
- Seamless transition between channels
- Session and cart preservation
- Real-time synchronization

### End-to-End Flow
1. Product Discovery (Recommendation Agent)
2. Inventory Check (Inventory Agent)
3. Offer Application (Loyalty Agent)
4. Payment Processing (Payment Agent)
5. Fulfillment Scheduling (Fulfillment Agent)
6. Order Confirmation
7. Post-Purchase Support (Support Agent)

### Personalization
- Customer profile analysis
- Purchase history tracking
- Preference-based recommendations
- Loyalty tier benefits

## Demo Features

### Customer Profiles
- 12 synthetic customer profiles with varied loyalty tiers
- Demographics, purchase history, and channel preferences
- Points balances and tier-based benefits

### Product Catalog
- 15 products across multiple categories
- Electronics, Fashion, Home, Sports, Beauty
- Complete with attributes, pricing, and images

### Promotions
- WELCOME20: 20% off for new customers
- HOLIDAY15: 15% off holiday special
- SAVE50: $50 off orders above $500
- LOYALTY25: 25% off for loyal customers
- FLASH10: 10% flash sale

### Interactive Demo
- Real-time conversation interface
- Channel switching demonstration
- Quick command buttons
- Session context display
- Cart management

## Getting Started

### View the Presentation
Open `presentation.html` in a browser to view the 5-slide presentation covering:
1. Problem statement and solution overview
2. System architecture with Sales Agent and Worker Agents
3. Omnichannel capabilities
4. End-to-end transaction flow
5. Demo scenarios and business impact

Use arrow keys or navigation buttons to move between slides.

### Run the Application
The application is already built and ready to use. The interactive demo showcases:
- Customer selection
- Multi-channel conversations
- Agent orchestration
- End-to-end purchase flow
- Context switching capabilities

## Business Impact

### Expected Results
- **25% increase** in Average Order Value (AOV)
- **40% higher** conversion rates
- **45% reduction** in cart abandonment
- **3.5x more** cross-sell opportunities
- **90%** customer satisfaction score
- **24/7** availability without human intervention

### Use Cases
- E-commerce retail
- Fashion and apparel
- Electronics stores
- Multi-brand retailers
- Omnichannel businesses

## Data and System Assumptions

- Synthetic customer profiles with demographics, purchase history, loyalty tier, and device preferences
- Product catalog API with SKUs, categories, attributes, pricing, and images
- Inventory server with simulated real-time stock levels
- Payment gateway stub for authorizations and transactions
- Loyalty and promotions service with rules engine
- POS integration for in-store interactions

## Agent Interaction Logging

All agent interactions are logged to the database for:
- Analytics and insights
- Performance monitoring
- Customer journey analysis
- Agent optimization
- Business intelligence

## Security

- Row Level Security (RLS) enabled on all tables
- Secure payment processing
- Data encryption
- Access control policies
- Session management

## Future Enhancements

- Real-time notifications
- Advanced analytics dashboard
- AI-powered product recommendations with machine learning
- Voice interface integration
- AR/VR try-on experiences
- Predictive inventory management
- Advanced fraud detection
- Multi-language support

## License

This is a demonstration project for showcasing agentic AI capabilities in retail.
