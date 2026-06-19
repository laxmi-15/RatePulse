const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Clear existing database entries
  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing tables.');

  // Common password meeting rules (8-16 chars, 1+ uppercase, 1+ special char)
  const defaultPassword = 'SecurePassword123!';
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);

  // 2. Create System Admin (Name length must be between 20 and 60 characters)
  const admin = await prisma.user.create({
    data: {
      name: 'System Administrator Owner Account', // 35 chars
      email: 'admin@storerating.com',
      password: hashedPassword,
      address: '123 Main Admin Command Center, Silicon Valley, CA 94025',
      role: 'ADMIN'
    }
  });
  console.log('✅ Created System Administrator');

  // 3. Create 3 Store Owners (Name length between 20 and 60 characters)
  const owners = [];
  for (let i = 1; i <= 3; i++) {
    const owner = await prisma.user.create({
      data: {
        name: `Store Owner User Account Number ${i}`, // 33 chars
        email: `owner${i}@storerating.com`,
        password: hashedPassword,
        address: `${100 + i * 15} Business Avenue, Retail District, RD 5000${i}`,
        role: 'STORE_OWNER'
      }
    });
    owners.push(owner);
  }
  console.log('✅ Created 3 Store Owners');

  // 4. Create 10 Stores (Name length between 20 and 60 characters)
  const storeNames = [
    'Gourmet Kitchen Food Boutique', // 29 chars
    'Super Mart Hypermarket Local Store', // 34 chars
    'Electro World Digital Tech Store', // 32 chars
    'Fashion Hub Clothes Outlet Shop', // 31 chars
    'Organic Green Grocery Fresh Store', // 33 chars
    'Apex Fitness Sports Equipment Shop', // 34 chars
    'Corner Book Emporium Novel Library', // 34 chars
    'Elite Auto Repair Garage Services', // 33 chars
    'Urban Flora Gardening Flower Shop', // 33 chars
    'Daily Coffee Roast Cafe Bistro' // 30 chars
  ];

  const stores = [];
  for (let i = 0; i < 10; i++) {
    // Assign owners to the first 3 stores, others have no owner
    const ownerId = i < 3 ? owners[i].id : null;
    const store = await prisma.store.create({
      data: {
        name: storeNames[i],
        email: `store${i + 1}@storerating.com`,
        address: `${200 + i * 33} Commercial Road, Shopping Plaza Suite ${i + 1}`,
        ownerId: ownerId
      }
    });
    stores.push(store);
  }
  console.log('✅ Created 10 Stores');

  // 5. Create 20 Normal Users (Name length between 20 and 60 characters)
  const users = [];
  for (let i = 1; i <= 20; i++) {
    const user = await prisma.user.create({
      data: {
        name: `Normal User Account Number ${i.toString().padStart(2, '0')}`, // 31 chars
        email: `user${i}@storerating.com`,
        password: hashedPassword,
        address: `${300 + i * 12} Residential Lane, Suburban Area, Block ${i}`,
        role: 'USER'
      }
    });
    users.push(user);
  }
  console.log('✅ Created 20 Normal Users');

  // 6. Create Sample Ratings
  // Let's seed random ratings (1 to 5) for normal users to stores
  let ratingCount = 0;
  for (let i = 0; i < users.length; i++) {
    const user = users[i];
    // Each user rates 4-6 random stores
    const storesToRateCount = 4 + (i % 3); // 4, 5, or 6
    const shuffledStores = [...stores].sort(() => 0.5 - Math.random());
    const storesSelected = shuffledStores.slice(0, storesToRateCount);

    for (let j = 0; j < storesSelected.length; j++) {
      const store = storesSelected[j];
      // Generate deterministic but pseudo-random rating between 1 and 5
      const ratingVal = 1 + ((i + j) % 5); // 1, 2, 3, 4, or 5

      await prisma.rating.create({
        data: {
          userId: user.id,
          storeId: store.id,
          rating: ratingVal
        }
      });
      ratingCount++;
    }
  }
  console.log(`✅ Created ${ratingCount} Sample Ratings`);

  console.log('🌱 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
