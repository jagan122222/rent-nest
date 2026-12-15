import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, 'Property description is required'],
      trim: true,
      maxlength: 4000,
    },
    category: {
      type: String,
      enum: ['Residential', 'Commercial', 'Land/Plot'],
      required: true,
      index: true,
    },
    listingType: {
      type: String,
      enum: ['Rental', 'Sale'],
      required: true,
      index: true,
    },
    bhk: {
      type: String,
      enum: ['1BHK', '2BHK', '3BHK', '4BHK+', 'N/A'],
      default: '2BHK',
      index: true,
    },
    furnishingStatus: {
      type: String,
      enum: ['Unfurnished', 'Semi-Furnished', 'Fully Furnished'],
      default: 'Semi-Furnished',
      index: true,
    },
    carpetArea: {
      type: Number,
      required: [true, 'Carpet area is required'],
      min: [50, 'Carpet area must be at least 50 sq.ft'],
    },
    rentAmount: {
      type: Number,
      required: [true, 'Rent or sale price is required'],
      min: [0, 'Price cannot be negative'],
      index: true,
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: 0,
    },
    maintenanceCharges: {
      type: Number,
      default: 0,
      min: 0,
    },
    address: {
      street: { type: String, trim: true, default: '' },
      locality: { type: String, required: true, trim: true, index: true },
      city: { type: String, required: true, trim: true, index: true },
      state: { type: String, required: true, trim: true },
      pincode: { type: String, trim: true, default: '' },
    },
    contactInfo: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, trim: true, default: '' },
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    availabilityStatus: {
      type: String,
      enum: ['Available', 'Rented', 'Sold', 'Unavailable'],
      default: 'Available',
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    verificationNotes: {
      type: String,
      trim: true,
      default: '',
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    verifiedAt: {
      type: Date,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

propertySchema.index({
  title: 'text',
  description: 'text',
  'address.locality': 'text',
  'address.city': 'text',
  'address.state': 'text',
  amenities: 'text',
});

const Property = mongoose.model('Property', propertySchema);
export default Property;
