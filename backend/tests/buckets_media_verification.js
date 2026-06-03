const app = require('../src/app');
const prisma = require('../src/config/prisma');

const PORT = 5556;
const BASE_URL = `http://127.0.0.1:${PORT}/api/v1`;

let server;
let adminToken;
let adminUserId;
let testCategoryId;
let testProductId;
let testBucketId;

async function runTests() {
  console.log('--- STARTING BUCKETS & MEDIA INTEGRATION VERIFICATION ---');

  // Start server
  server = app.listen(PORT, () => {
    console.log(`Verification test server running on port ${PORT}...`);
  });

  try {
    // 0. Connect Prisma
    await prisma.$connect();
    console.log('✅ Connected to database.');

    // Clean residues
    await prisma.pujaBucketItem.deleteMany({});
    await prisma.pujaBucket.deleteMany({});
    await prisma.productImage.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.category.deleteMany({});
    await prisma.user.deleteMany({
      where: { email: 'admin_media@puja.com' }
    });

    // 1. Sign up admin
    console.log('\nTesting: Admin Signup...');
    const adminSignup = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Media Admin',
        email: 'admin_media@puja.com',
        password: 'password123',
        role: 'ADMIN',
      }),
    });
    const adminSignupData = await adminSignup.json();
    adminToken = adminSignupData.token;
    adminUserId = adminSignupData.data.user.id;
    console.log('✅ Admin token acquired.');

    // 2. Create Category
    console.log('\nTesting: Create Category...');
    const categoryRes = await fetch(`${BASE_URL}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Incense Kits',
        description: 'Assorted premium incense collection',
      }),
    });
    const categoryData = await categoryRes.json();
    testCategoryId = categoryData.data.category.id;
    console.log(`✅ Category created. ID: ${testCategoryId}`);

    // 3. Create Product (price = 200)
    console.log('\nTesting: Create Product...');
    const productRes = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Sandalwood sticks',
        description: 'Vedic natural sandalwood sticks',
        price: 200.00,
        stock: 50,
        categoryId: testCategoryId,
      }),
    });
    const productData = await productRes.json();
    testProductId = productData.data.product.id;
    console.log(`✅ Product created. ID: ${testProductId}`);

    // 4. Test Media Upload (Product Image)
    console.log('\nTesting: Multer + Sharp WebP product image upload...');
    const formData = new FormData();
    // 1x1 Transparent PNG base64 representation
    const base64Png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    const pngBuffer = Buffer.from(base64Png, 'base64');
    const blob = new Blob([pngBuffer], { type: 'image/png' });
    
    formData.append('image', blob, 'test-pixel.png');
    formData.append('isPrimary', 'true');

    const imageUploadRes = await fetch(`${BASE_URL}/media/upload/products/${testProductId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
      body: formData,
    });
    const imageUploadData = await imageUploadRes.json();
    if (imageUploadRes.status !== 201) {
      throw new Error(`Media upload failed: ${JSON.stringify(imageUploadData)}`);
    }
    const uploadedUrl = imageUploadData.data.productImage.url;
    console.log(`✅ Image uploaded and converted to WebP successfully. URL: ${uploadedUrl}`);

    // Verify it exists in database
    const dbImages = await prisma.productImage.findMany({
      where: { productId: testProductId },
    });
    if (dbImages.length !== 1 || !dbImages[0].url.endsWith('.webp')) {
      throw new Error(`Image relational mapping failed: ${JSON.stringify(dbImages)}`);
    }
    console.log('✅ ProductImage record correctly created and linked in PostgreSQL database.');

    // 5. Test Media Upload (Category Image)
    console.log('\nTesting: Category image upload...');
    const categoryFormData = new FormData();
    categoryFormData.append('image', blob, 'category.png');

    const catImageUploadRes = await fetch(`${BASE_URL}/media/upload/categories/${testCategoryId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
      body: categoryFormData,
    });
    const catImageUploadData = await catImageUploadRes.json();
    if (catImageUploadRes.status !== 200) {
      throw new Error(`Category image upload failed: ${JSON.stringify(catImageUploadData)}`);
    }
    console.log(`✅ Category header image updated. URL: ${catImageUploadData.data.category.image}`);

    // 6. Create PujaBucket with Dynamic Pricing (Product qty=2, discount=10%)
    // Price calculation: (2 * 200) = 400. After 10% discount = 360.
    console.log('\nTesting: Create PujaBucket with dynamic pricing calculations...');
    const bucketCreateRes = await fetch(`${BASE_URL}/puja-buckets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Mega Pooja Kit',
        description: 'Contains sandal sticks and organic items',
        discountPercentage: 10,
        items: [
          { productId: testProductId, quantity: 2 }
        ],
      }),
    });
    const bucketCreateData = await bucketCreateRes.json();
    if (bucketCreateRes.status !== 201) {
      throw new Error(`Bucket creation failed: ${JSON.stringify(bucketCreateData)}`);
    }
    testBucketId = bucketCreateData.data.pujaBucket.id;
    const finalPrice = parseFloat(bucketCreateData.data.pujaBucket.price);
    if (finalPrice !== 360) {
      throw new Error(`Pricing calculation wrong. Expected 360, but got ${finalPrice}`);
    }
    console.log(`✅ PujaBucket created with correct computed bundle price of Rs. ${finalPrice} (Original Rs. 400).`);

    // 7. Verify dynamic price update (update discount to 20%)
    // Expected updated price: 400 - 20% = 320
    console.log('\nTesting: Update PujaBucket discount percentage (Recalculates pricing)...');
    const bucketUpdateRes = await fetch(`${BASE_URL}/puja-buckets/${testBucketId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        discountPercentage: 20,
      }),
    });
    const bucketUpdateData = await bucketUpdateRes.json();
    const updatedPrice = parseFloat(bucketUpdateData.data.pujaBucket.price);
    if (updatedPrice !== 320) {
      throw new Error(`Recalculation failed. Expected 320, but got ${updatedPrice}`);
    }
    console.log(`✅ PujaBucket price dynamically updated to Rs. ${updatedPrice} after discount modifications.`);

    // 8. Delete PujaBucket
    console.log('\nTesting: Delete PujaBucket...');
    const bucketDelRes = await fetch(`${BASE_URL}/puja-buckets/${testBucketId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (bucketDelRes.status !== 204) {
      throw new Error('Bucket deletion failed');
    }
    console.log('✅ PujaBucket deleted successfully.');

    // Clean up
    console.log('\nCleaning up database testing records...');
    await prisma.pujaBucketItem.deleteMany({});
    await prisma.pujaBucket.deleteMany({});
    await prisma.productImage.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.category.deleteMany({});
    await prisma.user.deleteMany({
      where: { id: adminUserId },
    });
    console.log('✅ Database clean.');

    console.log('\n⭐⭐⭐ BUCKETS & MEDIA INTEGRATION VERIFICATION SUCCEEDED! ⭐⭐⭐');
  } catch (error) {
    console.error('\n❌ BUCKETS & MEDIA INTEGRATION VERIFICATION FAILED!');
    console.error(error);
    process.exitCode = 1;
  } finally {
    if (server) {
      server.close(() => {
        console.log('Test server connection closed.');
      });
    }
    await prisma.$disconnect();
    console.log('DB Connection disconnected.');
  }
}

runTests();
