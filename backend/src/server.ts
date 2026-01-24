import app from './app.js';
import { config } from './config/environment.js';
import { connectDatabase } from './config/database.js';

// #region agent log
fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'backend/src/server.ts:5',message:'Server initialization started',data:{isNetlify:process.env.NETLIFY === 'true',isLambda:!!process.env.AWS_LAMBDA_FUNCTION_NAME,nodeEnv:process.env.NODE_ENV},timestamp:Date.now(),sessionId:'debug-session',runId:'server-start',hypothesisId:'A'})}).catch(()=>{});
// #endregion

// Skip server startup in serverless environments (Netlify Functions)
if (process.env.NETLIFY === 'true' || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    // In serverless, database connection will be established on first request
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'backend/src/server.ts:11',message:'Serverless environment detected, skipping server startup',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'server-start',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
} else {
    // Local development server
    const PORT = config.port;

    // Initialize database connection before starting server
    connectDatabase()
        .then(() => {
            const server = app.listen(PORT, () => {
                console.log('');
                console.log('╔══════════════════════════════════════════════╗');
                console.log('║   🪒 Blade & Fade - Backend Server         ║');
                console.log('╚══════════════════════════════════════════════╝');
                console.log('');
                console.log(`🚀 Server running on: http://localhost:${PORT}`);
                console.log(`📊 Environment: ${config.nodeEnv}`);
                console.log(`🗄️  Database: Connected to PostgreSQL`);
                console.log('');
                console.log('📡 Available endpoints:');
                console.log(`   - GET  http://localhost:${PORT}/api/health`);
                console.log(`   - GET  http://localhost:${PORT}/api/services`);
                console.log(`   - GET  http://localhost:${PORT}/api/barbers`);
                console.log(`   - POST http://localhost:${PORT}/api/bookings`);
                console.log(`   - POST http://localhost:${PORT}/api/admin/login`);
                console.log('');
                console.log('Press CTRL+C to stop');
                console.log('');
            });

            // Graceful shutdown
            process.on('SIGTERM', () => {
                console.log('🛑 SIGTERM signal received: closing HTTP server');
                server.close(() => {
                    console.log('✅ HTTP server closed');
                });
            });

            process.on('SIGINT', () => {
                console.log('\n🛑 SIGINT signal received: closing HTTP server');
                server.close(() => {
                    console.log('✅ HTTP server closed');
                    process.exit(0);
                });
            });
        })
        .catch((error) => {
            console.error('❌ Failed to start server:', error);
            process.exit(1);
        });
}

export default app;
