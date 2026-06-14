import mongoose from 'mongoose';
import { calculateFreeToUseQty } from '../services/productService.js';

const productSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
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
      trim: true,
      uppercase: true
    },
    productType: {
      type: String,
      required: true,
      trim: true
    },
    salesPrice: {
      type: Number,
      required: true,
      min: 0
    },
    costPrice: {
      type: Number,
      required: true,
      min: 0
    },
    onHandQty: {
      type: Number,
      default: 0,
      min: 0
    },
    reservedQty: {
      type: Number,
      default: 0,
      min: 0
    },
    freeToUseQty: {
      type: Number,
      default: 0
    },
    procurementStrategy: {
      type: String,
      enum: ['MTS', 'MTO'],
      required: true
    },
    procurementType: {
      type: String,
      enum: ['Purchase', 'Manufacturing'],
      required: true
    },
    vendor: {
      type: String,
      default: '',
      trim: true
    },
    bom: {
      type: String,
      default: '',
      trim: true
    },
    active: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

productSchema.index({ companyId: 1, sku: 1 }, { unique: true });

productSchema.pre('validate', function setFreeToUseQty(next) {
  this.freeToUseQty = calculateFreeToUseQty(this.onHandQty, this.reservedQty);
  next();
});

const Product = mongoose.model('Product', productSchema);

export default Product;
