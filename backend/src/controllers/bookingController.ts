import { Request, Response } from 'express';
import { prisma } from '../config/database.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { createBookingSchema, updateBookingSchema } from '../validators/booking.validator.js';
import { v4 as uuidv4 } from 'uuid';

// ============================================
// CREATE BOOKING (Public)
// ============================================

export const createBooking = asyncHandler(async (req: Request, res: Response) => {
    // 1. Валидация входящих данных
    const validatedData = createBookingSchema.parse(req.body);

    const { serviceId, barberId, date, time, customerName, customerPhone, specialRequests } = validatedData;

    // 2. Параллельные проверки в базе данных
    const [service, barber, existingBooking, blockedSlot, existingCustomer] = await Promise.all([
        // Проверка существования услуги
        prisma.service.findUnique({
            where: { id: serviceId },
        }),
        // Проверка существования мастера
        prisma.barber.findUnique({
            where: { id: barberId },
        }),
        // Проверка коллизий (запись на это время уже существует?)
        prisma.booking.findFirst({
            where: {
                barberId,
                date: new Date(date),
                time,
                status: {
                    in: ['pending', 'confirmed', 'blocked'],
                },
            },
        }),
        // Проверка заблокированных слотов
        prisma.blockedSlot.findUnique({
            where: {
                barberId_date_time: {
                    barberId,
                    date: new Date(date),
                    time,
                },
            },
        }),
        // Попытка найти существующего клиента по телефону
        prisma.customer.findUnique({
            where: { phone: customerPhone },
        }),
    ]);

    let customer = existingCustomer;

    // 3. Валидация результатов
    if (!service || !service.isActive) {
        throw new AppError(404, 'Услуга не найдена или недоступна');
    }

    if (!barber || !barber.isActive) {
        throw new AppError(404, 'Мастер не найден или недоступен');
    }

    if (existingBooking) {
        throw new AppError(409, 'Этот временной слот уже занят. Пожалуйста, выберите другое время');
    }

    if (blockedSlot) {
        throw new AppError(409, 'Этот временной слот недоступен');
    }

    // 4. Обновление или создание клиента
    if (customer) {
        customer = await prisma.customer.update({
            where: { id: customer.id },
            data: {
                totalVisits: { increment: 1 },
                lastVisit: new Date(),
                status: customer.status === 'new' ? 'active' : customer.status,
            },
        });
    } else {
        customer = await prisma.customer.create({
            data: {
                id: uuidv4(),
                name: customerName,
                phone: customerPhone,
                totalVisits: 1,
                joinDate: new Date(),
                status: 'new',
            },
        });
    }

    // 9. Создать запись
    const booking = await prisma.booking.create({
        data: {
            id: uuidv4(),
            serviceId,
            barberId,
            customerId: customer.id,
            date: new Date(date),
            time,
            customerName,
            customerPhone,
            specialRequests,
            status: 'pending',
        },
        include: {
            service: true,
            barber: true,
            customer: true,
        },
    });

    // 10. [TODO] Отправить уведомление клиенту (Telegram/Email)
    // await notificationService.sendBookingConfirmation(booking);

    // 11. Создать системный лог
    prisma.systemLog.create({
        data: {
            id: uuidv4(),
            type: 'confirmation',
            recipient: customerPhone,
            message: `Запись создана: ${service.name} у ${barber.name} на ${date} в ${time}`,
            status: 'sent',
            bookingId: booking.id,
        },
    }).catch((err) => {
        console.error('Ошибка создания системного лога:', err);
    });

    res.status(201).json({
        success: true,
        message: 'Запись успешно создана!',
        data: booking,
    });
});

// ============================================
// GET BOOKING BY ID (Public)
// ============================================

export const getBookingById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const bookingId = Array.isArray(id) ? id[0] : id;

    const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
            service: true,
            barber: true,
            customer: true,
        },
    });

    if (!booking) {
        throw new AppError(404, 'Запись не найдена');
    }

    res.status(200).json({
        success: true,
        data: booking,
    });
});

