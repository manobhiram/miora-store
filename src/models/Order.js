import mongoose from 'mongoose';
import { ORDER_STATUS, PAYMENT_STATUS } from '@/utils/constants';

const OrderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
  },
  productSnapshot: {
    name: String,
    image: String,
    sku: String,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  price: {
    type: Number,
    required: true,
  },
  subtotal: {
    type: Number,
    required: true,
  },
});

const AddressSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  street: String,
  city: String,
  state: String,
  zipCode: String,
  country: String,
  phone: String,
});

const TrackingHistorySchema = new mongoose.Schema({
  status: String,
  message: String,
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const OrderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [OrderItemSchema],
    shippingAddress: {
      type: AddressSchema,
      required: true,
    },
    billingAddress: AddressSchema,
    paymentInfo: {
      method: {
        type: String,
        default: 'mock',
      },
      transactionId: String,
      status: {
        type: String,
        enum: Object.values(PAYMENT_STATUS),
        default: PAYMENT_STATUS.PENDING,
      },
    },
    orderStatus: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
    },
    trackingNumber: String,
    trackingHistory: [TrackingHistorySchema],
    subtotal: {
      type: Number,
      required: true,
    },
    tax: {
      type: Number,
      default: 0,
    },
    shippingCost: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    notes: String,
  },
  {
    timestamps: true,
  }
);

// Indexes
// Note: orderNumber index is automatically created by unique: true
OrderSchema.index({ user: 1 });
OrderSchema.index({ orderStatus: 1 });
OrderSchema.index({ createdAt: -1 });

// Method to add tracking history
OrderSchema.methods.addTrackingUpdate = function (status, message) {
  this.trackingHistory.push({ status, message });
  this.orderStatus = status;
};

const Order = mongoose.models.Order || mongoose.model('Order', OrderSchema);

export default Order;
