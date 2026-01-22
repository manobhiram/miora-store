# Miora Store - Furniture E-Commerce Platform

A full-featured furniture e-commerce website built with Next.js 14, MongoDB, and JWT authentication.

## Features

- User authentication (Customer & Admin roles)
- Product management with categories and images
- Shopping cart and wishlist functionality
- Order tracking and management
- Product reviews and ratings
- Admin dashboard for store management
- Email notifications (Nodemailer)
- Responsive design with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with HTTP-only cookies, bcrypt for password hashing
- **Forms**: React Hook Form + Zod validation
- **Email**: Nodemailer
- **Image Upload**: Formidable

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js 18+ and npm
- MongoDB (local installation or MongoDB Atlas account)
- Git

## Installation

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd miora-store
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example environment file and configure it:

```bash
cp .env.example .env.local
```

Edit `.env.local` and update the following variables:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/furniture-ecommerce
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/furniture-ecommerce

# JWT Secret (Generate a secure random string)
JWT_SECRET=your-secret-key-change-this-in-production

# JWT Expiration
JWT_EXPIRE=7d

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Important**: For production, generate a secure JWT secret:
```bash
openssl rand -base64 32
```

### 4. Set up MongoDB

#### Option A: MongoDB Atlas (Cloud - Recommended)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and cluster
3. Get your connection string and update `MONGODB_URI` in `.env.local`
4. Whitelist your IP address in Atlas security settings

#### Option B: Local MongoDB

**macOS:**
```bash
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

**Windows:**
Download and install from [MongoDB Download Center](https://www.mongodb.com/try/download/community)

### 5. Seed the database

Create initial data including admin and customer accounts:

```bash
npm run seed
```

This creates the following test accounts:
- **Admin**: admin@furniturestore.com / Admin123!
- **Customer**: customer@example.com / Customer123!

### 6. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run seed` - Seed database with initial data

## Project Structure

```
miora-store/
├── public/
│   └── uploads/              # Uploaded product images
├── scripts/
│   └── seed.js               # Database seeding script
├── src/
│   ├── app/                  # Next.js app directory
│   │   ├── (auth)/          # Login & Register pages
│   │   ├── admin/           # Admin dashboard pages
│   │   ├── api/             # API routes
│   │   │   ├── auth/        # Authentication endpoints
│   │   │   ├── products/    # Product CRUD endpoints
│   │   │   ├── categories/  # Category endpoints
│   │   │   ├── orders/      # Order endpoints
│   │   │   └── customers/   # Customer endpoints
│   │   ├── products/        # Product listing & detail pages
│   │   ├── layout.js        # Root layout
│   │   └── page.js          # Homepage
│   ├── components/          # React components
│   │   ├── layout/          # Header, Footer, Sidebar
│   │   └── products/        # Product-related components
│   ├── context/             # React contexts
│   │   ├── AuthContext.js   # Authentication state
│   │   └── ToastContext.js  # Toast notifications
│   ├── hooks/               # Custom React hooks
│   │   ├── useAuth.js
│   │   └── useToast.js
│   ├── lib/                 # Utilities and configs
│   │   ├── mongodb.js       # Database connection
│   │   ├── auth.js          # JWT & password utilities
│   │   └── validators.js    # Zod validation schemas
│   ├── middleware/          # API middleware
│   │   └── auth.js          # JWT validation
│   ├── models/              # Mongoose models
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Category.js
│   │   ├── Cart.js
│   │   ├── Wishlist.js
│   │   ├── Order.js
│   │   └── Review.js
│   └── utils/               # Helper functions
├── .env.example             # Environment variables template
├── .env.local               # Your local environment (not in git)
├── .gitignore
├── middleware.js            # Next.js route protection
├── next.config.js
├── package.json
└── tailwind.config.js
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - List all products (with filters)
- `POST /api/products` - Create product (Admin)
- `GET /api/products/[id]` - Get product by ID
- `PUT /api/products/[id]` - Update product (Admin)
- `DELETE /api/products/[id]` - Delete product (Admin)

### Categories
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category (Admin)
- `PUT /api/categories/[id]` - Update category (Admin)
- `DELETE /api/categories/[id]` - Delete category (Admin)

### Orders
- `GET /api/orders` - List orders
- `POST /api/orders` - Create order
- `GET /api/orders/[id]` - Get order details
- `PUT /api/orders/[id]` - Update order status (Admin)

### Customers
- `GET /api/customers` - List customers (Admin)
- `GET /api/customers/[id]` - Get customer details (Admin)

## Security Features

- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens stored in HTTP-only cookies (not accessible via JavaScript)
- Secure cookie flags in production
- Input validation with Zod on both client and server
- Protected routes via Next.js middleware
- Role-based access control (Admin/Customer)

## Testing the Application

### Test Registration
1. Navigate to http://localhost:3000/register
2. Password requirements: minimum 8 characters with uppercase, lowercase, and number

### Test Login
1. Navigate to http://localhost:3000/login
2. Use seeded accounts:
   - Admin: admin@furniturestore.com / Admin123!
   - Customer: customer@example.com / Customer123!

### Test Admin Features
1. Login as admin
2. Access admin dashboard at http://localhost:3000/admin/dashboard
3. Manage products, categories, orders, and customers

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

Ensure all environment variables are set in your deployment platform:
- `MONGODB_URI` - Your production MongoDB connection string
- `JWT_SECRET` - A secure random string
- `JWT_EXPIRE` - Token expiration time
- `NEXT_PUBLIC_APP_URL` - Your production URL

## Troubleshooting

### MongoDB Connection Error
**Error**: `ECONNREFUSED 127.0.0.1:27017`
**Solution**: Ensure MongoDB is running locally or check your Atlas connection string

### Port Already in Use
**Solution**: Use a different port
```bash
npm run dev -- -p 3001
```

### Authentication Not Working
**Solution**: Clear browser cookies or use incognito mode

### Environment Variables Not Loading
**Solution**: Restart the development server after changing `.env.local`

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT

## Support

For detailed setup instructions, see [SETUP.md](./SETUP.md)
