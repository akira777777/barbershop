import { Router } from 'express';
import { chatWithGemini, resetChatSession } from '../controllers/geminiController.js';

const router = Router();

// ============================================
// PUBLIC ROUTES
// ============================================

// Chat with Gemini AI
router.post('/chat', chatWithGemini);

// Reset chat session
router.post('/reset', resetChatSession);

export default router;
