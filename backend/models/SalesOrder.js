import mongoose from 'mongoose';

const salesOrderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    qty: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    reservedQty: {
      type: Number,
      default: 0,
      min: 0
    },
    deliveredQty: {
      type: Number,
      default: 0,
      min: 0
    },
    procurementQty: {
      type: Number,
      default: 0,
      min: 0
    },
    procurementRefs: [
      {
        referenceType: String,
        referenceId: String,
        documentNumber: String,
        qty: Number
      }
    ]
  },
  {
    _id: false
  }
);

const salesOrderSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    orderNumber: {
      type: String,
      required: true,
      trim: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true
    },
    items: {
      type: [salesOrderItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: 'Sales order must contain at least one item.'
      }
    },
    status: {
      type: String,
      enum: ['Draft', 'Confirmed', 'Partially Delivered', 'Fully Delivered', 'Cancelled'],
      default: 'Draft'
    },
    totalAmount: {
      type: Number,
      default: 0
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

salesOrderSchema.index({ companyId: 1, orderNumber: 1 }, { unique: true });

const SalesOrder = mongoose.model('SalesOrder', salesOrderSchema);

export default SalesOrder;
