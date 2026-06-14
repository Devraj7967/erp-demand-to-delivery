import mongoose from 'mongoose';
import { WORK_ORDER_STATUSES } from '../utils/constants.js';

const workOrderSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    manufacturingOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ManufacturingOrder',
      required: true
    },
    operationName: {
      type: String,
      required: true,
      trim: true
    },
    workCenter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkCenter',
      required: true
    },
    duration: {
      type: Number,
      required: true,
      min: 1
    },
    sequence: {
      type: Number,
      required: true,
      min: 1
    },
    status: {
      type: String,
      enum: WORK_ORDER_STATUSES,
      default: 'Draft'
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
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

workOrderSchema.index({ manufacturingOrder: 1, sequence: 1 }, { unique: true });

const WorkOrder = mongoose.model('WorkOrder', workOrderSchema);

export default WorkOrder;
