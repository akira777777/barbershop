import { Router } from 'express';
import { getAllServices, getServiceById } from '../controllers/serviceController.js';

const router = Router();

// Получить все услуги
router.get('/', getAllServices);

// Получить услугу по ID
router.get('/:id', getServiceById);

export default router;
