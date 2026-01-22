const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

// MongoDB URI from environment variable
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in .env.local');
  process.exit(1);
}

// User Schema (simplified for seeding)
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  phone: String,
  addresses: [],
  isEmailVerified: { type: Boolean, default: false },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function seedDatabase() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: process.env.ADMIN_EMAIL || 'admin@furniturestore.com' });

    if (existingAdmin) {
      console.log('ℹ️  Admin user already exists');
    } else {
      // Create admin user
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!', 10);

      const admin = await User.create({
        email: process.env.ADMIN_EMAIL || 'admin@furniturestore.com',
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        phone: '555-0100',
        isEmailVerified: true,
      });

      console.log('✅ Admin user created successfully');
      console.log('📧 Email:', admin.email);
      console.log('🔑 Password:', process.env.ADMIN_DEFAULT_PASSWORD || 'Admin123!');
    }

    // Create sample customer user
    const existingCustomer = await User.findOne({ email: 'customer@example.com' });

    if (existingCustomer) {
      console.log('ℹ️  Sample customer already exists');
    } else {
      const hashedPassword = await bcrypt.hash('Customer123!', 10);

      const customer = await User.create({
        email: 'customer@example.com',
        password: hashedPassword,
        firstName: 'John',
        lastName: 'Doe',
        role: 'customer',
        phone: '555-0101',
        isEmailVerified: true,
      });

      console.log('✅ Sample customer created successfully');
      console.log('📧 Email:', customer.email);
      console.log('🔑 Password: Customer123!');
    }

    console.log('\n🎉 Database seeding completed!');
    console.log('\n📝 You can now login with:');
    console.log('   Admin: admin@furniturestore.com / Admin123!');
    console.log('   Customer: customer@example.com / Customer123!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n👋 Database connection closed');
    process.exit(0);
  }
}

seedDatabase();