// ============================================
// GET ALL BOOKINGS (Admin)
// ============================================

export const getAllBookings = asyncHandler(async (req: Request, res: Response) => {
    const { date, barberId, status } = req.query;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (date) {
        const dateStr = Array.isArray(date) ? date[0] : date;
        where.date = new Date(dateStr as string);
    }

    if (barberId) {
        const barberIdStr = Array.isArray(barberId) ? barberId[0] : barberId;
        where.barberId = barberIdStr as string;
    }

    if (status) {
        const statusStr = Array.isArray(status) ? status[0] : status;
        where.status = statusStr as string;
    }

    const bookings = await prisma.booking.findMany({
        where,
        include: {
            service: true,
            barber: true,
            customer: true,
        },
        orderBy: [{ date: 'asc' }, { time: 'asc' }],
    });

    res.status(200).json({
        success: true,
        count: bookings.length,
        data: bookings,
    });
});

// ============================================
// UPDATE BOOKING (Admin)
// ============================================

export const updateBooking = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const bookingId = Array.isArray(id) ? id[0] : id;
    const validatedData = updateBookingSchema.parse(req.body);

    // Проверка существования записи
    const existingBooking = await prisma.booking.findUnique({
        where: { id: bookingId },
    });

    if (!existingBooking) {
        throw new AppError(404, 'Запись не найдена');
    }

    // Если меняется дата/время - проверить коллизии
    if (validatedData.date || validatedData.time) {
        const newDate = validatedData.date ? new Date(validatedData.date) : existingBooking.date;
        const newTime = validatedData.time || existingBooking.time;

        const conflict = await prisma.booking.findFirst({
            where: {
                id: { not: bookingId }, // Исключаем текущую запись
                barberId: existingBooking.barberId,
                date: newDate,
                time: newTime,
                status: {
                    in: ['pending', 'confirmed', 'blocked'],
                },
            },
        });

        if (conflict) {
            throw new AppError(409, 'Новое время уже занято');
        }
    }

    // Обновить запись
    const updatedBooking = await prisma.booking.update({
        where: { id: bookingId },
        data: {
            ...(validatedData.date && { date: new Date(validatedData.date) }),
            ...(validatedData.time && { time: validatedData.time }),
            ...(validatedData.status && { status: validatedData.status }),
            ...(validatedData.specialRequests !== undefined && { specialRequests: validatedData.specialRequests }),
        },
        include: {
            service: true,
            barber: true,
            customer: true,
        },
    });

    res.status(200).json({
        success: true,
        message: 'Запись успешно обновлена',
        data: updatedBooking,
    });
});

// ============================================
// DELETE BOOKING (Admin)
// ============================================

export const deleteBooking = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const bookingId = Array.isArray(id) ? id[0] : id;

    // Проверка существования
    const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
    });

    if (!booking) {
        throw new AppError(404, 'Запись не найдена');
    }

    // Удаление
    await prisma.booking.delete({
        where: { id: bookingId },
    });

    res.status(200).json({
        success: true,
        message: 'Запись успешно удалена',
    });
});

// ============================================
// BLOCK TIME SLOT (Admin)
// ============================================

export const blockTimeSlot = asyncHandler(async (req: Request, res: Response) => {
    const { barberId, date, time, reason } = req.body;

    // Проверка существующей записи
    const existingBooking = await prisma.booking.findFirst({
        where: {
            barberId,
            date: new Date(date),
            time,
            status: {
                in: ['pending', 'confirmed'],
            },
        },
    });

    if (existingBooking) {
        throw new AppError(409, 'На это время уже есть запись. Удалите её сначала');
    }

    // Создать блокировку
    const blockedSlot = await prisma.blockedSlot.create({
        data: {
            id: uuidv4(),
            barberId,
            date: new Date(date),
            time,
            reason: reason || 'Заблокировано администратором',
            createdBy: req.user?.userId,
        },
    });

    res.status(201).json({
        success: true,
        message: 'Слот успешно заблокирован',
        data: blockedSlot,
    });
});
