import { Request, Response } from 'express';
import { prisma } from '../config/database.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

// ============================================
// GET ALL INVENTORY ITEMS (Admin)
// ============================================

export const getAllInventory = asyncHandler(async (req: Request, res: Response) => {
    const { lowStock } = req.query;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {};

    if (lowStock === 'true') {
        // Фильтр для товаров с низким остатком
        where.stock = {
            lte: prisma.inventoryItem.fields.threshold,
        };
    }

    const inventory = await prisma.inventoryItem.findMany({
        where,
        orderBy: { name: 'asc' },
    });

    res.status(200).json({
        success: true,
        count: inventory.length,
        data: inventory,
    });
});

// ============================================
// GET INVENTORY ITEM BY ID (Admin)
// ============================================

export const getInventoryItemById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const itemId = Array.isArray(id) ? id[0] : id;

    const item = await prisma.inventoryItem.findUnique({
        where: { id: itemId },
    });

    if (!item) {
        throw new AppError(404, 'Товар не найден');
    }

    res.status(200).json({
        success: true,
        data: item,
    });
});

// ============================================
// UPDATE INVENTORY ITEM (Admin)
// ============================================

export const updateInventoryItem = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const itemId = Array.isArray(id) ? id[0] : id;
    const { stock, threshold } = req.body;

    const item = await prisma.inventoryItem.findUnique({
        where: { id: itemId },
    });

    if (!item) {
        throw new AppError(404, 'Товар не найден');
    }

    const updatedItem = await prisma.inventoryItem.update({
        where: { id: itemId },
        data: {
            ...(stock !== undefined && { stock }),
            ...(threshold !== undefined && { threshold }),
        },
    });

    // Если новый остаток ниже порога - создать системный лог
    if (updatedItem.stock <= updatedItem.threshold) {
        await prisma.systemLog.create({
            data: {
                type: 'inventory_alert',
                recipient: 'admin',
                message: `⚠️ Низкий остаток: ${updatedItem.name} (${updatedItem.stock} ${updatedItem.unit})`,
                status: 'sent',
            },
        });
    }

    res.status(200).json({
        success: true,
        message: 'Товар успешно обновлен',
        data: updatedItem,
    });
});
