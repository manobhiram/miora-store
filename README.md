# Furniture E-Commerce Platform

A full-featured furniture e-commerce website built with Next.js, MongoDB, and JWT authentication.

## Features

- Customer and admin authentication
- Product management with categories and images
- Shopping cart and wishlist
- Order tracking and management
- Product reviews and ratings
- Email notifications

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MongoDB (local or MongoDB Atlas)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file with your environment variables:
```env
MONGODB_URI=mongodb://localhost:27017/furniture-ecommerce
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with bcrypt
- **Forms**: React Hook Form + Zod validation
- **Email**: Nodemailer

## Project Structure

```
src/
├── app/              # Next.js app directory
├── components/       # React components
├── models/          # Mongoose models
├── lib/             # Utilities and configurations
├── middleware/      # Custom middleware
├── context/         # React contexts
└── hooks/           # Custom hooks
```

## Default Admin Account

After seeding, use these credentials:
- Email: admin@furniturestore.com
- Password: Admin123!

## License

MIT
