import { z } from 'zod';

// ============================================
// BOOKING VALIDATORS
// ============================================

// Валидация создания новой записи
export const createBookingSchema = z.object({
    serviceId: z.string().uuid('Неверный формат ID услуги'),
    barberId: z.string().uuid('Неверный формат ID мастера'),
    date: z.string().refine(
        (val) => {
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            if (!dateRegex.test(val)) return false;

            const parsedDate = new Date(val);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            // Проверка: дата не в прошлом
            return parsedDate >= today;
        },
        { message: 'Дата должна быть сегодня или в будущем (формат: YYYY-MM-DD)' }
    ),
    time: z.string().refine(
        (val) => {
            // Проверка формата времени: "10:00 AM", "02:30 PM"
            const timeRegex = /^(0?[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/;
            return timeRegex.test(val);
        },
        { message: 'Неверный формат времени. Используйте формат: "10:00 AM" или "02:30 PM"' }
    ),
    customerName: z.string().min(2, 'Имя должно содержать минимум 2 символа').max(100),
    customerPhone: z.string().refine(
        (val) => {
            // Принимаем различные форматы телефонов
            const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
            return phoneRegex.test(val);
        },
        { message: 'Неверный формат номера телефона' }
    ),
    specialRequests: z.string().max(500, 'Пожелания не должны превышать 500 символов').optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

// ============================================
// UPDATE BOOKING VALIDATOR
// ============================================

export const updateBookingSchema = z.object({
    date: z.string().refine(
        (val) => {
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            return dateRegex.test(val);
        },
        { message: 'Неверный формат даты (YYYY-MM-DD)' }
    ).optional(),
    time: z.string().refine(
        (val) => {
            const timeRegex = /^(0?[1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/;
            return timeRegex.test(val);
        },
        { message: 'Неверный формат времени' }
    ).optional(),
    status: z.enum(['pending', 'confirmed', 'completed', 'cancelled', 'blocked']).optional(),
    specialRequests: z.string().max(500).optional(),
});

export type UpdateBookingInput = z.infer<typeof updateBookingSchema>;

// ============================================
// GET SCHEDULE VALIDATOR
// ============================================

export const getScheduleSchema = z.object({
    date: z.string().refine(
        (val) => /^\d{4}-\d{2}-\d{2}$/.test(val),
        { message: 'Неверный формат даты (YYYY-MM-DD)' }
    ),
});

// ============================================
// BLOCK SLOT VALIDATOR
// ============================================

export const blockSlotSchema = z.object({
    barberId: z.string().uuid(),
    date: z.string().refine(
        (val) => /^\d{4}-\d{2}-\d{2}$/.test(val),
        'Неверный формат даты'
    ),
    time: z.string(),
    reason: z.string().max(200).optional(),
});

export type BlockSlotInput = z.infer<typeof blockSlotSchema>;
