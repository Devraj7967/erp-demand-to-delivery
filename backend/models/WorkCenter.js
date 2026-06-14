import mongoose from 'mongoose';

const workCenterSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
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

workCenterSchema.index({ companyId: 1, name: 1 }, { unique: true });

const WorkCenter = mongoose.model('WorkCenter', workCenterSchema);

export default WorkCenter;
