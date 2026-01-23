import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config/environment.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

const app: Application = express();

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Helmet - устанавливает различные HTTP заголовки для безопасности
app.use(helmet());

// Gzip compression
app.use(compression());

// CORS - разрешает запросы только с фронтенда
app.use(
    cors({
        origin: config.frontendUrl,
        credentials: true,
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);

// Rate limiting - защита от DDoS и brute-force
const limiter = rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMaxRequests,
    message: {
        success: false,
        message: 'Слишком много запросов с вашего IP, попробуйте позже',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Применяем rate limit только к public endpoints
app.use('/api/', limiter);

// ============================================
// PARSING MIDDLEWARE
// ============================================

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================
// LOGGING MIDDLEWARE
// ============================================

if (config.nodeEnv === 'development') {
    app.use(morgan('dev'));
} else {
    app.use(morgan('combined'));
}

// ============================================
// HEALTH CHECK
// ============================================

app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: '🟢 Server is healthy',
        timestamp: new Date().toISOString(),
        environment: config.nodeEnv,
    });
});

// ============================================
// API ROUTES
// ============================================

app.use('/api', routes);

// ============================================
// 404 HANDLER
// ============================================

app.use('*', (req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
    });
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

app.use(errorHandler);

export default app;
