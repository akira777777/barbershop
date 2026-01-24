import { Request, Response, NextFunction } from 'express';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { ZodError } from 'zod';

// ============================================
// CUSTOM ERROR CLASS
// ============================================

export class AppError extends Error {
    constructor(
        public statusCode: number,
        public message: string,
        public isOperational = true
    ) {
        super(message);
        Object.setPrototypeOf(this, AppError.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
    console.error('🔴 ERROR:', err);

    // 1. Prisma Errors
    if (err instanceof PrismaClientKnownRequestError) {
        handlePrismaError(err, res);
        return;
    }

    // 2. Zod Validation Errors
    if (err instanceof ZodError) {
        res.status(400).json({
            success: false,
            message: 'Ошибка валидации данных',
            errors: err.errors.map((e) => ({
                field: e.path.join('.'),
                message: e.message,
            })),
        });
        return;
    }

    // 3. Custom App Errors
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
        return;
    }

    // 4. JWT Errors
    if (err.name === 'JsonWebTokenError') {
        res.status(401).json({
            success: false,
            message: 'Неверный токен авторизации',
        });
        return;
    }

    if (err.name === 'TokenExpiredError') {
        res.status(401).json({
            success: false,
            message: 'Токен авторизации истек',
        });
        return;
    }

    // 5. Fallback - Internal Server Error
    res.status(500).json({
        success: false,
        message: process.env.NODE_ENV === 'development' ? err.message : 'Внутренняя ошибка сервера',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
}

// ============================================
// PRISMA ERROR HANDLER
// ============================================

function handlePrismaError(err: PrismaClientKnownRequestError, res: Response) {
    switch (err.code) {
        // Unique constraint violation
        case 'P2002':
            const target = (err.meta?.target as string[]) || [];
            return res.status(409).json({
                success: false,
                message: `Запись с таким ${target.join(', ')} уже существует`,
            });

        // Record not found
        case 'P2025':
            return res.status(404).json({
                success: false,
                message: 'Запись не найдена',
            });

        // Foreign key constraint failed
        case 'P2003':
            return res.status(400).json({
                success: false,
                message: 'Невозможно выполнить операцию: связанные данные не найдены',
            });

        // Required field missing
        case 'P2011':
            return res.status(400).json({
                success: false,
                message: 'Отсутствуют обязательные поля',
            });

        default:
            return res.status(500).json({
                success: false,
                message: 'Ошибка базы данных',
                ...(process.env.NODE_ENV === 'development' && { code: err.code, meta: err.meta }),
            });
    }
}

// ============================================
// ASYNC HANDLER WRAPPER
// ============================================

// Обертка для async функций, чтобы избежать try-catch в каждом контроллере
export const asyncHandler = (fn: Function) => {
    return (req: Request, res: Response, next: NextFunction) => {
        return Promise.resolve(fn(req, res, next)).catch(next);
    };
};
