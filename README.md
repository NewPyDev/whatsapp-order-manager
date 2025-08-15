# 🚀 WhatsApp Order Management System

A **commercial-ready, multi-tenant SaaS solution** for e-commerce businesses to manage orders from Google Forms/Sheets and send WhatsApp confirmations.

![Dashboard Preview](https://placehold.co/800x400?text=WhatsApp+Order+Management+Dashboard)

## ✨ Features

### 🏢 **Multi-Tenant Architecture**
- Support unlimited businesses with isolated data
- Individual business configurations and branding
- Scalable API structure with business-specific endpoints

### 📊 **Professional Dashboard**
- Beautiful, responsive UI with business branding
- Real-time metrics (total orders, pending, confirmed, delivered)
- Usage tracking with progress bars for subscription limits
- Professional navigation and quick actions

### 📋 **Complete Order Management**
- Professional order table with search, filter, and pagination
- Order details including customer info, products, quantities, notes
- Status management and tracking
- Bulk selection capabilities

### 💬 **WhatsApp Integration**
- Template system with business-specific messaging
- Variable replacement (customerName, product, businessName, orderNumber)
- Multiple template types (confirmation, shipping, delivery, follow-up)
- WhatsApp Web URL generation for message sending

### 💼 **Commercial Features**
- Usage tracking and billing preparation
- Subscription tier management (Starter, Professional, Enterprise)
- Plan limits enforcement with upgrade prompts
- Professional branding and white-label ready

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm/yarn/pnpm

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/whatsapp-order-manager.git
cd whatsapp-order-manager
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.local.example .env.local
# Edit .env.local with your Google Sheets URLs
```

4. **Run the development server**
```bash
npm run dev
```

5. **Open your browser**
- Demo Electronics Store: `http://localhost:3000/demo-store/dashboard`
- Fashion Boutique: `http://localhost:3000/fashion-boutique/dashboard`

## 🧪 Live Demo

### Demo Businesses Available:

#### 📱 **Demo Electronics Store**
- **URL**: `/demo-store/dashboard`
- **Plan**: Professional (1000 orders/2000 messages)
- **Sample Data**: 5 electronics orders
- **Features**: Wireless headphones, smartphone cases, bluetooth speakers

#### 👗 **Fashion Boutique**
- **URL**: `/fashion-boutique/dashboard`
- **Plan**: Starter (100 orders/200 messages)
- **Sample Data**: 4 fashion orders
- **Features**: Designer dresses, handbags, sunglasses, silk scarves

## 📖 API Documentation

### Get Orders
```bash
GET /api/business/{businessId}/orders
```

**Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)
- `search` - Search term for customers/products
- `status` - Filter by order status
- `sortBy` - Sort field (default: timestamp)
- `sortOrder` - Sort direction (asc/desc)

**Example:**
```bash
curl "http://localhost:3000/api/business/demo-store/orders?limit=5"
```

### Update Order Status
```bash
POST /api/business/{businessId}/orders
```

**Body:**
```json
{
  "action": "updateStatus",
  "orderIds": ["order-1", "order-2"],
  "newStatus": "confirmed"
}
```

## 🔧 Configuration

### Adding a New Business

1. **Edit `src/lib/business-config.ts`**:
```typescript
'your-business-id': {
  id: 'your-business-id',
  name: 'Your Business Name',
  logo: 'https://your-logo-url.com/logo.png',
  primaryColor: '#your-brand-color',
  googleSheetUrl: 'your-google-sheet-csv-url',
  whatsappTemplates: {
    confirmation: 'Hello {customerName}! Your order for {product} is confirmed...',
    // ... other templates
  },
  subscription: {
    plan: 'professional',
    ordersLimit: 1000,
    messagesLimit: 2000
  }
}
```

2. **Access your dashboard**: `http://localhost:3000/your-business-id/dashboard`

### Google Sheets Integration

1. **Create a Google Form** for order collection
2. **Link to Google Sheets** to store responses
3. **Get CSV export URL**: `File > Share > Publish to web > CSV`
4. **Add URL to business config** in `.env.local`

**Required CSV Headers:**
- Customer Name (name, customer_name, full name)
- Phone Number (phone, phone_number, mobile, whatsapp)
- Product (product, item, product_name)
- Email (optional)
- Quantity (optional)
- Notes (optional)

## 🏗️ Architecture

### Tech Stack
- **Framework**: Next.js 15 with TypeScript
- **Styling**: Tailwind CSS with custom business theming
- **Architecture**: Multi-tenant with business isolation
- **Data Source**: Google Sheets CSV (easily replaceable with database)
- **Messaging**: WhatsApp Web URL scheme (no API keys required)

### Project Structure
```
src/
├── app/
│   ├── [businessId]/
│   │   ├── layout.tsx          # Business-specific layout
│   │   └── dashboard/
│   │       └── page.tsx        # Main dashboard
│   └── api/
│       └── business/
│           └── [businessId]/
│               └── orders/
│                   └── route.ts # Orders API
├── components/
│   └── business/
│       └── OrderTable.tsx      # Professional order table
└── lib/
    ├── business-config.ts      # Business configurations
    └── csv-parser.ts          # CSV parsing utilities
```

## 💰 Commercial Use

### Subscription Tiers

#### 🟢 **Starter Plan**
- 100 orders/month
- 200 WhatsApp messages/month
- Basic templates
- Email support

#### 🔵 **Professional Plan**
- 1,000 orders/month
- 2,000 WhatsApp messages/month
- Custom branding
- Analytics dashboard
- Priority support

#### 🟣 **Enterprise Plan**
- Unlimited orders
- Unlimited messages
- White-label solution
- API access
- Custom integrations
- Dedicated support

### Revenue Model
- **Monthly subscriptions** based on usage tiers
- **Usage-based billing** for overages
- **White-label licensing** for resellers
- **Custom enterprise** solutions

## 🚀 Deployment

### Vercel (Recommended)
1. **Push to GitHub**
2. **Connect to Vercel**
3. **Deploy automatically**
4. **Add environment variables** in Vercel dashboard

### Other Platforms
- **Netlify**: Full Next.js support
- **AWS Amplify**: Scalable hosting
- **Railway**: Simple deployment
- **DigitalOcean App Platform**: Cost-effective

## 🔒 Security & Compliance

- **Data encryption** for sensitive business information
- **GDPR compliance** utilities ready
- **Audit logging** for business actions
- **Secure API key management**
- **Rate limiting** and DDoS protection

## 📈 Analytics & Monitoring

- **Order volume analytics** with charts
- **Customer engagement metrics**
- **WhatsApp message delivery rates**
- **Revenue tracking** (if order values included)
- **Export reports** for business analysis

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Full docs available](docs/)
- **Issues**: [GitHub Issues](https://github.com/YOUR_USERNAME/whatsapp-order-manager/issues)
- **Email**: support@whatsappordermanager.com
- **Discord**: [Join our community](https://discord.gg/whatsapp-order-manager)

## 🎯 Roadmap

- [ ] **User Authentication** - Business owner login system
- [ ] **Database Integration** - PostgreSQL/MongoDB support
- [ ] **Payment Integration** - Stripe/PayPal for subscriptions
- [ ] **Advanced Analytics** - Revenue tracking, customer insights
- [ ] **Mobile App** - React Native companion app
- [ ] **API Webhooks** - Real-time integrations
- [ ] **Multi-language** - Internationalization support

---

**Built with ❤️ for e-commerce businesses worldwide**

⭐ **Star this repo** if you find it useful!
