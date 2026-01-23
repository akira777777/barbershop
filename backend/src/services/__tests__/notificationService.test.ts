import { jest } from '@jest/globals';

// Define mocks
const sendMailMock = jest.fn() as any;
const mockTransporter = { sendMail: sendMailMock };
const mockCreateTransport = jest.fn().mockReturnValue(mockTransporter);

const mockSendMessage = jest.fn() as any;
const mockTelegramBotInstance = { sendMessage: mockSendMessage };
const mockTelegramBotConstructor = jest.fn().mockReturnValue(mockTelegramBotInstance);

// Mock modules
jest.unstable_mockModule('nodemailer', () => ({
    default: {
        createTransport: mockCreateTransport,
    },
    createTransport: mockCreateTransport,
}));

jest.unstable_mockModule('node-telegram-bot-api', () => {
    return {
        default: mockTelegramBotConstructor,
    };
});

jest.unstable_mockModule('../../config/environment.js', () => ({
    config: {
        telegramBotToken: 'test-token',
        telegramChatId: '12345',
        smtp: {
            host: 'smtp.test.com',
            user: 'test@test.com',
            pass: 'password',
        },
    },
}));

// Helper to load service
async function getService() {
    const module = await import('../notificationService.js');
    return module.notificationService;
}

describe('NotificationService', () => {
    let notificationService: any;

    beforeAll(async () => {
        notificationService = await getService();
    });

    beforeEach(() => {
        jest.clearAllMocks();
        // Reset specific mock implementations if needed,
        // but here we just want to track calls on the persistent objects
        sendMailMock.mockResolvedValue({});
        mockSendMessage.mockResolvedValue({});
    });

    it('should send email if customer has email', async () => {
         const booking = {
            id: '1',
            customerName: 'John Doe',
            customerPhone: '1234567890',
            date: new Date(),
            time: '10:00',
            specialRequests: 'None',
            service: { name: 'Haircut' },
            barber: { name: 'Barber' },
            customer: { email: 'john@example.com', name: 'John Doe' },
         } as any;

         await notificationService.sendBookingConfirmation(booking);

         expect(sendMailMock).toHaveBeenCalledWith(expect.objectContaining({
             to: 'john@example.com',
             subject: expect.stringContaining('Подтверждение'),
         }));

         expect(mockSendMessage).toHaveBeenCalledWith('12345', expect.stringContaining('John Doe'), expect.anything());
    });

    it('should not send email if customer has no email', async () => {
         const booking = {
            id: '1',
            customerName: 'John Doe',
            customerPhone: '1234567890',
            date: new Date(),
            time: '10:00',
            specialRequests: 'None',
            service: { name: 'Haircut' },
            barber: { name: 'Barber' },
            customer: { email: null, name: 'John Doe' },
         } as any;

         await notificationService.sendBookingConfirmation(booking);

         expect(sendMailMock).not.toHaveBeenCalled();
         expect(mockSendMessage).toHaveBeenCalled(); // Telegram should still send
    });
});
