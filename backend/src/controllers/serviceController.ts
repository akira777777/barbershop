import { Request, Response } from 'express';
import { prisma } from '../config/database.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// ============================================
// GET ALL SERVICES (Public)
// ============================================

export const getAllServices = asyncHandler(async (req: Request, res: Response) => {
    const { category } = req.query;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = { isActive: true };

    if (category) {
        where.category = category;
    }

    const services = await prisma.service.findMany({
        where,
        orderBy: { price: 'asc' },
    });

    res.status(200).json({
        success: true,
        count: services.length,
        data: services,
    });
});

// ============================================
// GET SERVICE BY ID (Public)
// ============================================

export const getServiceById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const serviceId = Array.isArray(id) ? id[0] : id;

    const service = await prisma.service.findUnique({
        where: { id: serviceId },
    });

    if (!service) {
        res.status(404).json({
            success: false,
            message: 'Услуга не найдена',
        });
        return;
    }

    res.status(200).json({
        success: true,
        data: service,
    });
});
