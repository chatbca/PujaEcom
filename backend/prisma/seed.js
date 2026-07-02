const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('--- STARTING DATABASE SEEDING ---');

  // 1. Seed Admin Users
  const adminEmail = 'admin@pujaapp.com';
  const adminPassword = 'Admin@123';
  const salt = await bcrypt.genSalt(10);
  const hashedAdminPassword = await bcrypt.hash(adminPassword, salt);

  console.log(`Seeding Admin User: ${adminEmail}...`);
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: 'Puja Super Admin',
      password: hashedAdminPassword,
      role: 'ADMIN',
    },
    create: {
      name: 'Puja Super Admin',
      email: adminEmail,
      password: hashedAdminPassword,
      role: 'ADMIN',
    },
  });
  console.log(`✅ Admin User Upserted successfully. User ID: ${adminUser.id}`);

  // Seed Neelanjan Admin User
  const neelanjanEmail = 'neelanjanv08@gmail.com';
  const neelanjanPassword = 'Admin@123';
  const hashedNeelanjanPassword = await bcrypt.hash(neelanjanPassword, salt);
  console.log(`Seeding Neelanjan Admin User: ${neelanjanEmail}...`);
  const neelanjanAdmin = await prisma.user.upsert({
    where: { email: neelanjanEmail },
    update: {
      name: 'Neelanjan Admin',
      password: hashedNeelanjanPassword,
      role: 'ADMIN',
    },
    create: {
      name: 'Neelanjan Admin',
      email: neelanjanEmail,
      password: hashedNeelanjanPassword,
      role: 'ADMIN',
    },
  });
  console.log(`✅ Neelanjan Admin User Upserted successfully. User ID: ${neelanjanAdmin.id}`);

  // 2. Seed Regular Test User
  const userEmail = 'user@pujaapp.com';
  const userPassword = 'User@123';
  const hashedUserPassword = await bcrypt.hash(userPassword, salt);

  console.log(`Seeding Regular User: ${userEmail}...`);
  const regularUser = await prisma.user.upsert({
    where: { email: userEmail },
    update: {
      name: 'Puja Regular User',
      password: hashedUserPassword,
      role: 'USER',
    },
    create: {
      name: 'Puja Regular User',
      email: userEmail,
      password: hashedUserPassword,
      role: 'USER',
    },
  });
  console.log(`✅ Regular User Upserted successfully. User ID: ${regularUser.id}`);

  // 3. Seed Initial Categories
  console.log('\nSeeding categories...');
  const incenseCategory = await prisma.category.upsert({
    where: { slug: 'incense-dhoop' },
    update: {
      name: 'Incense & Dhoop',
      description: 'Aromatic incense sticks, dhoop cups, and camphor',
    },
    create: {
      name: 'Incense & Dhoop',
      slug: 'incense-dhoop',
      description: 'Aromatic incense sticks, dhoop cups, and camphor',
    },
  });

  const utensilsCategory = await prisma.category.upsert({
    where: { slug: 'puja-utensils' },
    update: {
      name: 'Puja Utensils (Vessels)',
      description: 'Pristine brass, copper, and silver plates, bowls, and lamps',
    },
    create: {
      name: 'Puja Utensils (Vessels)',
      slug: 'puja-utensils',
      description: 'Pristine brass, copper, and silver plates, bowls, and lamps',
    },
  });

  const rangoliCategory = await prisma.category.upsert({
    where: { slug: 'rangoli-items' },
    update: {
      name: 'Rangoli Items',
      description: 'Vibrant powders, stencils, and borders for traditional rangoli',
    },
    create: {
      name: 'Rangoli Items',
      slug: 'rangoli-items',
      description: 'Vibrant powders, stencils, and borders for traditional rangoli',
    },
  });

  const clothesCategory = await prisma.category.upsert({
    where: { slug: 'divine-clothes' },
    update: {
      name: 'Divine Clothes',
      description: 'Drapes, dhoti, sashes, and designer clothes for deities',
    },
    create: {
      name: 'Divine Clothes',
      slug: 'divine-clothes',
      description: 'Drapes, dhoti, sashes, and designer clothes for deities',
    },
  });

  const homaCategory = await prisma.category.upsert({
    where: { slug: 'homa-items' },
    update: {
      name: 'Homa Items',
      description: 'Samagri, herbs, ghee, and wood for sacred fire ceremonies',
    },
    create: {
      name: 'Homa Items',
      slug: 'homa-items',
      description: 'Samagri, herbs, ghee, and wood for sacred fire ceremonies',
    },
  });
  console.log('✅ Categories upserted.');

  // 4. Seed Initial Products
  console.log('\nSeeding products...');
  const incenseProduct = await prisma.product.upsert({
    where: { slug: 'natural-sandalwood-sticks' },
    update: {
      name: 'Natural Sandalwood Sticks',
      description: 'Vedic premium grade organic sandalwood incense sticks',
      price: 150.00,
      compareAtPrice: 180.00,
      stock: 100,
      categoryId: incenseCategory.id,
      isFeatured: true,
    },
    create: {
      name: 'Natural Sandalwood Sticks',
      slug: 'natural-sandalwood-sticks',
      description: 'Vedic premium grade organic sandalwood incense sticks',
      price: 150.00,
      compareAtPrice: 180.00,
      stock: 100,
      categoryId: incenseCategory.id,
      isFeatured: true,
    },
  });

  // Make sure product has a default primary image
  await prisma.productImage.deleteMany({ where: { productId: incenseProduct.id } });
  await prisma.productImage.create({
    data: {
      productId: incenseProduct.id,
      url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&q=80&w=400',
      isPrimary: true,
    },
  });

  const thaliProduct = await prisma.product.upsert({
    where: { slug: 'handcrafted-brass-puja-thali' },
    update: {
      name: 'Handcrafted Brass Puja Thali',
      description: 'Engraved 10-inch designer brass plate with accessories',
      price: 650.00,
      compareAtPrice: 799.00,
      stock: 45,
      categoryId: utensilsCategory.id,
      isFeatured: true,
    },
    create: {
      name: 'Handcrafted Brass Puja Thali',
      slug: 'handcrafted-brass-puja-thali',
      description: 'Engraved 10-inch designer brass plate with accessories',
      price: 650.00,
      compareAtPrice: 799.00,
      stock: 45,
      categoryId: utensilsCategory.id,
      isFeatured: true,
    },
  });

  await prisma.productImage.deleteMany({ where: { productId: thaliProduct.id } });
  await prisma.productImage.create({
    data: {
      productId: thaliProduct.id,
      url: 'https://images.unsplash.com/photo-1543157148-f791168f6ac6?auto=format&fit=crop&q=80&w=400',
      isPrimary: true,
    },
  });
  console.log('✅ Products upserted with primary images.');

  // 5. Seed Puja Bucket (Daily Worship Kit)
  // Total cost: thali (650) + incense (150) = 800. Set selling price = 720 (10% discount).
  console.log('\nSeeding Puja Buckets...');
  
  // Find or create bucket
  const existingBucket = await prisma.pujaBucket.findFirst({
    where: { name: 'Daily Worship Kit' },
  });

  if (existingBucket) {
    // Delete existing items first
    await prisma.pujaBucketItem.deleteMany({
      where: { pujaBucketId: existingBucket.id },
    });
    // Update the bucket details
    await prisma.pujaBucket.update({
      where: { id: existingBucket.id },
      data: {
        description: 'Complete kit containing Pooja Plate and organic Incense sticks',
        price: 720.00,
        items: {
          create: [
            { productId: thaliProduct.id, quantity: 1 },
            { productId: incenseProduct.id, quantity: 1 },
          ],
        },
      },
    });
    console.log('✅ Daily Worship Kit updated.');
  } else {
    await prisma.pujaBucket.create({
      data: {
        name: 'Daily Worship Kit',
        description: 'Complete kit containing Pooja Plate and organic Incense sticks',
        price: 720.00,
        image: 'https://images.unsplash.com/photo-1561571994-3c61c554181a?auto=format&fit=crop&q=80&w=400',
        items: {
          create: [
            { productId: thaliProduct.id, quantity: 1 },
            { productId: incenseProduct.id, quantity: 1 },
          ],
        },
      },
    });
    console.log('✅ Daily Worship Kit created.');
  }

  // 6. Seed Store Settings
  console.log('\nSeeding store settings...');
  await prisma.storeSetting.upsert({
    where: { key: 'COD_MAX_LIMIT' },
    update: { value: 5000 },
    create: { key: 'COD_MAX_LIMIT', value: 5000 },
  });
  console.log('✅ COD_MAX_LIMIT setting upserted.');


  console.log('\n⭐⭐⭐ DATABASE SEEDING SUCCEEDED! ⭐⭐⭐');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
