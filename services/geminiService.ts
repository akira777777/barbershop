import { GoogleGenAI, Chat } from "@google/genai";
import { SERVICES, BARBERS } from '../constants';

// Use Vite environment variable (works in browser)
// For Vercel deployment, set VITE_GEMINI_API_KEY in environment variables
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.GEMINI_API_KEY || (typeof process !== 'undefined' && process.env?.API_KEY) || '';

// Initialize Gemini client only if API key is available
let ai: GoogleGenAI | null = null;
if (apiKey) {
  try {
    ai = new GoogleGenAI({ apiKey });
  } catch (error) {
    console.error('Failed to initialize Gemini AI:', error);
  }
}

// Construct a system instruction that gives the bot context about the shop
const SYSTEM_INSTRUCTION = `
You are "BladeBot", the intelligent assistant for "Blade & Fade", a premium barbershop.
Your goal is to be helpful, professional, and slightly witty in a gentlemanly way.

Here is the shop's menu:
${SERVICES.map(s => `- ${s.name} ($${s.price}, ${s.duration} mins): ${s.description}`).join('\n')}

Here is the team:
${BARBERS.map(b => `- ${b.name} (${b.role}): Specialist in ${b.specialties.join(', ')}`).join('\n')}

Opening Hours: Mon-Sat 10:00 AM - 7:00 PM. Closed Sundays.
Location: 123 Heritage Lane, Downtown.

If a user wants to book, guide them to use the "Book Now" button in the app, but you can check availability conceptually (pretend to check).
Keep responses concise, suitable for a chat interface. Use emojis sparingly but effectively.
`;

let chatSession: Chat | null = null;

export const getChatResponse = async (userMessage: string): Promise<string> => {
  if (!apiKey || !ai) {
    console.warn('Gemini API key not configured. Set VITE_GEMINI_API_KEY environment variable.');
    return "I'm currently undergoing maintenance (API Key missing). Please try again later. To enable the chat bot, please configure the Gemini API key.";
  }

  try {
    if (!chatSession) {
      chatSession = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });
    }

    const result = await chatSession.sendMessage({ message: userMessage });
    return result.text || "I apologize, I didn't quite catch that.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "My connection to the main server is a bit fuzzy right now. Please ask again in a moment.";
  }
};
