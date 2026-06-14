import mongoose from 'mongoose';

const purchaseOrderItemSchema = new mongoose.Schema(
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
    receivedQty: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    _id: false
  }
);

const purchaseOrderSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    poNumber: {
      type: String,
      required: true,
      trim: true
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true
    },
    items: {
      type: [purchaseOrderItemSchema],
      validate: {
        validator: (items) => items.length > 0,
        message: 'Purchase order must contain at least one item.'
      }
    },
    status: {
      type: String,
      enum: ['Draft', 'Confirmed', 'Partially Received', 'Fully Received'],
      default: 'Draft'
    },
    totalAmount: {
      type: Number,
      default: 0
    },
    expectedDate: {
      type: Date,
      default: null
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    sourceType: {
      type: String,
      default: 'Manual'
    },
    sourceId: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

purchaseOrderSchema.index({ companyId: 1, poNumber: 1 }, { unique: true });

const PurchaseOrder = mongoose.model('PurchaseOrder', purchaseOrderSchema);

export default PurchaseOrder;
