const http = require('http');

const loginData = JSON.stringify({
  email: 'admin@pujaapp.com',
  password: 'Admin@123'
});

const reqLogin = http.request({
  hostname: 'localhost',
  port: 5000,
  path: '/api/v1/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(loginData)
  }
}, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    const data = JSON.parse(body);
    const token = data.token;
    if (!token) {
      console.error('Login failed:', data);
      return;
    }
    console.log('Logged in successfully. Token obtained.');
    testProductPost(token);
  });
});

reqLogin.write(loginData);
reqLogin.end();

function testProductPost(token) {
  // Let's test with a category ID we know exists (Incense & Dhoop)
  const productPayload = JSON.stringify({
    name: "Brass Puja Thali",
    sku: "BPT001-" + Date.now(),
    price: 999,
    mrp: 1200,
    sellingPrice: 999,
    stock: 50,
    description: "Premium brass pooja plate",
    categoryId: "49e97cdf-a2fa-49a0-a3e0-0629c7d52702",
    isAvailable: true,
    images: ["https://res.cloudinary.com/demo/image/upload/sample.jpg"]
  });

  console.log('Sending test POST /api/v1/products...');
  const reqPost = http.request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/v1/products',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(productPayload),
      'Authorization': 'Bearer ' + token
    }
  }, (res) => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
      console.log('Response Status:', res.statusCode);
      try {
        console.log('Response Body:', JSON.stringify(JSON.parse(body), null, 2));
      } catch {
        console.log('Response Body:', body);
      }
    });
  });

  reqPost.write(productPayload);
  reqPost.end();
}
