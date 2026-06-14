import mongoose from 'mongoose';

const bomComponentSchema = new mongoose.Schema(
  {
    componentProduct: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.0001
    }
  },
  {
    _id: false
  }
);

const bomOperationSchema = new mongoose.Schema(
  {
    operationName: {
      type: String,
      required: true,
      trim: true
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 1
    },
    workCenter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkCenter',
      required: true
    }
  },
  {
    _id: false
  }
);

const bomSchema = new mongoose.Schema(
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
    components: {
      type: [bomComponentSchema],
      validate: {
        validator: (components) => Array.isArray(components) && components.length > 0,
        message: 'BoM must contain at least one component.'
      }
    },
    operations: {
      type: [bomOperationSchema],
      validate: {
        validator: (operations) => Array.isArray(operations) && operations.length > 0,
        message: 'BoM must contain at least one operation.'
      }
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

bomSchema.index({ companyId: 1, product: 1 }, { unique: true });

const BoM = mongoose.model('BoM', bomSchema);

export default BoM;
