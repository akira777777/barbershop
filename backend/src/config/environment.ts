import dotenv from 'dotenv';
import { z } from 'zod';

// Загружаем переменные окружения
dotenv.config();

// ============================================
// ВАЛИДАЦИЯ ПЕРЕМЕННЫХ ОКРУЖЕНИЯ
// ============================================

const envSchema = z.object({
    // Server
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.string().transform(Number).pipe(z.number().int().positive()).default('3000'),

    // Database
    DATABASE_URL: z.string().url(),

    // Security
    JWT_SECRET: z.string().min(20, 'JWT_SECRET must be at least 20 characters'),
    JWT_EXPIRES_IN: z.string().default('7d'),

    // Admin
    DEFAULT_ADMIN_USERNAME: z.string().default('admin'),
    DEFAULT_ADMIN_PASSWORD: z.string().min(6).default('admin123'),

    // Telegram (optional)
    TELEGRAM_BOT_TOKEN: z.string().optional(),
    TELEGRAM_CHAT_ID: z.string().optional(),

    // Email (optional)
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.string().transform(Number).pipe(z.number().int().positive()).optional(),
    SMTP_SECURE: z
        .string()
        .transform((val) => val === 'true')
        .pipe(z.boolean())
        .optional(),
    SMTP_USER: z.string().email().optional(),
    SMTP_PASS: z.string().optional(),

    // Gemini AI (optional)
    GEMINI_API_KEY: z.string().optional(),

    // Frontend
    FRONTEND_URL: z.string().url().default('http://localhost:5173'),
    
    // Netlify (optional, set automatically in Netlify environment)
    NETLIFY_URL: z.string().url().optional(),
    DEPLOY_PRIME_URL: z.string().url().optional(),

    // Rate Limiting
    RATE_LIMIT_WINDOW_MS: z.string().transform(Number).pipe(z.number().int().positive()).default('900000'),
    RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).pipe(z.number().int().positive()).default('100'),
});

// Валидируем переменные окружения
const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
    console.error('❌ Invalid environment variables:');
    console.error(parsedEnv.error.format());
    process.exit(1);
}

// ============================================
// ЭКСПОРТ ТИПИЗИРОВАННОЙ КОНФИГУРАЦИИ
// ============================================

export const config = {
    // Server
    nodeEnv: parsedEnv.data.NODE_ENV,
    port: parsedEnv.data.PORT,

    // Database
    databaseUrl: parsedEnv.data.DATABASE_URL,

    // Security
    jwtSecret: parsedEnv.data.JWT_SECRET,
    jwtExpiresIn: parsedEnv.data.JWT_EXPIRES_IN,

    // Admin
    defaultAdminUsername: parsedEnv.data.DEFAULT_ADMIN_USERNAME,
    defaultAdminPassword: parsedEnv.data.DEFAULT_ADMIN_PASSWORD,

    // Telegram
    telegramBotToken: parsedEnv.data.TELEGRAM_BOT_TOKEN,
    telegramChatId: parsedEnv.data.TELEGRAM_CHAT_ID,

    // Email
    smtp: {
        host: parsedEnv.data.SMTP_HOST,
        port: parsedEnv.data.SMTP_PORT,
        secure: parsedEnv.data.SMTP_SECURE,
        user: parsedEnv.data.SMTP_USER,
        pass: parsedEnv.data.SMTP_PASS,
    },

    // Gemini AI
    geminiApiKey: parsedEnv.data.GEMINI_API_KEY,

    // Frontend
    frontendUrl: parsedEnv.data.FRONTEND_URL,

    // Rate Limiting
    rateLimitWindowMs: parsedEnv.data.RATE_LIMIT_WINDOW_MS,
    rateLimitMaxRequests: parsedEnv.data.RATE_LIMIT_MAX_REQUESTS,
} as const;

export type Config = typeof config;
