import { Request, Response } from 'express';
import { GoogleGenAI, Chat } from '@google/genai';
import { prisma } from '../config/database.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

// Initialize Gemini client (server-side only)
let ai: GoogleGenAI | null = null;
let chatSession: Chat | null = null;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

if (GEMINI_API_KEY) {
    try {
        ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    } catch (error) {
        console.error('Failed to initialize Gemini AI:', error);
    }
}

// System instruction for the bot
const SYSTEM_INSTRUCTION = `
You are "BladeBot", the intelligent assistant for "Blade & Fade", a premium barbershop.
Your goal is to be helpful, professional, and slightly witty in a gentlemanly way.

Here is the shop's menu:
- The Classic Cut ($35, 45 mins): Precision haircut with hot towel finish and styling.
- Beard Sculpting ($25, 30 mins): Expert trimming, shaping, and conditioning for your beard.
- The Royal Treatment ($65, 75 mins): Haircut, beard trim, facial massage, and hot towel shave.
- Kids Cut ($25, 30 mins): Gentle and stylish cut for gentlemen under 12.
- Buzz Cut ($20, 20 mins): Single guard all over, tapered edges, hot towel.

Opening Hours: Mon-Sat 10:00 AM - 7:00 PM. Closed Sundays.
Location: 123 Heritage Lane, Downtown.

If a user wants to book, guide them to use the "Book Now" button in the app, but you can check availability conceptually (pretend to check).
Keep responses concise, suitable for a chat interface. Use emojis sparingly but effectively.
`;

// ============================================
// POST /api/gemini/chat
// ============================================

export const chatWithGemini = asyncHandler(async (req: Request, res: Response) => {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
        throw new AppError(400, 'Message is required and must be a string');
    }

    if (!GEMINI_API_KEY || !ai) {
        throw new AppError(503, 'Gemini API is not configured. Please set GEMINI_API_KEY environment variable.');
    }

    try {
        // Create or reuse chat session
        if (!chatSession) {
            chatSession = ai.chats.create({
                model: 'gemini-3-flash-preview',
                config: {
                    systemInstruction: SYSTEM_INSTRUCTION,
                },
            });
        }

        // Send message and get response
        const result = await chatSession.sendMessage({ message });
        const responseText = result.text || "I apologize, I didn't quite catch that.";

        res.status(200).json({
            success: true,
            data: {
                response: responseText,
            },
        });
    } catch (error: any) {
        console.error('Gemini API Error:', error);
        throw new AppError(500, 'Failed to get response from Gemini API. Please try again later.');
    }
});

// ============================================
// POST /api/gemini/reset
// ============================================

export const resetChatSession = asyncHandler(async (_req: Request, res: Response) => {
    chatSession = null;
    res.status(200).json({
        success: true,
        message: 'Chat session reset',
    });
});
