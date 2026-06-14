import mongoose from 'mongoose';

const stockLedgerSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    movementType: {
      type: String,
      enum: ['IN', 'OUT', 'ADJUSTMENT', 'RESERVE', 'RELEASE'],
      required: true
    },
    qty: {
      type: Number,
      required: true
    },
    beforeQty: {
      type: Number,
      required: true
    },
    afterQty: {
      type: Number,
      required: true
    },
    referenceType: {
      type: String,
      default: 'Manual'
    },
    referenceId: {
      type: String,
      default: ''
    },
    remarks: {
      type: String,
      default: ''
    },
    balanceType: {
      type: String,
      enum: ['OnHand', 'Reserved'],
      default: 'OnHand'
    }
  },
  {
    timestamps: true
  }
);

const StockLedger = mongoose.model('StockLedger', stockLedgerSchema);

export default StockLedger;
