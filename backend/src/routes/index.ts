import { Router } from 'express';
import bookingRoutes from './booking.routes.js';
import serviceRoutes from './service.routes.js';
import barberRoutes from './barber.routes.js';
import adminRoutes from './admin.routes.js';
import geminiRoutes from './gemini.routes.js';

const router = Router();

// ============================================
// MOUNT ROUTES
// ============================================

router.use('/bookings', bookingRoutes);
router.use('/services', serviceRoutes);
router.use('/barbers', barberRoutes);
router.use('/admin', adminRoutes);
router.use('/gemini', geminiRoutes);

export default router;
