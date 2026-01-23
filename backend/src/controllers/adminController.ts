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
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 6);

    const groupedBookings = await prisma.booking.groupBy({
        by: ['date'],
        where: {
            date: {
                gte: startDate,
                lte: today,
            },
            status: { notIn: ['cancelled'] },
        },
        _count: {
            _all: true,
        },
    });

    const bookingsMap = new Map<string, number>();
    groupedBookings.forEach((item: { date: Date; _count: { _all: number } }) => {
        const dateStr = item.date.toISOString().split('T')[0];
        const currentCount = bookingsMap.get(dateStr) || 0;
        bookingsMap.set(dateStr, currentCount + item._count._all);
    });

    const bookingsByDay = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today);
        date.setDate(date.getDate() - (6 - i));
        const dateStr = date.toISOString().split('T')[0];

        return {
            date: dateStr,
            bookings: bookingsMap.get(dateStr) || 0,
        };
    });

    // 9. Топ услуг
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

    const topServices = Object.entries(serviceCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a: { name: string; count: number }, b: { name: string; count: number }) => b.count - a.count)
        .slice(0, 5);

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
