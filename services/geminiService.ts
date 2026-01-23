import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance for Gemini API calls
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Get chat response from Gemini AI via backend API
 * This ensures the API key stays server-side and is never exposed to the client
 */
export const getChatResponse = async (userMessage: string): Promise<string> => {
  try {
    const response = await api.post('/gemini/chat', { message: userMessage });
    
    if (response.data.success && response.data.data?.response) {
      return response.data.data.response;
    }
    
    return "I apologize, I didn't quite catch that.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Handle specific error cases
    if (error.response?.status === 503) {
      return "I'm currently undergoing maintenance. Please try again later.";
    }
    
    if (error.response?.status === 400) {
      return "Please provide a valid message.";
    }
    
    return "My connection to the main server is a bit fuzzy right now. Please ask again in a moment.";
  }
};
