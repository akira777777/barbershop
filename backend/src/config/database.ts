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
    // #region agent log
    const dbUrl = process.env.DATABASE_URL ? (process.env.DATABASE_URL.substring(0, 20) + '...') : 'NOT_SET';
    fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'backend/src/config/database.ts:26',message:'Database connection attempt started',data:{dbUrlPrefix:dbUrl,nodeEnv:process.env.NODE_ENV},timestamp:Date.now(),sessionId:'debug-session',runId:'db-connection',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    
    try {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'backend/src/config/database.ts:30',message:'Calling prisma.$connect()',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'db-connection',hypothesisId:'B'})}).catch(()=>{});
        // #endregion
        
        await prisma.$connect();
        
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'backend/src/config/database.ts:35',message:'Database connection successful',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'db-connection',hypothesisId:'C'})}).catch(()=>{});
        // #endregion
        
        console.log('✅ Database connected successfully');
    } catch (error: any) {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'backend/src/config/database.ts:40',message:'Database connection failed',data:{errorMessage:error?.message,errorCode:error?.code,errorName:error?.name},timestamp:Date.now(),sessionId:'debug-session',runId:'db-connection',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        
        console.error('❌ Database connection failed:', error);
        
        // Don't exit in serverless environment (Netlify Functions)
        if (process.env.NETLIFY !== 'true' && process.env.AWS_LAMBDA_FUNCTION_NAME === undefined) {
            process.exit(1);
        }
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
