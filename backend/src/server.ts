import app from './app.js';
import { config } from './config/environment.js';
import { connectDatabase } from './config/database.js';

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
