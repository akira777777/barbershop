import { Router } from 'express';
import {
    createBooking,
    getBookingById,
    getAllBookings,
    updateBooking,
    deleteBooking,
    blockTimeSlot,
} from '../controllers/bookingController.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// ============================================
// PUBLIC ROUTES
// ============================================

// Создать запись (клиент)
router.post('/', createBooking);

// Получить детали записи
router.get('/:id', getBookingById);

// ============================================
// ADMIN ROUTES (Protected)
// ============================================

// Получить все записи (с фильтрами)
router.get('/', requireAuth, getAllBookings);

// Обновить запись (изменить время/статус)
router.patch('/:id', requireAuth, updateBooking);

// Удалить запись
router.delete('/:id', requireAuth, deleteBooking);

// Заблокировать временной слот
router.post('/block-slot', requireAuth, blockTimeSlot);

export default router;
