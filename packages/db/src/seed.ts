import { prisma } from './client';
import { hash } from 'bcryptjs';

export async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...');

    // Seed Categories
    const categories = [
      { name: 'Seeds', description: 'Agricultural seeds and planting material' },
      { name: 'Fertilizers', description: 'Chemical and organic fertilizers' },
      { name: 'Pesticides', description: 'Insecticides, fungicides, herbicides' },
      { name: 'Tools', description: 'Agricultural tools and equipment' },
      { name: 'Irrigation', description: 'Irrigation equipment and supplies' },
      { name: 'Animal Feed', description: 'Livestock and poultry feed' },
      { name: 'Veterinary', description: 'Veterinary medicines and supplies' },
      { name: 'Others', description: 'Miscellaneous agricultural supplies' }
    ];

    for (const category of categories) {
      await prisma.category.upsert({
        where: { name: category.name },
        update: {},
        create: category
      });
    }

    // Seed Units
    const units = [
      { name: 'Kilogram', symbol: 'kg' },
      { name: 'Gram', symbol: 'g' },
      { name: 'Litre', symbol: 'L' },
      { name: 'Millilitre', symbol: 'ml' },
      { name: 'Packet', symbol: 'pkt' },
      { name: 'Piece', symbol: 'pc' },
      { name: 'Bundle', symbol: 'bdl' },
      { name: 'Meter', symbol: 'm' },
      { name: 'Square Meter', symbol: 'sqm' }
    ];

    for (const unit of units) {
      await prisma.unit.upsert({
        where: { symbol: unit.symbol },
        update: {},
        create: unit
      });
    }

    // Seed Default Admin User
    const adminPassword = await hash('admin123', 12);
    await prisma.user.upsert({
      where: { username: 'admin' },
      update: {},
      create: {
        username: 'admin',
        password: adminPassword,
        role: 'ADMIN',
        name: 'System Administrator',
        email: 'admin@krushikendra.com'
      }
    });

    // Seed Default Manager User
    const managerPassword = await hash('manager123', 12);
    await prisma.user.upsert({
      where: { username: 'manager' },
      update: {},
      create: {
        username: 'manager',
        password: managerPassword,
        role: 'MANAGER',
        name: 'Store Manager',
        email: 'manager@krushikendra.com'
      }
    });

    // Seed Default Cashier User
    const cashierPassword = await hash('cashier123', 12);
    await prisma.user.upsert({
      where: { username: 'cashier' },
      update: {},
      create: {
        username: 'cashier',
        password: cashierPassword,
        role: 'CASHIER',
        name: 'Store Cashier',
        email: 'cashier@krushikendra.com'
      }
    });

    // Seed System Settings
    const systemSettings = [
      { key: 'SHOP_NAME', value: 'Krushi Kendra', description: 'Name of the shop' },
      { key: 'SHOP_ADDRESS', value: 'Your Shop Address Here', description: 'Shop address' },
      { key: 'SHOP_PHONE', value: '+91-XXXXXXXXXX', description: 'Shop phone number' },
      { key: 'SHOP_GST', value: 'GST Number Here', description: 'Shop GST number' },
      { key: 'CURRENCY', value: 'INR', description: 'Default currency' },
      { key: 'LOW_STOCK_THRESHOLD', value: '10', description: 'Low stock alert threshold' },
      { key: 'EXPIRY_ALERT_DAYS', value: '30', description: 'Days before expiry to show alert' },
      { key: 'BACKUP_FREQUENCY', value: 'DAILY', description: 'Automatic backup frequency' },
      { key: 'THERMAL_PRINTER_WIDTH', value: '80', description: 'Thermal printer width in mm' }
    ];

    for (const setting of systemSettings) {
      await prisma.systemSetting.upsert({
        where: { key: setting.key },
        update: {},
        create: setting
      });
    }

    console.log('✅ Database seeding completed successfully!');
    console.log('📋 Default users created:');
    console.log('   - admin/admin123 (Administrator)');
    console.log('   - manager/manager123 (Manager)');
    console.log('   - cashier/cashier123 (Cashier)');

  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    throw error;
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}
