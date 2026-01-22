import mongoose from 'mongoose';

const DimensionsSchema = new mongoose.Schema({
  length: Number,
  width: Number,
  height: Number,
  unit: {
    type: String,
    default: 'inches',
  },
});

const WeightSchema = new mongoose.Schema({
  value: Number,
  unit: {
    type: String,
    default: 'lbs',
  },
});

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
    },
    shortDescription: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    salePrice: {
      type: Number,
      min: [0, 'Sale price cannot be negative'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
    },
    images: [{
      type: String,
    }],
    mainImage: {
      type: String,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      unique: true,
      uppercase: true,
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    dimensions: DimensionsSchema,
    weight: WeightSchema,
    material: {
      type: String,
      trim: true,
    },
    color: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    tags: [{
      type: String,
      trim: true,
    }],
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
// Note: slug index is automatically created by unique: true
ProductSchema.index({ category: 1 });
ProductSchema.index({ isActive: 1 });
ProductSchema.index({ isFeatured: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ averageRating: -1 });
ProductSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Virtual for effective price (sale price or regular price)
ProductSchema.virtual('effectivePrice').get(function () {
  return this.salePrice || this.price;
});

// Virtual for discount percentage
ProductSchema.virtual('discountPercentage').get(function () {
  if (this.salePrice && this.salePrice < this.price) {
    return Math.round(((this.price - this.salePrice) / this.price) * 100);
  }
  return 0;
});

// Virtual for in stock status
ProductSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

// Ensure virtuals are included in JSON
ProductSchema.set('toJSON', { virtuals: true });
ProductSchema.set('toObject', { virtuals: true });

const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);

export default Product;
