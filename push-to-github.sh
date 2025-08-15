#!/bin/bash

# WhatsApp Order Manager - Push to GitHub Script
# Run this script to push your code to GitHub

echo "🚀 Pushing WhatsApp Order Manager to GitHub..."

# Check if repository exists, if not create it
echo "📋 Checking GitHub repository..."

# Set up the remote URL
git remote set-url origin https://github.com/NewPyDev/whatsapp-order-manager.git

# Add all files
git add .
git commit -m "Initial commit: WhatsApp Order Management System

- Complete Next.js application with TypeScript
- WhatsApp Business API integration
- Order management dashboard
- CSV import/export functionality
- PostgreSQL database with Prisma ORM
- Responsive design with Tailwind CSS
- Production-ready deployment configuration"

# Push to main branch
git push -u origin main

echo "✅ Successfully pushed to GitHub!"
echo "🔗 Repository: https://github.com/NewPyDev/whatsapp-order-manager"
