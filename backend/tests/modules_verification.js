const app = require('../src/app');
const prisma = require('../src/config/prisma');

const PORT = 5555;
const BASE_URL = `http://127.0.0.1:${PORT}/api/v1`;

let server;
let adminToken;
let userToken;
let adminUserId;
let regularUserId;
let testCategoryId;
let testProductId;
let testAddressId;
let testCartItemId;
let testOrderId;

async function runTests() {
  console.log('--- STARTING EXPANSION MODULES INTEGRATION VERIFICATION ---');

  // Start server
  server = app.listen(PORT, () => {
    console.log(`Verification test server running on port ${PORT}...`);
  });

  try {
    // 0. Connect Prisma
    await prisma.$connect();
    console.log('✅ Connected to database.');

    // Clean up past runs
    await prisma.orderItem.deleteMany({});
    await prisma.payment.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.cartItem.deleteMany({});
    await prisma.cart.deleteMany({});
    await prisma.address.deleteMany({});
    await prisma.productImage.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.category.deleteMany({});
    await prisma.user.deleteMany({
      where: { email: { in: ['admin_mod@puja.com', 'user_mod@puja.com'] } }
    });

    // 1. Sign up Admin & User
    console.log('\nTesting: Signups...');
    const adminSignup = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Mod Admin',
        email: 'admin_mod@puja.com',
        password: 'password123',
        role: 'ADMIN',
      }),
    });
    const adminSignupData = await adminSignup.json();
    adminToken = adminSignupData.token;
    adminUserId = adminSignupData.data.user.id;

    const userSignup = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Mod User',
        email: 'user_mod@puja.com',
        password: 'password123',
        role: 'USER',
      }),
    });
    const userSignupData = await userSignup.json();
    userToken = userSignupData.token;
    regularUserId = userSignupData.data.user.id;
    console.log('✅ Signups completed. Tokens acquired.');

    // 2. Admin creates Category & Product (initial stock = 10)
    console.log('\nTesting: Admin creating Catalog (Category & Product)...');
    const categoryRes = await fetch(`${BASE_URL}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Pooja Utensils',
        description: 'Traditional metal plates, lamps, and bowls',
      }),
    });
    const categoryData = await categoryRes.json();
    testCategoryId = categoryData.data.category.id;

    // Verify Category Pagination
    const catPageRes = await fetch(`${BASE_URL}/categories?page=1&limit=5&search=Utensils`);
    const catPageData = await catPageRes.json();
    if (catPageData.results !== 1) {
      throw new Error(`Category pagination failed: ${JSON.stringify(catPageData)}`);
    }
    console.log('✅ Category created and verified via Paginated Filter Search.');

    const productRes = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: 'Brass Pooja Thali',
        description: 'Engraved 10-inch premium brass plate',
        price: 500.00,
        compareAtPrice: 599.00,
        stock: 10,
        categoryId: testCategoryId,
        images: ['https://example.com/brass-plate.jpg'],
        isFeatured: true,
      }),
    });
    const productData = await productRes.json();
    testProductId = productData.data.product.id;
    console.log(`✅ Product created. Product: ${productData.data.product.name}. Stock: 10`);

    // 3. User adds Address
    console.log('\nTesting: Shipping Address CRUD...');
    const addressRes = await fetch(`${BASE_URL}/addresses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        name: 'Mod User Shipping',
        phone: '9898989898',
        streetAddress: 'Flat 402, Sai Residency',
        city: 'Varanasi',
        state: 'Uttar Pradesh',
        postalCode: '221001',
      }),
    });
    const addressData = await addressRes.json();
    testAddressId = addressData.data.address.id;
    if (!addressData.data.address.isDefault) {
      throw new Error('First address should automatically be default');
    }
    console.log(`✅ Address created and verified. ID: ${testAddressId} (isDefault: true)`);

    // 4. Cart management
    console.log('\nTesting: Shopping Cart operations...');
    const cartAddRes = await fetch(`${BASE_URL}/carts/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        productId: testProductId,
        quantity: 2,
      }),
    });
    const cartAddData = await cartAddRes.json();
    testCartItemId = cartAddData.data.cartItem.id;
    console.log('✅ Added 2 Brass Pooja Thali to user cart.');

    // Fetch user cart (verifies calculations)
    const cartGetRes = await fetch(`${BASE_URL}/carts`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const cartGetData = await cartGetRes.json();
    if (cartGetData.data.cart.cartTotal !== 1000) {
      throw new Error(`Cart total calculation incorrect: expected 1000, got ${cartGetData.data.cart.cartTotal}`);
    }
    console.log(`✅ Cart retrieved successfully. Total cost: Rs. ${cartGetData.data.cart.cartTotal}`);

    // 5. Checkout / Place Order (Transacts stock deduction, creates order, payment, and clears cart)
    console.log('\nTesting: Place Order (Transaction processing)...');
    const orderCreateRes = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        addressId: testAddressId,
        paymentMethod: 'COD',
      }),
    });
    const orderCreateData = await orderCreateRes.json();
    if (orderCreateRes.status !== 201) {
      throw new Error(`Order placement failed: ${JSON.stringify(orderCreateData)}`);
    }
    testOrderId = orderCreateData.data.order.id;
    console.log(`✅ Order placed successfully! Order ID: ${testOrderId}`);

    // 6. Post-Checkout Checks (Inventory decrement, cart clearing)
    console.log('\nTesting: Post-Checkout verifications...');
    
    // Check product stock in database
    const dbProduct = await prisma.product.findUnique({
      where: { id: testProductId },
    });
    if (dbProduct.stock !== 8) {
      throw new Error(`Expected product stock to be 8, but got ${dbProduct.stock}`);
    }
    console.log('✅ Inventory correctly decremented: stock is now 8 (originally 10).');

    // Check cart is empty
    const postCartRes = await fetch(`${BASE_URL}/carts`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const postCartData = await postCartRes.json();
    if (postCartData.data.cart.items.length !== 0) {
      throw new Error('User cart items were not cleared after order placement.');
    }
    console.log('✅ User cart cleared successfully.');

    // 7. Verify out of stock validation block
    console.log('\nTesting: Out-of-Stock validation checks...');
    // Try to add 9 items to cart (which exceeds available stock = 8)
    const cartFailRes = await fetch(`${BASE_URL}/carts/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        productId: testProductId,
        quantity: 9,
      }),
    });
    const cartFailData = await cartFailRes.json();
    if (cartFailRes.status === 400) {
      console.log('✅ Out-of-stock validation properly caught item request: 400 Bad Request returned.');
    } else {
      throw new Error(`Out of stock check failed, returned status: ${cartFailRes.status}`);
    }

    // 8. Admin order status management
    console.log('\nTesting: Admin Order Status changes...');
    const statusUpdateRes = await fetch(`${BASE_URL}/orders/${testOrderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        status: 'CONFIRMED',
      }),
    });
    const statusUpdateData = await statusUpdateRes.json();
    if (statusUpdateData.data.order.status !== 'CONFIRMED') {
      throw new Error(`Order status update failed. Status: ${statusUpdateData.data.order.status}`);
    }
    console.log(`✅ Order status updated successfully to: ${statusUpdateData.data.order.status}`);

    // Clean up
    console.log('\nCleaning up database testing records...');
    await prisma.orderItem.deleteMany({});
    await prisma.payment.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.cartItem.deleteMany({});
    await prisma.cart.deleteMany({});
    await prisma.address.deleteMany({});
    await prisma.productImage.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.category.deleteMany({});
    await prisma.user.deleteMany({
      where: { id: { in: [adminUserId, regularUserId] } },
    });
    console.log('✅ Database clean.');

    console.log('\n⭐⭐⭐ PLATFORM EXPANSION VERIFICATION SUCCEEDED! ⭐⭐⭐');
  } catch (error) {
    console.error('\n❌ PLATFORM EXPANSION VERIFICATION FAILED!');
    console.error(error);
    process.exitCode = 1;
  } finally {
    // Stop server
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
