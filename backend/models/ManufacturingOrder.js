import mongoose from 'mongoose';
import { MANUFACTURING_ORDER_STATUSES } from '../utils/constants.js';

const reservedComponentSchema = new mongoose.Schema(
  {
    componentProduct: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    productName: {
      type: String,
      required: true,
      trim: true
    },
    sku: {
      type: String,
      required: true,
      trim: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.0001
    },
    reservedQty: {
      type: Number,
      default: 0,
      min: 0
    },
    consumedQty: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    _id: false
  }
);

const manufacturingOrderSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    moNumber: {
      type: String,
      required: true,
      trim: true
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    bom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BoM',
      required: true
    },
    status: {
      type: String,
      enum: MANUFACTURING_ORDER_STATUSES,
      default: 'Draft'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    reservedComponents: {
      type: [reservedComponentSchema],
      default: []
    },
    sourceType: {
      type: String,
      default: 'Manual'
    },
    sourceId: {
      type: String,
      default: ''
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    remarks: {
      type: String,
      default: ''
    },
    startedAt: {
      type: Date,
      default: null
    },
    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

manufacturingOrderSchema.index({ companyId: 1, moNumber: 1 }, { unique: true });

const ManufacturingOrder = mongoose.model('ManufacturingOrder', manufacturingOrderSchema);

export default ManufacturingOrder;
