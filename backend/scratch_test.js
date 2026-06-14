const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  try {
    const categories = await prisma.category.findMany();
    console.log("=== CATEGORIES ===");
    console.log(JSON.stringify(categories, null, 2));

    const products = await prisma.product.findMany({
      include: { images: true }
    });
    console.log("=== PRODUCTS ===");
    console.log(JSON.stringify(products.slice(0, 5), null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}
run();
