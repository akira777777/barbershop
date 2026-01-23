import { Request, Response } from 'express';
import { prisma } from '../config/database.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

// ============================================
// GET ALL CUSTOMERS (Admin)
// ============================================

export const getAllCustomers = asyncHandler(async (req: Request, res: Response) => {
    const { status, search } = req.query;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (status) {
        where.status = status;
    }

    if (search) {
        where.OR = [
            { name: { contains: search as string, mode: 'insensitive' } },
            { phone: { contains: search as string } },
            { email: { contains: search as string, mode: 'insensitive' } },
        ];
    }

    const customers = await prisma.customer.findMany({
        where,
        orderBy: { totalVisits: 'desc' },
        include: {
            preferredBarber: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    });

    res.status(200).json({
        success: true,
        count: customers.length,
        data: customers,
    });
});

// ============================================
// GET CUSTOMER BY ID (Admin)
// ============================================

export const getCustomerById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const customerId = Array.isArray(id) ? id[0] : id;

    const customer = await prisma.customer.findUnique({
        where: { id: customerId },
        include: {
            preferredBarber: true,
            bookings: {
                include: {
                    service: true,
                    barber: true,
                },
                orderBy: {
                    date: 'desc',
                },
            },
        },
    });

    if (!customer) {
        throw new AppError(404, 'Клиент не найден');
    }

    res.status(200).json({
        success: true,
        data: customer,
    });
});

// ============================================
// UPDATE CUSTOMER (Admin)
// ============================================

export const updateCustomer = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const customerId = Array.isArray(id) ? id[0] : id;
    const { name, email, preferredBarberId, styleNotes, notes, status } = req.body;

    const customer = await prisma.customer.findUnique({
        where: { id: customerId },
    });

    if (!customer) {
        throw new AppError(404, 'Клиент не найден');
    }

    const updatedCustomer = await prisma.customer.update({
        where: { id: customerId },
        data: {
            ...(name && { name }),
            ...(email !== undefined && { email }),
            ...(preferredBarberId !== undefined && { preferredBarberId }),
            ...(styleNotes !== undefined && { styleNotes }),
            ...(notes !== undefined && { notes }),
            ...(status && { status }),
        },
        include: {
            preferredBarber: true,
        },
    });

    res.status(200).json({
        success: true,
        message: 'Клиент успешно обновлен',
        data: updatedCustomer,
    });
});
