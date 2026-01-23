import { Router } from 'express';
import { getAllBarbers, getBarberById, getBarberSchedule } from '../controllers/barberController.js';

const router = Router();

// Получить всех мастеров
router.get('/', getAllBarbers);

// Получить мастера по ID
router.get('/:id', getBarberById);

// Получить расписание мастера на дату
router.get('/:id/schedule', getBarberSchedule);

export default router;
