import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seeding...');

    // ============================================
    // 1. ОЧИСТКА ДАННЫХ (опционально)
    // ============================================

    console.log('🗑️  Clearing existing data...');
    await prisma.systemLog.deleteMany();
    await prisma.blockedSlot.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.inventoryItem.deleteMany();
    await prisma.customer.deleteMany();
    await prisma.service.deleteMany();
    await prisma.barber.deleteMany();
    await prisma.adminUser.deleteMany();

    // ============================================
    // 2. СОЗДАНИЕ АДМИНА
    // ============================================

    console.log('👤 Creating admin user...');

    const passwordHash = await bcrypt.hash('admin123', 12);

    await prisma.adminUser.create({
        data: {
            username: 'admin',
            passwordHash,
            role: 'super_admin',
        },
    });

    // ============================================
    // 3. СОЗДАНИЕ УСЛУГ
    // ============================================

    console.log('✂️  Creating services...');

    const services = await Promise.all([
        prisma.service.create({
            data: {
                name: 'The Classic Cut',
                duration: 45,
                price: 35,
                description: 'Precision haircut with hot towel finish and styling.',
                category: 'hair',
                videoUrl: 'https://cdn.coverr.co/videos/coverr-haircut-with-scissors-5390/1080p.mp4',
            },
        }),
        prisma.service.create({
            data: {
                name: 'Beard Sculpting',
                duration: 30,
                price: 25,
                description: 'Expert trimming, shaping, and conditioning for your beard.',
                category: 'beard',
                videoUrl: 'https://cdn.coverr.co/videos/coverr-shaving-beard-with-electric-razor-5396/1080p.mp4',
            },
        }),
        prisma.service.create({
            data: {
                name: 'The Royal Treatment',
                duration: 75,
                price: 65,
                description: 'Haircut, beard trim, facial massage, and hot towel shave.',
                category: 'combo',
                videoUrl: 'https://cdn.coverr.co/videos/coverr-barber-spraying-water-5395/1080p.mp4',
            },
        }),
        prisma.service.create({
            data: {
                name: 'Kids Cut',
                duration: 30,
                price: 25,
                description: 'Gentle and stylish cut for gentlemen under 12.',
                category: 'kids',
                videoUrl: 'https://cdn.coverr.co/videos/coverr-haircut-with-scissors-5390/1080p.mp4',
            },
        }),
        prisma.service.create({
            data: {
                name: 'Buzz Cut',
                duration: 20,
                price: 20,
                description: 'Single guard all over, tapered edges, hot towel.',
                category: 'hair',
                videoUrl: 'https://cdn.coverr.co/videos/coverr-barber-cutting-hair-with-trimmer-5398/1080p.mp4',
            },
        }),
        prisma.service.create({
            data: {
                name: 'Hot Towel Shave',
                duration: 30,
                price: 30,
                description: 'Traditional straight razor shave with essential oils.',
                category: 'beard',
                videoUrl: 'https://cdn.coverr.co/videos/coverr-barber-applying-shaving-foam-5400/1080p.mp4',
            },
        }),
    ]);

    // ============================================
    // 4. СОЗДАНИЕ МАСТЕРОВ
    // ============================================

    console.log('💈 Creating barbers...');

    const barbers = await Promise.all([
        prisma.barber.create({
            data: {
                name: 'Marcus "The Blade"',
                role: 'Master Barber',
                image: 'https://images.unsplash.com/photo-1583542225031-4884a04927ba?q=80&w=2574&auto=format&fit=crop',
                specialties: ['Fades', 'Razor Art'],
            },
        }),
        prisma.barber.create({
            data: {
                name: 'Sarah Jenkins',
                role: 'Senior Stylist',
                image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=2670&auto=format&fit=crop',
                specialties: ['Scissors Over Comb', 'Long Hair'],
            },
        }),
        prisma.barber.create({
            data: {
                name: 'Elias Thorne',
                role: 'Beard Specialist',
                image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=2670&auto=format&fit=crop',
                specialties: ['Beard Sculpting', 'Hot Towel Shave'],
            },
        }),
    ]);

    // ============================================
    // 5. СОЗДАНИЕ КЛИЕНТОВ
    // ============================================

    console.log('👥 Creating customers...');

    const customers = await Promise.all([
        prisma.customer.create({
            data: {
                name: 'Alex Thompson',
                phone: '(555) 123-4567',
                email: 'alex.t@example.com',
                totalVisits: 12,
                lastVisit: new Date('2023-10-12'),
                joinDate: new Date('2022-06-15'),
                status: 'active',
                preferredBarberId: barbers[0].id,
                styleNotes: 'Low fade, hard part on left. Uses matte pomade.',
            },
        }),
        prisma.customer.create({
            data: {
                name: 'Sarah Miller',
                phone: '(555) 987-6543',
                totalVisits: 8,
                lastVisit: new Date('2023-09-28'),
                joinDate: new Date('2023-01-10'),
                status: 'active',
                preferredBarberId: barbers[1].id,
            },
        }),
        prisma.customer.create({
            data: {
                name: 'Michael Scott',
                phone: '(555) 222-3333',
                totalVisits: 3,
                lastVisit: new Date('2023-08-15'),
                joinDate: new Date('2023-05-20'),
                status: 'churn_risk',
                notes: 'Likes to talk about paper.',
            },
        }),
    ]);

    // ============================================
    // 6. СОЗДАНИЕ ИНВЕНТАРЯ
    // ============================================

    console.log('📦 Creating inventory items...');

    await Promise.all([
        prisma.inventoryItem.create({
            data: {
                name: 'Matte Pomade (Strong)',
                stock: 24,
                threshold: 10,
                unit: 'tins',
            },
        }),
        prisma.inventoryItem.create({
            data: {
                name: 'Beard Oil (Sandalwood)',
                stock: 5,
                threshold: 8,
                unit: 'bottles',
            },
        }),
        prisma.inventoryItem.create({
            data: {
                name: 'Shaving Cream (Pro)',
                stock: 12,
                threshold: 5,
                unit: 'tubes',
            },
        }),
        prisma.inventoryItem.create({
            data: {
                name: 'Aftershave Splash',
                stock: 3,
                threshold: 5,
                unit: 'bottles',
            },
        }),
        prisma.inventoryItem.create({
            data: {
                name: 'Neck Strips',
                stock: 400,
                threshold: 200,
                unit: 'rolls',
            },
        }),
    ]);

    // ============================================
    // 7. СОЗДАНИЕ ПРИМЕРНЫХ ЗАПИСЕЙ
    // ============================================

    console.log('📅 Creating sample bookings...');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    await Promise.all([
        prisma.booking.create({
            data: {
                serviceId: services[0].id,
                barberId: barbers[0].id,
                customerId: customers[0].id,
                date: tomorrow,
                time: '10:00 AM',
                customerName: customers[0].name,
                customerPhone: customers[0].phone,
                status: 'confirmed',
            },
        }),
        prisma.booking.create({
            data: {
                serviceId: services[1].id,
                barberId: barbers[2].id,
                customerId: customers[1].id,
                date: tomorrow,
                time: '02:00 PM',
                customerName: customers[1].name,
                customerPhone: customers[1].phone,
                status: 'pending',
            },
        }),
    ]);

    console.log('');
    console.log('✅ Seeding completed successfully!');
    console.log('');
    console.log('📊 Summary:');
    console.log(`   - Services: ${services.length}`);
    console.log(`   - Barbers: ${barbers.length}`);
    console.log(`   - Customers: ${customers.length}`);
    console.log('   - Admin: username="admin", password="admin123"');
    console.log('');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
