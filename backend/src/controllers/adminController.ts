import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database.js';
import { config } from '../config/environment.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { z } from 'zod';

// ============================================
// VALIDATORS
// ============================================

const loginSchema = z.object({
    username: z.string().min(3),
    password: z.string().min(6),
});

// ============================================
// ADMIN LOGIN
// ============================================

export const adminLogin = asyncHandler(async (req: Request, res: Response) => {
    const { username, password } = loginSchema.parse(req.body);

    // 1. Найти админа по username
    const admin = await prisma.adminUser.findUnique({
        where: { username },
    });

    if (!admin) {
        throw new AppError(401, 'Неверные credentials');
    }

    // 2. Проверить пароль
    const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);

    if (!isPasswordValid) {
        throw new AppError(401, 'Неверные credentials');
    }

    // 3. Генерация JWT токена
    const token = jwt.sign(
        {
            userId: admin.id,
            username: admin.username,
            role: admin.role,
        },
        config.jwtSecret as string,
        {
            expiresIn: config.jwtExpiresIn,
        } as jwt.SignOptions
    );

    res.status(200).json({
        success: true,
        message: 'Успешный вход',
        token,
        user: {
            id: admin.id,
            username: admin.username,
            role: admin.role,
        },
    });
});

// ============================================
// GET ADMIN PROFILE
// ============================================

export const getAdminProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.userId;

    const admin = await prisma.adminUser.findUnique({
        where: { id: userId },
        select: {
            id: true,
            username: true,
            role: true,
            createdAt: true,
        },
    });

    if (!admin) {
        throw new AppError(404, 'Пользователь не найден');
    }

    res.status(200).json({
        success: true,
        data: admin,
    });
});

// ============================================
// GET DASHBOARD ANALYTICS
// ============================================

export const getDashboardAnalytics = asyncHandler(async (_req: Request, res: Response) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    // 1. Общее количество записей
    const totalBookings = await prisma.booking.count();

    // 2. Записи на сегодня
    const todayBookings = await prisma.booking.count({
        where: {
            date: today,
            status: { notIn: ['cancelled'] },
        },
    });

    // 3. Записи на неделю
    const weekBookings = await prisma.booking.count({
        where: {
            date: { gte: today },
            status: { notIn: ['cancelled'] },
        },
    });

    // 4. Общее количество клиентов
    const totalCustomers = await prisma.customer.count();

    // 5. Новые клиенты за месяц
    const newCustomersThisMonth = await prisma.customer.count({
        where: {
            joinDate: { gte: monthAgo },
        },
    });

    // 6. Доход за месяц (по завершенным записям)
    const completedBookingsThisMonth = await prisma.booking.findMany({
        where: {
            status: 'completed',
            createdAt: { gte: monthAgo },
        },
        include: {
            service: true,
        },
    });

    const monthlyRevenue = completedBookingsThisMonth.reduce((sum: number, booking: any) => {
        return sum + Number(booking.service.price);
    }, 0);

    // 7. Low stock items
    const allInventoryItems = await prisma.inventoryItem.findMany();
    const lowStockItems = allInventoryItems.filter(item => item.stock <= item.threshold);

    // 8. График записей по дням (последние 7 дней)
    const bookingsByDay = await Promise.all(
        Array.from({ length: 7 }, async (_, i) => {
            const date = new Date(today);
            date.setDate(date.getDate() - (6 - i));

            const count = await prisma.booking.count({
                where: {
                    date,
                    status: { notIn: ['cancelled'] },
                },
            });

            return {
                date: date.toISOString().split('T')[0],
                bookings: count,
            };
        })
    );

    // 9. Топ услуг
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

    const serviceIds = topServiceGroups.map((g) => g.serviceId);

    const services = await prisma.service.findMany({
        where: {
            id: { in: serviceIds },
        },
        select: {
            id: true,
            name: true,
        },
    });

    const topServices = topServiceGroups.map((group) => {
        const service = services.find((s) => s.id === group.serviceId);
        return {
            name: service?.name || 'Unknown',
            count: group._count.serviceId,
        };
    });

    res.status(200).json({
        success: true,
        data: {
            overview: {
                totalBookings,
                todayBookings,
                weekBookings,
                totalCustomers,
                newCustomersThisMonth,
                monthlyRevenue: monthlyRevenue.toFixed(2),
                lowStockCount: lowStockItems.length,
            },
            charts: {
                bookingsByDay,
                topServices,
            },
            lowStockItems,
        },
    });
});
