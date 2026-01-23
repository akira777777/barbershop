import { Request, Response } from 'express';
import { prisma } from '../config/database.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

// ============================================
// GET ALL BARBERS (Public)
// ============================================

export const getAllBarbers = asyncHandler(async (req: Request, res: Response) => {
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

    const barber = await prisma.barber.findUnique({
        where: { id },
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

    if (!date) {
        throw new AppError(400, 'Параметр date обязателен (формат: YYYY-MM-DD)');
    }

    // Проверка существования мастера
    const barber = await prisma.barber.findUnique({
        where: { id },
    });

    if (!barber) {
        throw new AppError(404, 'Мастер не найден');
    }

    // Получить все записи на эту дату
    const bookings = await prisma.booking.findMany({
        where: {
            barberId: id,
            date: new Date(date as string),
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
    });

    // Получить заблокированные слоты
    const blockedSlots = await prisma.blockedSlot.findMany({
        where: {
            barberId: id,
            date: new Date(date as string),
        },
    });

    res.status(200).json({
        success: true,
        data: {
            barber,
            date: date as string,
            bookings,
            blockedSlots,
        },
    });
});
