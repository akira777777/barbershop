import { PrismaClient } from '@prisma/client';
import { performance } from 'perf_hooks';

const prisma = new PrismaClient();

async function main() {
    console.log('🚀 Starting Benchmark...');

    // 1. Setup Data
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    const bookingCount = await prisma.booking.count({
        where: { createdAt: { gte: monthAgo } }
    });

    console.log(`Current booking count (last month): ${bookingCount}`);

    if (bookingCount < 10000) {
        console.log('📉 Not enough data. Seeding additional bookings...');

        let service = await prisma.service.findFirst();
        if (!service) {
             service = await prisma.service.create({
                data: {
                    name: 'Benchmark Service',
                    duration: 30,
                    price: 25,
                    description: 'For benchmarking',
                }
             });
        }

        let barber = await prisma.barber.findFirst();
        if (!barber) {
             barber = await prisma.barber.create({
                data: {
                    name: 'Benchmark Barber',
                    role: 'Benchmark',
                    image: 'https://example.com/image.jpg',
                    specialties: 'Benchmark', // Changed to string for sqlite schema compatibility
                }
             });
        }

        const services = await prisma.service.findMany();
        const barbers = await prisma.barber.findMany();

        const target = 10000 - bookingCount;
        const batchSize = 1000;

        for (let i = 0; i < target; i += batchSize) {
            const currentBatchSize = Math.min(batchSize, target - i);
            const data = [];

            for (let j = 0; j < currentBatchSize; j++) {
                const randomService = services[Math.floor(Math.random() * services.length)];
                const randomBarber = barbers[Math.floor(Math.random() * barbers.length)];

                data.push({
                    serviceId: randomService.id,
                    barberId: randomBarber.id,
                    date: new Date(),
                    // Ensure unique time to avoid constraint violations
                    time: `BENCH-${Date.now()}-${i}-${j}`,
                    customerName: 'Benchmark User',
                    customerPhone: '0000000000',
                    status: 'completed',
                    createdAt: new Date(Date.now() - Math.floor(Math.random() * 25 * 24 * 60 * 60 * 1000)),
                });
            }

            await prisma.booking.createMany({
                data,
            });

            process.stdout.write(`\rSeeding: ${Math.min(i + batchSize, target)} / ${target}`);
        }
        console.log('\n✅ Seeding complete.');
    }

    // 2. Benchmark Current Implementation
    console.log('\n⏱️  Benchmarking Current Implementation...');
    const startCurrent = performance.now();

    // --- CODE FROM CONTROLLER ---
    const allBookings = await prisma.booking.findMany({
        where: {
            createdAt: { gte: monthAgo },
        },
        include: {
            service: true,
        },
    });

    const serviceCounts = allBookings.reduce(
        (acc: Record<string, number>, booking: any) => {
            const serviceName = booking.service.name;
            acc[serviceName] = (acc[serviceName] || 0) + 1;
            return acc;
        },
        {} as Record<string, number>
    );

    const topServicesCurrent = Object.entries(serviceCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a: { name: string; count: number }, b: { name: string; count: number }) => b.count - a.count)
        .slice(0, 5);
    // ---------------------------

    const endCurrent = performance.now();
    const timeCurrent = endCurrent - startCurrent;
    console.log(`Current Implementation Time: ${timeCurrent.toFixed(2)} ms`);


    // 3. Benchmark Optimized Implementation
    console.log('\n⏱️  Benchmarking Optimized Implementation...');
    const startOptimized = performance.now();

    // --- OPTIMIZED CODE ---
    const topServiceGroups = await prisma.booking.groupBy({
        by: ['serviceId'],
        where: {
            createdAt: { gte: monthAgo },
        },
        _count: {
            serviceId: true,
        },
        orderBy: {
            _count: {
                serviceId: 'desc',
            },
        },
        take: 5,
    });

    const serviceIds = topServiceGroups.map(g => g.serviceId);

    const fetchedServices = await prisma.service.findMany({
        where: {
            id: { in: serviceIds },
        },
        select: {
            id: true,
            name: true,
        },
    });

    const topServicesOptimized = topServiceGroups.map(group => {
        const service = fetchedServices.find(s => s.id === group.serviceId);
        return {
            name: service?.name || 'Unknown',
            count: group._count.serviceId,
        };
    });
    // -----------------------

    const endOptimized = performance.now();
    const timeOptimized = endOptimized - startOptimized;
    console.log(`Optimized Implementation Time: ${timeOptimized.toFixed(2)} ms`);

    // 4. Verification
    console.log('\n🔍 Verifying Results...');

    const sortFn = (a: any, b: any) => b.count - a.count || a.name.localeCompare(b.name);
    topServicesCurrent.sort(sortFn);
    topServicesOptimized.sort(sortFn);

    const isEqual = JSON.stringify(topServicesCurrent) === JSON.stringify(topServicesOptimized);

    if (isEqual) {
        console.log('✅ Results match!');
        const improvement = timeCurrent / timeOptimized;
        console.log(`🚀 Improvement: ${improvement.toFixed(2)}x faster`);
    } else {
        console.error('❌ Results do not match!');
        console.log('Current Result:', JSON.stringify(topServicesCurrent, null, 2));
        console.log('Optimized Result:', JSON.stringify(topServicesOptimized, null, 2));
    }
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
    });
