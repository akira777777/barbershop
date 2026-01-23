import { Router } from 'express';
import { adminLogin, getAdminProfile, getDashboardAnalytics } from '../controllers/adminController.js';
import { getAllCustomers, getCustomerById, updateCustomer } from '../controllers/customerController.js';
import { getAllInventory, getInventoryItemById, updateInventoryItem } from '../controllers/inventoryController.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

// ============================================
// AUTH ROUTES
// ============================================

// Логин админа
router.post('/login', adminLogin);

// Получить профиль (Protected)
router.get('/profile', requireAuth, getAdminProfile);

// ============================================
// ANALYTICS
// ============================================

// Получить аналитику для dashboard
router.get('/analytics', requireAuth, getDashboardAnalytics);

// ============================================
// CUSTOMER MANAGEMENT
// ============================================

// Получить всех клиентов
router.get('/customers', requireAuth, getAllCustomers);

// Получить клиента по ID с историей
router.get('/customers/:id', requireAuth, getCustomerById);

// Обновить клиента
router.patch('/customers/:id', requireAuth, updateCustomer);

// ============================================
// INVENTORY MANAGEMENT
// ============================================

// Получить весь инвентарь
router.get('/inventory', requireAuth, getAllInventory);

// Получить товар по ID
router.get('/inventory/:id', requireAuth, getInventoryItemById);

// Обновить остаток товара
router.patch('/inventory/:id', requireAuth, updateInventoryItem);

export default router;
