import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/environment.js';
import { AppError } from './errorHandler.js';

// ============================================
// ТИПЫ
// ============================================

export interface JwtPayload {
    userId: string;
    username: string;
    role: string;
}

// Расширяем Request для добавления user
declare global {
    namespace Express {
        interface Request {
            user?: JwtPayload;
        }
    }
}

// ============================================
// AUTH MIDDLEWARE
// ============================================

export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
    try {
        // 1. Получить токен из заголовка
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError(401, 'Необходима авторизация. Укажите токен в заголовке Authorization');
        }

        const token = authHeader.substring(7); // Убираем "Bearer "

        // 2. Верифицировать токен
        const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;

        // 3. Прикрепить данные пользователя к запросу
        req.user = decoded;

        next();
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            next(new AppError(401, 'Неверный токен авторизации'));
        } else if (error instanceof jwt.TokenExpiredError) {
            next(new AppError(401, 'Токен авторизации истек. Войдите заново'));
        } else {
            next(error);
        }
    }
};

// ============================================
// ROLE-BASED ACCESS CONTROL
// ============================================

export const requireRole = (...roles: string[]) => {
    return (req: Request, _res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError(401, 'Необходима авторизация'));
        }

        if (!roles.includes(req.user.role)) {
            return next(new AppError(403, 'Недостаточно прав для выполнения этого действия'));
        }

        next();
    };
};
