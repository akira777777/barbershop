import { Request, Response } from 'express';
import { prisma } from '../config/database.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

// ============================================
// GET ALL BARBERS (Public)
// ============================================

export const getAllBarbers = asyncHandler(async (_req: Request, res: Response) => {
    const barbers = await prisma.barber.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
    });

    res.status(200).json({
        success: true,
        count: barbers.length,
        data: barbers,
    });
});

// ============================================
// GET BARBER BY ID (Public)
// ============================================

export const getBarberById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const barberId = Array.isArray(id) ? id[0] : id;

    const barber = await prisma.barber.findUnique({
        where: { id: barberId },
    });

    if (!barber) {
        throw new AppError(404, 'Мастер не найден');
    }

    res.status(200).json({
        success: true,
        data: barber,
    });
});

// ============================================
// GET BARBER SCHEDULE (Public)
// ============================================

export const getBarberSchedule = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { date } = req.query;
    const barberId = Array.isArray(id) ? id[0] : id;
    const dateStr = Array.isArray(date) ? date[0] : date;

    if (!dateStr || typeof dateStr !== 'string') {
        throw new AppError(400, 'Параметр date обязателен (формат: YYYY-MM-DD)');
    }

    // Проверка существования мастера
    const barber = await prisma.barber.findUnique({
        where: { id: barberId },
    });

    if (!barber) {
        throw new AppError(404, 'Мастер не найден');
    }

    // Получить все записи и заблокированные слоты параллельно
    const [bookings, blockedSlots] = await Promise.all([
        prisma.booking.findMany({
            where: {
                barberId: barberId,
                date: new Date(dateStr),
                status: {
                    in: ['pending', 'confirmed', 'blocked'],
                },
            },
            include: {
                service: true,
                customer: {
                    select: {
                        name: true,
                        phone: true,
                    },
                },
            },
            orderBy: { time: 'asc' },
        }),
        prisma.blockedSlot.findMany({
            where: {
                barberId: barberId,
                date: new Date(dateStr),
            },
        }),
    ]);

    res.status(200).json({
        success: true,
        data: {
            barber,
            date: dateStr,
            bookings,
            blockedSlots,
        },
    });
});
