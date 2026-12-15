import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Property from '../models/Property.js';
import Enquiry from '../models/Enquiry.js';
import Booking from '../models/Booking.js';
import Message from '../models/Message.js';

const seedDatabase = async () => {
  await connectDB();

  await Promise.all([
    Message.deleteMany({}),
    Booking.deleteMany({}),
    Enquiry.deleteMany({}),
    Property.deleteMany({}),
    User.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Aarav Mehta (Admin)',
    email: 'admin@rentnest.com',
    password: 'Password123!',
    phone: '+91 98000 00001',
    role: 'admin',
  });

  const owner1 = await User.create({
    name: 'Priya Sharma',
    email: 'owner1@rentnest.com',
    password: 'Password123!',
    phone: '+91 98201 44556',
    role: 'owner',
    ownerVerification: {
      status: 'approved',
      idType: 'PAN',
      idNumber: 'ABCPS1234F',
      businessName: 'Sharma Urban Estates',
      address: '42 Indiranagar 100ft Road, Bengaluru',
      submittedAt: new Date(Date.now() - 10 * 86400000),
      reviewedAt: new Date(Date.now() - 8 * 86400000),
      reviewedBy: admin._id,
      notes: 'KYC and property ownership records verified.',
    },
  });

  const owner2 = await User.create({
    name: 'Rohan Kulkarni',
    email: 'owner2@rentnest.com',
    password: 'Password123!',
    phone: '+91 97654 22110',
    role: 'owner',
    ownerVerification: {
      status: 'pending',
      idType: 'Aadhaar',
      idNumber: 'XXXX-XXXX-8921',
      businessName: 'Kulkarni Spaces',
      address: '15 Baner High Street, Pune',
      submittedAt: new Date(Date.now() - 1 * 86400000),
      notes: '',
    },
  });

  const tenant1 = await User.create({
    name: 'Neha Verma',
    email: 'tenant1@rentnest.com',
    password: 'Password123!',
    phone: '+91 99112 33445',
    role: 'tenant',
  });

  const tenant2 = await User.create({
    name: 'Kabir Nair',
    email: 'tenant2@rentnest.com',
    password: 'Password123!',
    phone: '+91 98450 77889',
    role: 'tenant',
  });

  const properties = await Property.insertMany([
    {
      owner: owner1._id,
      title: 'Sunlit 2BHK Apartment near Indiranagar Metro',
      description:
        'Spacious corner 2BHK apartment with floor-to-ceiling balcony windows, modular kitchen, teak wood wardrobes, and backup power. Walking distance to Indiranagar Metro, cafes, and tech parks.',
      category: 'Residential',
      listingType: 'Rental',
      bhk: '2BHK',
      furnishingStatus: 'Fully Furnished',
      carpetArea: 1180,
      rentAmount: 42000,
      securityDeposit: 150000,
      maintenanceCharges: 3500,
      address: {
        street: '12th Main, HAL 2nd Stage',
        locality: 'Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038',
      },
      contactInfo: {
        name: 'Priya Sharma',
        phone: '+91 98201 44556',
        email: 'owner1@rentnest.com',
      },
      amenities: ['Lift', 'Covered Parking', '24x7 Security', 'Power Backup', 'Gym', 'Modular Kitchen', 'Wi-Fi Ready'],
      images: [
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
      ],
      availabilityStatus: 'Available',
      verificationStatus: 'approved',
      verificationNotes: 'Verified photos and rental documents.',
      verifiedBy: admin._id,
      verifiedAt: new Date(Date.now() - 6 * 86400000),
      viewsCount: 148,
    },
    {
      owner: owner1._id,
      title: 'Luxury 3BHK Sky Residence in Bandra West',
      description:
        'Sea-breeze 3BHK residence featuring marble flooring, Italian kitchen fittings, spacious living room, and dedicated two-car stilt parking in a gated boutique tower.',
      category: 'Residential',
      listingType: 'Rental',
      bhk: '3BHK',
      furnishingStatus: 'Semi-Furnished',
      carpetArea: 1650,
      rentAmount: 95000,
      securityDeposit: 300000,
      maintenanceCharges: 6000,
      address: {
        street: 'Pali Hill Road',
        locality: 'Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
      },
      contactInfo: {
        name: 'Priya Sharma',
        phone: '+91 98201 44556',
        email: 'owner1@rentnest.com',
      },
      amenities: ['Sea View', '2 Car Parking', 'CCTV', 'Swimming Pool', 'Clubhouse', 'Intercom'],
      images: [
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      ],
      availabilityStatus: 'Available',
      verificationStatus: 'approved',
      verificationNotes: 'Approved by Admin.',
      verifiedBy: admin._id,
      verifiedAt: new Date(Date.now() - 5 * 86400000),
      viewsCount: 214,
    },
    {
      owner: owner1._id,
      title: 'Cozy 1BHK Studio Suite in Koramangala 4th Block',
      description:
        'Ideal for working professionals. Bright 1BHK with work-from-home desk setup, air conditioning, washing machine, and rooftop terrace access.',
      category: 'Residential',
      listingType: 'Rental',
      bhk: '1BHK',
      furnishingStatus: 'Fully Furnished',
      carpetArea: 680,
      rentAmount: 26500,
      securityDeposit: 75000,
      maintenanceCharges: 1800,
      address: {
        street: '80 Feet Road',
        locality: 'Koramangala',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560034',
      },
      contactInfo: {
        name: 'Priya Sharma',
        phone: '+91 98201 44556',
        email: 'owner1@rentnest.com',
      },
      amenities: ['Air Conditioning', 'Washing Machine', 'Power Backup', 'Bike Parking', 'Terrace Access'],
      images: [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1200&q=80',
      ],
      availabilityStatus: 'Available',
      verificationStatus: 'approved',
      verifiedBy: admin._id,
      verifiedAt: new Date(Date.now() - 4 * 86400000),
      viewsCount: 92,
    },
    {
      owner: owner1._id,
      title: 'Grade-A Commercial Office Floor in Cyber City',
      description:
        'Plug-and-play commercial office space with 35 workstations, 2 glass-partition conference rooms, pantry, server rack room, and high-speed dual ISP lines.',
      category: 'Commercial',
      listingType: 'Rental',
      bhk: 'N/A',
      furnishingStatus: 'Fully Furnished',
      carpetArea: 2800,
      rentAmount: 165000,
      securityDeposit: 500000,
      maintenanceCharges: 18000,
      address: {
        street: 'DLF Phase 2',
        locality: 'Cyber City',
        city: 'Gurugram',
        state: 'Haryana',
        pincode: '122002',
      },
      contactInfo: {
        name: 'Priya Sharma',
        phone: '+91 98201 44556',
        email: 'owner1@rentnest.com',
      },
      amenities: ['Central AC', 'Conference Room', '100% Power Backup', 'Reception', 'Basement Parking', 'Fire Safety'],
      images: [
        'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
      ],
      availabilityStatus: 'Available',
      verificationStatus: 'approved',
      verifiedBy: admin._id,
      verifiedAt: new Date(Date.now() - 3 * 86400000),
      viewsCount: 67,
    },
    {
      owner: owner1._id,
      title: 'Corner Villa 4BHK+ for Sale in Jubilee Hills',
      description:
        'Architect-designed independent villa with landscaped lawn, private courtyard, home theatre room, and solar rooftop installation.',
      category: 'Residential',
      listingType: 'Sale',
      bhk: '4BHK+',
      furnishingStatus: 'Semi-Furnished',
      carpetArea: 3400,
      rentAmount: 38500000,
      securityDeposit: 0,
      maintenanceCharges: 0,
      address: {
        street: 'Road No. 45',
        locality: 'Jubilee Hills',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500033',
      },
      contactInfo: {
        name: 'Priya Sharma',
        phone: '+91 98201 44556',
        email: 'owner1@rentnest.com',
      },
      amenities: ['Private Garden', 'Solar Power', '3 Car Garage', 'Home Theatre', 'Rainwater Harvesting'],
      images: [
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      ],
      availabilityStatus: 'Available',
      verificationStatus: 'approved',
      verifiedBy: admin._id,
      verifiedAt: new Date(Date.now() - 2 * 86400000),
      viewsCount: 115,
    },
    {
      owner: owner1._id,
      title: 'Gated Residential Corner Plot in Whitefield',
      description:
        'Clear-title RERA-approved 2400 sq.ft residential plot in a lush gated community with underground cabling, paved 40ft wide roads, and clubhouse membership.',
      category: 'Land/Plot',
      listingType: 'Sale',
      bhk: 'N/A',
      furnishingStatus: 'Unfurnished',
      carpetArea: 2400,
      rentAmount: 14500000,
      securityDeposit: 0,
      maintenanceCharges: 2200,
      address: {
        street: 'Varthur Main Road',
        locality: 'Whitefield',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560066',
      },
      contactInfo: {
        name: 'Priya Sharma',
        phone: '+91 98201 44556',
        email: 'owner1@rentnest.com',
      },
      amenities: ['Gated Community', '40ft Paved Road', 'Underground Electricity', '24x7 Security', 'Park'],
      images: [
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      ],
      availabilityStatus: 'Available',
      verificationStatus: 'approved',
      verifiedBy: admin._id,
      verifiedAt: new Date(Date.now() - 2 * 86400000),
      viewsCount: 54,
    },
    {
      owner: owner1._id,
      title: 'Modern 2BHK Garden Flat in Hinjewadi Phase 1',
      description:
        'Pending admin verification sample listing: fresh paint, east-facing balcony, close to IT parks and metro station.',
      category: 'Residential',
      listingType: 'Rental',
      bhk: '2BHK',
      furnishingStatus: 'Unfurnished',
      carpetArea: 1020,
      rentAmount: 24000,
      securityDeposit: 60000,
      maintenanceCharges: 2500,
      address: {
        street: 'Phase 1 Road',
        locality: 'Hinjewadi',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411057',
      },
      contactInfo: {
        name: 'Priya Sharma',
        phone: '+91 98201 44556',
        email: 'owner1@rentnest.com',
      },
      amenities: ['Lift', 'Parking', 'Children Play Area', 'Power Backup'],
      images: [
        'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      ],
      availabilityStatus: 'Available',
      verificationStatus: 'pending',
      viewsCount: 0,
    },
    {
      owner: owner2._id,
      title: '3BHK Penthouse overlooking Baner Hills',
      description:
        'Listed by pending owner Rohan Kulkarni. Terrace garden penthouse awaiting owner and listing verification.',
      category: 'Residential',
      listingType: 'Rental',
      bhk: '3BHK',
      furnishingStatus: 'Fully Furnished',
      carpetArea: 1850,
      rentAmount: 48000,
      securityDeposit: 120000,
      maintenanceCharges: 4000,
      address: {
        street: 'Baner Road',
        locality: 'Baner',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411045',
      },
      contactInfo: {
        name: 'Rohan Kulkarni',
        phone: '+91 97654 22110',
        email: 'owner2@rentnest.com',
      },
      amenities: ['Private Terrace', 'Gym', 'Covered Parking', 'Security'],
      images: [
        'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
      ],
      availabilityStatus: 'Available',
      verificationStatus: 'pending',
      viewsCount: 0,
    },
  ]);

  tenant1.wishlist.push(properties[0]._id, properties[1]._id);
  await tenant1.save();

  const enquiry1 = await Enquiry.create({
    property: properties[0]._id,
    tenant: tenant1._id,
    owner: owner1._id,
    subject: 'Availability & Parking Query for 2BHK Indiranagar',
    initialMessage: 'Hi Priya, is covered car parking included in the monthly rent and is it pet-friendly?',
    status: 'In Progress',
    lastMessage: 'Yes, one covered car slot is included! Small pets are welcome too.',
    lastMessageAt: new Date(Date.now() - 3600 * 1000),
    unreadCountTenant: 1,
    unreadCountOwner: 0,
  });

  await Message.insertMany([
    {
      enquiry: enquiry1._id,
      sender: tenant1._id,
      recipient: owner1._id,
      content: 'Hi Priya, is covered car parking included in the monthly rent and is it pet-friendly?',
      status: 'read',
      readAt: new Date(Date.now() - 7200 * 1000),
      createdAt: new Date(Date.now() - 7500 * 1000),
    },
    {
      enquiry: enquiry1._id,
      sender: owner1._id,
      recipient: tenant1._id,
      content: 'Yes, one covered car slot is included! Small pets are welcome too.',
      status: 'delivered',
      createdAt: new Date(Date.now() - 3600 * 1000),
    },
  ]);

  const enquiry2 = await Enquiry.create({
    property: properties[2]._id,
    tenant: tenant2._id,
    owner: owner1._id,
    subject: 'Move-in Flexibility for Koramangala 1BHK',
    initialMessage: 'Hello! Can I move in starting the 1st of next month?',
    status: 'Open',
    lastMessage: 'Hello! Can I move in starting the 1st of next month?',
    lastMessageAt: new Date(Date.now() - 1800 * 1000),
    unreadCountTenant: 0,
    unreadCountOwner: 1,
  });

  await Message.create({
    enquiry: enquiry2._id,
    sender: tenant2._id,
    recipient: owner1._id,
    content: 'Hello! Can I move in starting the 1st of next month?',
    status: 'sent',
    createdAt: new Date(Date.now() - 1800 * 1000),
  });

  await Booking.insertMany([
    {
      property: properties[0]._id,
      tenant: tenant1._id,
      owner: owner1._id,
      contactName: 'Neha Verma',
      contactPhone: '+91 99112 33445',
      contactEmail: 'tenant1@rentnest.com',
      visitDate: new Date(Date.now() + 2 * 86400000),
      visitTimeSlot: '11:00 AM - 12:30 PM',
      preferredMoveInDate: new Date(Date.now() + 15 * 86400000),
      notes: 'Visiting with family to inspect kitchen and parking area.',
      status: 'Approved',
      ownerNotes: 'Confirmed! Security gate pass will be ready.',
    },
    {
      property: properties[1]._id,
      tenant: tenant2._id,
      owner: owner1._id,
      contactName: 'Kabir Nair',
      contactPhone: '+91 98450 77889',
      contactEmail: 'tenant2@rentnest.com',
      visitDate: new Date(Date.now() + 4 * 86400000),
      visitTimeSlot: '04:00 PM - 05:30 PM',
      preferredMoveInDate: new Date(Date.now() + 30 * 86400000),
      notes: 'Interested in long-term 2-year corporate lease.',
      status: 'Pending',
    },
  ]);

  console.log('RentNest seed data inserted successfully!');
  await mongoose.disconnect();
};

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
