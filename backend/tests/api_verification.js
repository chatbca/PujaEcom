const app = require('../src/app');
const prisma = require('../src/config/prisma');

const PORT = 5050;
const BASE_URL = `http://localhost:${PORT}/api/v1`;

let server;
let adminToken;
let testCategoryId;
let testProductId;
let adminUserId;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTests() {
  console.log('--- STARTING BACKEND INTEGRATION VERIFICATION ---');

  // Start server
  server = app.listen(PORT, () => {
    console.log(`Test server is running on port ${PORT}...`);
  });

  try {
    // 0. Connect Prisma
    await prisma.$connect();
    console.log('✅ Connected to database for testing.');

    // Clean up any previous test residues if they exist
    await prisma.productImage.deleteMany({
      where: { product: { name: 'Test Puja Incense' } }
    });
    await prisma.product.deleteMany({
      where: { name: 'Test Puja Incense' }
    });
    await prisma.category.deleteMany({
      where: { name: 'Test Rituals' }
    });
    await prisma.user.deleteMany({
      where: { email: 'admin_test@pujaecom.com' }
    });

    // 1. Signup Admin
    console.log('\nTesting: Admin Signup...');
    const signupRes = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Admin User',
        email: 'admin_test@pujaecom.com',
        password: 'password123',
        role: 'ADMIN',
      }),
    });

    const signupData = await signupRes.json();
    if (signupRes.status !== 201) {
      throw new Error(`Signup failed: ${JSON.stringify(signupData)}`);
    }
    adminUserId = signupData.data.user.id;
    console.log(`✅ Admin signed up successfully. User ID: ${adminUserId}`);

    // 2. Login Admin
    console.log('\nTesting: Admin Login...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin_test@pujaecom.com',
        password: 'password123',
      }),
    });

    const loginData = await loginRes.json();
    if (loginRes.status !== 200) {
      throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
    }
    adminToken = loginData.token;
    console.log('✅ Admin logged in. Token acquired.');

    // 3. Create Category (Requires Auth and Admin Role)
    console.log('\nTesting: Create Category...');
    const categoryRes = await fetch(`${BASE_URL}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Test Rituals',
        description: 'Ritual items for verification tests',
      }),
    });

    const categoryData = await categoryRes.json();
    if (categoryRes.status !== 201) {
      throw new Error(`Category creation failed: ${JSON.stringify(categoryData)}`);
    }
    testCategoryId = categoryData.data.category.id;
    console.log(`✅ Category created. Category ID: ${testCategoryId}`);

    // 4. Duplicate Category Verification (Should Fail)
    console.log('\nTesting: Duplicate Category Constraint...');
    const duplicateCategoryRes = await fetch(`${BASE_URL}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Test Rituals',
        description: 'Duplicate description',
      }),
    });

    const duplicateCategoryData = await duplicateCategoryRes.json();
    if (duplicateCategoryRes.status === 400) {
      console.log('✅ Duplicate category correctly rejected with 400 Bad Request.');
    } else {
      throw new Error(`Duplicate category not rejected: status ${duplicateCategoryRes.status}`);
    }

    // 5. Create Product (Requires Auth and Admin Role)
    console.log('\nTesting: Create Product...');
    const productRes = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Test Puja Incense',
        description: 'Vedic premium natural incense sticks',
        price: 150.00,
        compareAtPrice: 199.00,
        stock: 50,
        categoryId: testCategoryId,
        images: ['https://example.com/incense.jpg'],
        isFeatured: true,
      }),
    });

    const productData = await productRes.json();
    if (productRes.status !== 201) {
      throw new Error(`Product creation failed: ${JSON.stringify(productData)}`);
    }
    testProductId = productData.data.product.id;
    console.log(`✅ Product created. Product ID: ${testProductId}`);

    // 6. Get All Products (Public)
    console.log('\nTesting: Get All Products...');
    const listRes = await fetch(`${BASE_URL}/products`);
    const listData = await listRes.json();
    if (listRes.status !== 200 || listData.results === 0) {
      throw new Error(`Product listing failed: ${JSON.stringify(listData)}`);
    }
    console.log(`✅ Products retrieved. Count: ${listData.results}`);

    // 7. Get Product by ID (Public)
    console.log('\nTesting: Get Product by ID...');
    const getRes = await fetch(`${BASE_URL}/products/${testProductId}`);
    const getData = await getRes.json();
    if (getRes.status !== 200) {
      throw new Error(`Get Product failed: ${JSON.stringify(getData)}`);
    }
    console.log(`✅ Product retrieved by ID: ${getData.data.product.name}`);

    // 8. Update Product (Requires Admin Role)
    console.log('\nTesting: Update Product...');
    const updateRes = await fetch(`${BASE_URL}/products/${testProductId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        price: 135.00,
        stock: 45,
      }),
    });

    const updateData = await updateRes.json();
    if (updateRes.status !== 200) {
      throw new Error(`Update Product failed: ${JSON.stringify(updateData)}`);
    }
    console.log(`✅ Product updated. New price: ${updateData.data.product.price}, New stock: ${updateData.data.product.stock}`);

    // 9. Delete Product (Requires Admin Role)
    console.log('\nTesting: Delete Product...');
    const deleteProductRes = await fetch(`${BASE_URL}/products/${testProductId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    if (deleteProductRes.status !== 204) {
      throw new Error(`Delete Product failed: status ${deleteProductRes.status}`);
    }
    console.log('✅ Product deleted successfully.');

    // 10. Delete Category (Requires Admin Role)
    console.log('\nTesting: Delete Category...');
    const deleteCategoryRes = await fetch(`${BASE_URL}/categories/${testCategoryId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });

    if (deleteCategoryRes.status !== 204) {
      throw new Error(`Delete Category failed: status ${deleteCategoryRes.status}`);
    }
    console.log('✅ Category deleted successfully.');

    // 11. Clean up User
    await prisma.user.delete({
      where: { id: adminUserId },
    });
    console.log('✅ Cleaned up admin test user.');

    console.log('\n⭐⭐⭐ INTEGRATION VERIFICATION SUCCEEDED! ⭐⭐⭐');
  } catch (error) {
    console.error('\n❌ INTEGRATION VERIFICATION FAILED!');
    console.error(error);
    process.exitCode = 1;
  } finally {
    // Shutdown server
    if (server) {
      server.close(() => {
        console.log('Server connection closed.');
      });
    }
    // Disconnect DB client
    await prisma.$disconnect();
    console.log('DB Connection disconnected.');
  }
}

runTests();
