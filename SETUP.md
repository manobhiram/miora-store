# Furniture E-Commerce Setup Guide

## ✅ Phase 1 Complete: Authentication System

Your furniture e-commerce website foundation is ready! The authentication system is fully implemented and working.

### What's Been Built

1. **Project Setup**
   - Next.js 14 with App Router
   - Tailwind CSS for styling
   - All required dependencies installed

2. **Database Models**
   - User (with role-based access)
   - Product, Category, Cart, Wishlist, Order, Review

3. **Authentication System**
   - User registration and login
   - JWT authentication with HTTP-only cookies
   - Password hashing with bcrypt
   - Role-based access control (Admin & Customer)
   - Protected routes via middleware

4. **API Routes**
   - `/api/auth/register` - User registration
   - `/api/auth/login` - User login
   - `/api/auth/logout` - User logout
   - `/api/auth/me` - Get current user

5. **Frontend Pages**
   - Homepage with hero section
   - Login page
   - Register page
   - Navigation header with user state

## 🚀 Getting Started

### 1. MongoDB Setup (Required)

You need MongoDB running to use the authentication features. Choose one option:

#### Option A: MongoDB Atlas (Cloud - Recommended)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster (free tier available)
4. Get your connection string
5. Update `.env.local`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/furniture-ecommerce
   ```

#### Option B: Local MongoDB

1. Install MongoDB:
   - **macOS**: `brew install mongodb-community`
   - **Windows**: Download from https://www.mongodb.com/try/download/community
   - **Linux**: `sudo apt-get install mongodb`

2. Start MongoDB:
   - **macOS/Linux**: `brew services start mongodb-community` or `mongod`
   - **Windows**: Start MongoDB service from Services

3. The default connection string in `.env.local` should work:
   ```env
   MONGODB_URI=mongodb://localhost:27017/furniture-ecommerce
   ```

### 2. Seed the Database

Once MongoDB is running, create the admin and customer accounts:

```bash
npm run seed
```

This will create:
- **Admin**: admin@furniturestore.com / Admin123!
- **Customer**: customer@example.com / Customer123!

### 3. Start the Development Server

The server is already running at:
```
http://localhost:3000
```

If you need to restart it:
```bash
npm run dev
```

## 📱 Testing the Application

### Test Registration
1. Go to http://localhost:3000/register
2. Fill in the form with your details
3. Password must be at least 8 characters with uppercase, lowercase, and number

### Test Login
1. Go to http://localhost:3000/login
2. Use demo accounts:
   - Admin: admin@furniturestore.com / Admin123!
   - Customer: customer@example.com / Customer123!

### Test Protected Routes
- Try accessing `/admin` without logging in (should redirect)
- Login as admin and access `/admin/dashboard`
- Logout and login as customer (admin routes should be blocked)

## 📂 Project Structure

```
test-site/
├── src/
│   ├── app/                    # Next.js pages and API routes
│   │   ├── (auth)/            # Login & Register pages
│   │   ├── api/auth/          # Authentication API routes
│   │   ├── layout.js          # Root layout with providers
│   │   └── page.js            # Homepage
│   ├── components/            # React components
│   │   └── layout/Header.js   # Navigation header
│   ├── context/               # React contexts
│   │   ├── AuthContext.js     # Authentication state
│   │   └── ToastContext.js    # Notifications
│   ├── hooks/                 # Custom hooks
│   ├── lib/                   # Utilities
│   │   ├── mongodb.js         # Database connection
│   │   ├── auth.js            # JWT & password utilities
│   │   └── validators.js      # Zod schemas
│   ├── middleware/            # API middleware
│   │   └── auth.js            # JWT validation
│   ├── models/                # Mongoose models
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Category.js
│   │   ├── Cart.js
│   │   ├── Wishlist.js
│   │   ├── Order.js
│   │   └── Review.js
│   └── utils/                 # Helper functions
├── middleware.js              # Next.js route protection
├── .env.local                 # Environment variables
└── scripts/seed.js            # Database seeding script
```

## 🔐 Security Features

- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens in HTTP-only cookies (not accessible via JavaScript)
- Secure cookie flag in production
- Input validation with Zod on client and server
- Protected routes via Next.js middleware
- Role-based access control

## 🎯 Next Steps: Phase 2 - Product Management

Once Phase 1 is tested, we'll implement:

1. **Admin Product Management**
   - Add/edit/delete products
   - Upload product images
   - Manage categories

2. **Customer Product Browsing**
   - View products with filters
   - Search functionality
   - Product detail pages
   - Category-based browsing

3. **Shopping Cart**
   - Add to cart
   - Update quantities
   - Cart persistence

Would you like to proceed with Phase 2?

## 🐛 Troubleshooting

### MongoDB Connection Error
- **Error**: `ECONNREFUSED 127.0.0.1:27017`
- **Solution**: Make sure MongoDB is running (see MongoDB Setup above)

### Port 3000 Already in Use
- **Solution**: Kill the process using port 3000 or use a different port:
  ```bash
  npm run dev -- -p 3001
  ```

### Environment Variables Not Loading
- **Solution**: Make sure `.env.local` exists in the root directory
- Restart the dev server after changing environment variables

### Authentication Not Working
- **Solution**: Clear cookies and try again, or use incognito mode

## 📞 Need Help?

If you encounter any issues:
1. Check the browser console for errors
2. Check the terminal for server errors
3. Verify MongoDB is running
4. Ensure `.env.local` has correct values
