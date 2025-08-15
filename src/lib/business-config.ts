export interface BusinessConfig {
  id: string;
  name: string;
  logo?: string;
  primaryColor: string;
  secondaryColor: string;
  googleSheetUrl: string;
  whatsappTemplates: {
    confirmation: string;
    shipping: string;
    delivery: string;
    followUp: string;
  };
  contactInfo: {
    phone: string;
    email: string;
    address?: string;
  };
  subscription: {
    plan: 'starter' | 'professional' | 'enterprise';
    ordersLimit: number;
    messagesLimit: number;
    currentUsage: {
      orders: number;
      messages: number;
    };
  };
  settings: {
    autoConfirmation: boolean;
    includeOrderNumber: boolean;
    customDomain?: string;
  };
}

// Demo business configurations for development and testing
export const demoBusinesses: Record<string, BusinessConfig> = {
  'demo-store': {
    id: 'demo-store',
    name: 'Demo Electronics Store',
    logo: 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/70260441-aa32-4618-b57e-56b09aaf86b3.png',
    primaryColor: '#2563eb',
    secondaryColor: '#64748b',
    googleSheetUrl: process.env.DEMO_GOOGLE_SHEET_URL || '',
    whatsappTemplates: {
      confirmation: 'Hello {customerName}! 👋\n\nYour order for *{product}* has been confirmed.\n\nOrder Details:\n• Product: {product}\n• Business: {businessName}\n• Order #: {orderNumber}\n\nWe\'ll keep you updated on your order status.\n\nThank you for choosing {businessName}! 🛍️',
      shipping: 'Hi {customerName}! 📦\n\nGreat news! Your order #{orderNumber} for *{product}* has been shipped.\n\nYou can expect delivery within 2-3 business days.\n\nThanks for shopping with {businessName}!',
      delivery: 'Hello {customerName}! ✅\n\nYour order #{orderNumber} for *{product}* has been delivered.\n\nWe hope you love your purchase! Please let us know if you need any assistance.\n\n{businessName}',
      followUp: 'Hi {customerName}! 😊\n\nHow are you enjoying your *{product}*?\n\nWe\'d love to hear your feedback! Reply to this message or leave us a review.\n\nThank you for choosing {businessName}!'
    },
    contactInfo: {
      phone: '+1234567890',
      email: 'orders@demostore.com',
      address: '123 Business St, Commerce City'
    },
    subscription: {
      plan: 'professional',
      ordersLimit: 1000,
      messagesLimit: 2000,
      currentUsage: {
        orders: 45,
        messages: 89
      }
    },
    settings: {
      autoConfirmation: true,
      includeOrderNumber: true
    }
  },
  'fashion-boutique': {
    id: 'fashion-boutique',
    name: 'Elegant Fashion Boutique',
    logo: 'https://storage.googleapis.com/workspace-0f70711f-8b4e-4d94-86f1-2a93ccde5887/image/250c8c75-996e-4669-a334-ad5f65de0077.png',
    primaryColor: '#ec4899',
    secondaryColor: '#f3f4f6',
    googleSheetUrl: process.env.FASHION_GOOGLE_SHEET_URL || '',
    whatsappTemplates: {
      confirmation: 'Dear {customerName}, ✨\n\nThank you for your order! Your *{product}* selection has been confirmed.\n\nOrder #{orderNumber}\n\nWe\'re preparing your beautiful piece with care.\n\nWith love,\n{businessName} 💕',
      shipping: 'Hello Beautiful! 👗\n\n{customerName}, your order #{orderNumber} is on its way!\n\n*{product}* will arrive in 2-3 days.\n\nCan\'t wait for you to try it on!\n\n{businessName}',
      delivery: 'Hi {customerName}! 🎉\n\nYour gorgeous *{product}* has arrived!\n\nOrder #{orderNumber} delivered successfully.\n\nShow us how you style it! Tag us in your photos.\n\n{businessName}',
      followUp: 'Hey Gorgeous! ✨\n\nHow are you loving your *{product}*, {customerName}?\n\nWe\'d love to see you wearing it! Share your photos with us.\n\n{businessName}'
    },
    contactInfo: {
      phone: '+1987654321',
      email: 'hello@fashionboutique.com',
      address: '456 Style Avenue, Fashion District'
    },
    subscription: {
      plan: 'starter',
      ordersLimit: 100,
      messagesLimit: 200,
      currentUsage: {
        orders: 23,
        messages: 41
      }
    },
    settings: {
      autoConfirmation: false,
      includeOrderNumber: true
    }
  }
};

export function getBusinessConfig(businessId: string): BusinessConfig | null {
  return demoBusinesses[businessId] || null;
}

export function validateBusinessId(businessId: string): boolean {
  return businessId in demoBusinesses;
}

export function getAllBusinesses(): BusinessConfig[] {
  return Object.values(demoBusinesses);
}

export function updateBusinessConfig(businessId: string, updates: Partial<BusinessConfig>): BusinessConfig | null {
  const business = demoBusinesses[businessId];
  if (!business) return null;
  
  demoBusinesses[businessId] = { ...business, ...updates };
  return demoBusinesses[businessId];
}

// Template variable replacement utility
export function replaceTemplateVariables(
  template: string,
  variables: {
    customerName: string;
    product: string;
    businessName: string;
    orderNumber?: string;
    phone?: string;
  }
): string {
  let message = template;
  
  message = message.replace(/{customerName}/g, variables.customerName);
  message = message.replace(/{product}/g, variables.product);
  message = message.replace(/{businessName}/g, variables.businessName);
  
  if (variables.orderNumber) {
    message = message.replace(/{orderNumber}/g, variables.orderNumber);
  }
  
  return message;
}

// Usage tracking utilities
export function trackOrderProcessed(businessId: string): void {
  const business = demoBusinesses[businessId];
  if (business) {
    business.subscription.currentUsage.orders += 1;
  }
}

export function trackMessageSent(businessId: string): void {
  const business = demoBusinesses[businessId];
  if (business) {
    business.subscription.currentUsage.messages += 1;
  }
}

export function checkUsageLimits(businessId: string): {
  ordersExceeded: boolean;
  messagesExceeded: boolean;
  ordersRemaining: number;
  messagesRemaining: number;
} {
  const business = demoBusinesses[businessId];
  if (!business) {
    return {
      ordersExceeded: true,
      messagesExceeded: true,
      ordersRemaining: 0,
      messagesRemaining: 0
    };
  }
  
  const ordersRemaining = business.subscription.ordersLimit - business.subscription.currentUsage.orders;
  const messagesRemaining = business.subscription.messagesLimit - business.subscription.currentUsage.messages;
  
  return {
    ordersExceeded: ordersRemaining <= 0,
    messagesExceeded: messagesRemaining <= 0,
    ordersRemaining: Math.max(0, ordersRemaining),
    messagesRemaining: Math.max(0, messagesRemaining)
  };
}
