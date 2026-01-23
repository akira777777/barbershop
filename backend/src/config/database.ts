import { PrismaClient } from '@prisma/client';

// ============================================
// СОЗДАНИЕ PRISMA CLIENT
// ============================================

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

export const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}

// ============================================
// ПРОВЕРКА ПОДКЛЮЧЕНИЯ К БД
// ============================================

export async function connectDatabase() {
    try {
        await prisma.$connect();
        console.log('✅ Database connected successfully');
    } catch (error) {
        console.error('❌ Database connection failed:', error);
        process.exit(1);
    }
}

export async function disconnectDatabase() {
    await prisma.$disconnect();
    console.log('🔌 Database disconnected');
}

// Graceful shutdown
process.on('beforeExit', async () => {
    await disconnectDatabase();
});
