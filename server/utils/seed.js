const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const User = require('../models/User');
const Produce = require('../models/Produce');
const Deal = require('../models/Deal');
const Order = require('../models/Order');
const Land = require('../models/Land');
const Lease = require('../models/Lease');
const Complaint = require('../models/Complaint');
const { generateOrderNumber, generateComplaintId } = require('./idGenerator');

async function seedIfEmpty() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return false;
  }

  console.log('Seeding initial AgriTech MongoDB dataset...');

  const users = await User.create([
    {
      name: 'Rajesh Verma',
      email: 'farmer@agritech.com',
      password: 'Password123!',
      role: 'farmer',
      phone: '+91 98765 43210',
      location: 'Nashik, Maharashtra',
      address: 'Plot 14, Dindori Agri Road',
      village: 'Dindori',
      district: 'Nashik',
      state: 'Maharashtra',
      businessName: 'GreenValley Organic Farms',
      farmDetails: {
        farmSizeAcres: 18,
        primaryCrops: 'Tomatoes, Grapes, Pomegranates, Pulses',
        farmingMethod: 'Certified Organic & Drip Irrigation',
      },
      bio: 'Third-generation organic vegetable, grape, and grain producer.',
    },
    {
      name: 'Sunita Devi',
      email: 'sunita.farmer@agritech.com',
      password: 'Password123!',
      role: 'farmer',
      phone: '+91 98234 11223',
      location: 'Karnal, Haryana',
      address: 'Sector 4 Farm Estate',
      village: 'Nilokheri',
      district: 'Karnal',
      state: 'Haryana',
      businessName: 'Sunita Sustainable Dairy & Grains',
      farmDetails: {
        farmSizeAcres: 24,
        primaryCrops: 'Basmati Rice, Wheat, Seeds, Green Fodder',
        farmingMethod: 'Natural Zero-Chemical Farming',
      },
      bio: 'Specializing in heritage wheat, basmati rice, and A2 dairy.',
    },
    {
      name: 'Ananya Sharma',
      email: 'customer@agritech.com',
      password: 'Password123!',
      role: 'customer',
      phone: '+91 98111 22334',
      location: 'Pune, Maharashtra',
      bio: 'Home chef looking for farm-fresh organic produce.',
    },
    {
      name: 'Kisan Agri Mart',
      email: 'shop@agritech.com',
      password: 'Password123!',
      role: 'agricultural_shop',
      phone: '+91 97654 88990',
      location: 'Indore, Madhya Pradesh',
      businessName: 'Kisan Agri Mart & Supply',
      bio: 'Regional agricultural retail hub sourcing bulk farm produce.',
    },
    {
      name: 'PurePress Juicery',
      email: 'juice@agritech.com',
      password: 'Password123!',
      role: 'juice_business',
      phone: '+91 99887 76655',
      location: 'Bengaluru, Karnataka',
      businessName: 'PurePress Cold-Pressed Juices',
      bio: 'Cold-pressed fruit and vegetable beverage producer.',
    },
    {
      name: 'Kamdhenu Goshala',
      email: 'goshala@agritech.com',
      password: 'Password123!',
      role: 'goshala',
      phone: '+91 97123 44556',
      location: 'Mathura, Uttar Pradesh',
      businessName: 'Shri Kamdhenu Goshala Trust',
      bio: 'Sanctuary sourcing natural fodder, grains, and farm produce.',
    },
    {
      name: 'Vikramaditya Patel',
      email: 'landowner@agritech.com',
      password: 'Password123!',
      role: 'landowner',
      phone: '+91 98989 12345',
      location: 'Anand, Gujarat',
      bio: 'Agricultural landowner supporting sustainable tenant farming.',
    },
    {
      name: 'AgriTech Administrator',
      email: 'admin@agritech.com',
      password: 'Password123!',
      role: 'admin',
      phone: '+91 90000 00001',
      location: 'New Delhi, India',
      businessName: 'AgriTech Operations HQ',
    },
  ]);

  const [farmer1, farmer2, customer, shop, juice, goshala, landowner] = users;

  const products = await Produce.create([
    {
      farmer: farmer1._id,
      name: 'Heirloom Vine Tomatoes',
      category: 'Fresh Vegetables',
      pricePerKg: 48,
      availableQuantity: 420,
      unit: 'kg',
      description:
        'Sun-ripened organic vine tomatoes harvested at peak sweetness with zero synthetic pesticides.',
      location: 'Nashik, Maharashtra',
      image:
        'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
    {
      farmer: farmer1._id,
      name: 'Alphonso Mangoes (Grade A)',
      category: 'Fruits',
      pricePerKg: 185,
      availableQuantity: 250,
      unit: 'kg',
      description:
        'Aromatic, naturally ripened Ratnagiri-grafted Alphonso mangoes ideal for retail and cold-pressed juicing.',
      location: 'Ratnagiri, Maharashtra',
      image:
        'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
    {
      farmer: farmer2._id,
      name: 'Aged Organic Basmati Rice',
      category: 'Grains',
      pricePerKg: 92,
      availableQuantity: 1200,
      unit: 'kg',
      description:
        'Extra-long grain aromatic basmati aged 12 months, milled cleanly for household and wholesale buyers.',
      location: 'Karnal, Haryana',
      image:
        'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
    {
      farmer: farmer2._id,
      name: 'Farm-Fresh A2 Gir Cow Milk',
      category: 'Dairy Products',
      pricePerKg: 78,
      availableQuantity: 180,
      unit: 'litre',
      description:
        'Pure, chilled, hormone-free A2 milk from free-grazing indigenous Gir cows.',
      location: 'Karnal, Haryana',
      image:
        'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
    {
      farmer: farmer1._id,
      name: 'Crisp Baby Spinach & Greens',
      category: 'Fresh Vegetables',
      pricePerKg: 55,
      availableQuantity: 160,
      unit: 'kg',
      description:
        'Hydro-washed tender spinach leaves packed in breathable crates within 3 hours of harvest.',
      location: 'Nashik, Maharashtra',
      image:
        'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
    {
      farmer: farmer1._id,
      name: 'Ruby Pomegranates (Bhagwa)',
      category: 'Fruits',
      pricePerKg: 140,
      availableQuantity: 340,
      unit: 'kg',
      description:
        'High-brix, deep-red aril pomegranates prized by cold-pressed juice businesses and fresh markets.',
      location: 'Solapur, Maharashtra',
      image:
        'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
    {
      farmer: farmer2._id,
      name: 'Green Maize Fodder & Millet Bran',
      category: 'Other Agricultural Produce',
      pricePerKg: 24,
      availableQuantity: 2500,
      unit: 'kg',
      description:
        'Nutrient-dense green maize fodder and millet bran specially harvested for goshalas and dairy farms.',
      location: 'Karnal, Haryana',
      image:
        'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
    {
      farmer: farmer2._id,
      name: 'Sharbati Golden Wheat',
      category: 'Grains',
      pricePerKg: 42,
      availableQuantity: 1800,
      unit: 'kg',
      description:
        'Stone-ready Sharbati wheat grains with naturally sweet aroma and high protein content.',
      location: 'Sehore, Madhya Pradesh',
      image:
        'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
    {
      farmer: farmer1._id,
      name: 'Organic Unpolished Toor Dal (Pulses)',
      category: 'Pulses',
      pricePerKg: 135,
      availableQuantity: 540,
      unit: 'kg',
      description:
        'Naturally dried, unpolished split pigeon peas rich in protein with zero artificial oil polish.',
      location: 'Latur, Maharashtra',
      image:
        'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
    {
      farmer: farmer2._id,
      name: 'Heirloom Mustard & Millet Seeds Pack',
      category: 'Seeds',
      pricePerKg: 210,
      availableQuantity: 320,
      unit: 'kg',
      description:
        'High-germination open-pollinated mustard and pearl millet seeds cleaned and tested for sowing.',
      location: 'Karnal, Haryana',
      image:
        'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
    {
      farmer: farmer1._id,
      name: 'Certified Organic Raw Turmeric & Honey Combo',
      category: 'Organic Products',
      pricePerKg: 260,
      availableQuantity: 150,
      unit: 'kg',
      description:
        'High-curcumin Salem turmeric roots paired with multiflora wild farm honey harvested sustainably.',
      location: 'Nashik, Maharashtra',
      image:
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
      organic: true,
    },
  ]);

  const now = new Date();
  const inTwoDays = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
  const inSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  await Deal.create([
    {
      farmer: farmer1._id,
      produce: products[0]._id,
      productName: 'Heirloom Vine Tomatoes',
      category: 'Fresh Vegetables',
      dealType: 'daily',
      originalPrice: 48,
      offerPrice: 34,
      startDate: now,
      endDate: inTwoDays,
      availableQuantity: 120,
      image: products[0].image,
      description: 'Today-only harvest surplus offer on freshly picked vine tomatoes.',
    },
    {
      farmer: farmer1._id,
      produce: products[5]._id,
      productName: 'Ruby Pomegranates (Bulk Crate)',
      category: 'Fruits',
      dealType: 'weekly',
      originalPrice: 140,
      offerPrice: 105,
      startDate: now,
      endDate: inSevenDays,
      availableQuantity: 200,
      image: products[5].image,
      description: 'Weekly wholesale rate for juice bars, shops, and families.',
    },
    {
      farmer: farmer2._id,
      produce: products[2]._id,
      productName: 'Aged Organic Basmati Rice',
      category: 'Grains',
      dealType: 'weekly',
      originalPrice: 92,
      offerPrice: 74,
      startDate: now,
      endDate: inSevenDays,
      availableQuantity: 450,
      image: products[2].image,
      description: 'Weekly seasonal grain discount directly from Karnal mills.',
    },
    {
      farmer: farmer2._id,
      produce: products[3]._id,
      productName: 'Farm-Fresh A2 Gir Cow Milk',
      category: 'Dairy Products',
      dealType: 'daily',
      originalPrice: 78,
      offerPrice: 62,
      startDate: now,
      endDate: inTwoDays,
      availableQuantity: 90,
      image: products[3].image,
      description: 'Morning batch special for direct local and goshala/household orders.',
    },
  ]);

  const lands = await Land.create([
    {
      landowner: landowner._id,
      title: '12-Acre Fertile Alluvial Plot with Drip Irrigation',
      location: 'Anand, Gujarat',
      district: 'Anand',
      state: 'Gujarat',
      acreage: 12,
      soilType: 'Alluvial',
      waterAvailability: 'Canal + Borewell (24x7)',
      electricityAvailability: 'Available (3-Phase Agricultural Supply)',
      landType: 'Irrigated Farmland',
      leaseDuration: '12 - 36 Months',
      rentalPrice: 18500,
      pricePeriod: 'month',
      images: [
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1000&q=80',
      ],
      description:
        'Levelled, high-yield alluvial farmland fenced on all sides with paved tractor access, electricity connection, and installed drip lines suitable for vegetables, orchards, or fodder.',
      isAvailable: true,
    },
    {
      landowner: landowner._id,
      title: '6.5-Acre Organic Black Cotton Soil Farm',
      location: 'Nashik, Maharashtra',
      district: 'Nashik',
      state: 'Maharashtra',
      acreage: 6.5,
      soilType: 'Black Soil',
      waterAvailability: 'Drip Irrigation + Well',
      electricityAvailability: 'Solar Pump + Grid Backup',
      landType: 'Orchard & Horticulture Land',
      leaseDuration: '12 - 60 Months',
      rentalPrice: 14000,
      pricePeriod: 'month',
      images: [
        'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1000&q=80',
      ],
      description:
        'Certified chemical-free for the past 4 years. Ideal for grapes, pomegranates, onions, or high-value horticulture.',
      isAvailable: true,
    },
    {
      landowner: landowner._id,
      title: '20-Acre Riverfront Grain & Fodder Estate',
      location: 'Karnal, Haryana',
      district: 'Karnal',
      state: 'Haryana',
      acreage: 20,
      soilType: 'Loamy',
      waterAvailability: 'River + Tube Well',
      electricityAvailability: 'Available (3-Phase + Generator Hookup)',
      landType: 'Irrigated Farmland',
      leaseDuration: '6 - 24 Months',
      rentalPrice: 28000,
      pricePeriod: 'month',
      images: [
        'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1000&q=80',
      ],
      description:
        'Expansive fertile loamy tract suited for wheat, paddy, or large-scale silage & fodder production with on-site storage shed.',
      isAvailable: true,
    },
  ]);

  await Order.create([
    {
      orderNumber: generateOrderNumber(),
      buyer: customer._id,
      buyerRole: customer.role,
      farmer: farmer1._id,
      items: [
        {
          produce: products[0]._id,
          productName: products[0].name,
          pricePerKg: products[0].pricePerKg,
          quantity: 10,
          subtotal: 480,
          image: products[0].image,
        },
      ],
      totalAmount: 480,
      shippingAddress: {
        fullName: 'Ananya Sharma',
        phone: '+91 98111 22334',
        addressLine: '42 Koregaon Park Lane 4',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411001',
      },
      paymentMethod: 'UPI / Online (Demo)',
      paymentStatus: 'Demo Paid (Simulated)',
      status: 'Delivered',
      statusHistory: [
        { status: 'Pending', note: 'Order placed by buyer.' },
        { status: 'Confirmed', note: 'Confirmed by farmer.' },
        { status: 'Shipped', note: 'Dispatched via morning farm van.' },
        { status: 'Delivered', note: 'Delivered in fresh condition.' },
      ],
    },
    {
      orderNumber: generateOrderNumber(),
      buyer: juice._id,
      buyerRole: juice.role,
      farmer: farmer1._id,
      items: [
        {
          produce: products[5]._id,
          productName: products[5].name,
          pricePerKg: products[5].pricePerKg,
          quantity: 60,
          subtotal: 8400,
          image: products[5].image,
        },
      ],
      totalAmount: 8400,
      shippingAddress: {
        fullName: 'PurePress Cold-Pressed Juices',
        phone: '+91 99887 76655',
        addressLine: '18 Indiranagar 100ft Rd',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
      },
      paymentMethod: 'Bank Transfer',
      status: 'Processing',
      statusHistory: [
        { status: 'Pending', note: 'Bulk juicing order submitted.' },
        { status: 'Confirmed', note: 'Grade A crate allocation confirmed.' },
        { status: 'Processing', note: 'Grading & cold-pack crating underway.' },
      ],
    },
    {
      orderNumber: generateOrderNumber(),
      buyer: goshala._id,
      buyerRole: goshala.role,
      farmer: farmer2._id,
      items: [
        {
          produce: products[6]._id,
          productName: products[6].name,
          pricePerKg: products[6].pricePerKg,
          quantity: 200,
          subtotal: 4800,
          image: products[6].image,
        },
      ],
      totalAmount: 4800,
      shippingAddress: {
        fullName: 'Shri Kamdhenu Goshala Trust',
        phone: '+91 97123 44556',
        addressLine: 'Vrindavan Parikrama Marg',
        city: 'Mathura',
        state: 'Uttar Pradesh',
        postalCode: '281121',
      },
      paymentMethod: 'Cash on Delivery',
      status: 'Delivered',
      statusHistory: [
        { status: 'Pending', note: 'Fodder order placed.' },
        { status: 'Delivered', note: 'Unloaded at Goshala storehouse.' },
      ],
    },
    {
      orderNumber: generateOrderNumber(),
      buyer: shop._id,
      buyerRole: shop.role,
      farmer: farmer2._id,
      items: [
        {
          produce: products[2]._id,
          productName: products[2].name,
          pricePerKg: products[2].pricePerKg,
          quantity: 100,
          subtotal: 9200,
          image: products[2].image,
        },
      ],
      totalAmount: 9200,
      shippingAddress: {
        fullName: 'Kisan Agri Mart & Supply',
        phone: '+91 97654 88990',
        addressLine: 'Plot 9 Mandi Road',
        city: 'Indore',
        state: 'Madhya Pradesh',
        postalCode: '452001',
      },
      paymentMethod: 'Bank Transfer',
      status: 'Pending',
      statusHistory: [{ status: 'Pending', note: 'Wholesale grain order placed.' }],
    },
  ]);

  await Lease.create([
    {
      land: lands[1]._id,
      farmer: farmer1._id,
      landowner: landowner._id,
      durationMonths: 12,
      proposedStartDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      intendedCrop: 'Organic Table Grapes & Pomegranates',
      message: 'We have a dedicated horticulture team nearby and will maintain drip lines.',
      status: 'Pending',
    },
  ]);

  await Complaint.create([
    {
      complaintId: generateComplaintId(),
      user: customer._id,
      userRole: customer.role,
      subject: 'Invoice PDF download request for recent tomato delivery',
      category: 'Order Issue',
      description: 'Delivery was super fresh! Would appreciate a GST itemized receipt copy.',
      status: 'Under Review',
      adminResponse: 'Our billing desk is preparing your itemized receipt.',
    },
  ]);

  console.log('AgriTech seed completed successfully.');
  return true;
}

if (require.main === module) {
  const { connectDB, disconnectDB } = require('../config/db');
  connectDB()
    .then(() => seedIfEmpty())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty };
