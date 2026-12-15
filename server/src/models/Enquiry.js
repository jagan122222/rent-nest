import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: String,
      trim: true,
      default: 'Property Enquiry',
      maxlength: 160,
    },
    initialMessage: {
      type: String,
      required: [true, 'Enquiry message is required'],
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Closed'],
      default: 'Open',
      index: true,
    },
    lastMessage: {
      type: String,
      trim: true,
      default: '',
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
    unreadCountTenant: {
      type: Number,
      default: 0,
      min: 0,
    },
    unreadCountOwner: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

enquirySchema.index({ property: 1, tenant: 1 });

const Enquiry = mongoose.model('Enquiry', enquirySchema);
export default Enquiry;
