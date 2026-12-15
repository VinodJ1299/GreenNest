import dotenv from 'dotenv';
import crypto from 'crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Product from '../models/Product.js';

dotenv.config();

const DEMO_VENDOR_EMAIL = 'nursery@greennest.local';

const DEMO_PRODUCTS = [
  {
    name: 'Monstera Deliciosa',
    category: 'Indoor Plants',
    price: 799,
    stock: 18,
    description:
      'Iconic split-leaf tropical houseplant suited for bright indirect light. Grown in a breathable coco-peat nursery mix.',
    imageUrl:
      'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Peace Lily (Spathiphyllum)',
    category: 'Indoor Plants',
    price: 549,
    stock: 24,
    description:
      'Low-maintenance indoor flowering plant with glossy deep-green leaves and creamy white spathes.',
    imageUrl:
      'https://images.unsplash.com/photo-1593691509543-c55fb32d8de5?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Golden Areca Palm',
    category: 'Outdoor Plants',
    price: 899,
    stock: 12,
    description:
      'Feathery, pet-friendly palm ideal for patios, sunny balconies, and bright entryways.',
    imageUrl:
      'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Red Hibiscus (Gudhal)',
    category: 'Flowering Plants',
    price: 399,
    stock: 30,
    description:
      'Sun-loving flowering shrub producing vibrant crimson blooms throughout warm seasons.',
    imageUrl:
      'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Fragrant Jasmine (Mogra)',
    category: 'Flowering Plants',
    price: 349,
    stock: 20,
    description:
      'Aromatic white blossoms perfect for sunny terraces, balconies, and courtyard trellises.',
    imageUrl:
      'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Kitchen Herb Seed Kit',
    category: 'Seeds',
    price: 299,
    stock: 40,
    description:
      'Curated heirloom seed pack featuring sweet basil, coriander, mint, and parsley for home gardens.',
    imageUrl:
      'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Handcrafted Terracotta Planter',
    category: 'Pots & Planters',
    price: 649,
    stock: 15,
    description:
      'Porous, breathable natural clay pot with drainage hole and matching saucer for healthy roots.',
    imageUrl:
      'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Carbon-Steel Pruning Shears',
    category: 'Gardening Tools',
    price: 499,
    stock: 22,
    description:
      'Precision bypass blades with an ergonomic non-slip grip for clean stem and shrub trimming.',
    imageUrl:
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80',
  },
];

async function seedDemoProducts() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set in server/.env');
  }

  await mongoose.connect(process.env.MONGODB_URI);

  let vendor = await User.findOne({ email: DEMO_VENDOR_EMAIL });
  if (!vendor) {
    vendor = await User.create({
      name: 'GreenNest Partner Nursery',
      email: DEMO_VENDOR_EMAIL,
      phone: '9800000001',
      password: `GN_${crypto.randomBytes(8).toString('hex')}`,
      role: 'vendor',
      isApproved: true,
      isActive: true,
    });
  } else if (!vendor.isApproved || !vendor.isActive || vendor.role !== 'vendor') {
    vendor.role = 'vendor';
    vendor.isApproved = true;
    vendor.isActive = true;
    await vendor.save();
  }

  let createdCount = 0;
  for (const item of DEMO_PRODUCTS) {
    const existing = await Product.findOne({
      name: item.name,
      vendor: vendor._id,
    });

    if (!existing) {
      await Product.create({
        ...item,
        isActive: true,
        vendor: vendor._id,
      });
      createdCount += 1;
    }
  }

  const totalForVendor = await Product.countDocuments({ vendor: vendor._id });
  console.log(
    `Seed complete: added ${createdCount} new demo product(s). Total products for ${vendor.name}: ${totalForVendor}`
  );

  await mongoose.disconnect();
}

seedDemoProducts().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
