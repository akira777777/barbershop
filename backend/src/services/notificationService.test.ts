import { NotificationService, BookingWithDetails } from './notificationService';
import nodemailer from 'nodemailer';
import TelegramBot from 'node-telegram-bot-api';

jest.mock('nodemailer');
jest.mock('node-telegram-bot-api');

describe('NotificationService', () => {
    let mockTransporter: any;
    let mockBot: any;
    let service: NotificationService;

    const mockBooking: BookingWithDetails = {
        id: 'booking1',
        serviceId: 'service1',
        barberId: 'barber1',
        customerId: 'customer1',
        date: new Date('2024-01-01'),
        time: '10:00',
        customerName: 'Test Customer',
        customerPhone: '1234567890',
        specialRequests: '',
        status: 'confirmed',
        createdAt: new Date(),
        updatedAt: new Date(),
        service: {
            id: 'service1',
            name: 'Haircut',
            duration: 30,
            price: { toNumber: () => 20 } as any, // Decimal type mock
            description: 'Simple haircut',
            category: 'hair',
            videoUrl: null,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        },
        barber: {
            id: 'barber1',
            name: 'John Doe',
            role: 'Master',
            image: 'image.jpg',
            specialties: ['hair'],
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        },
        customer: {
            id: 'customer1',
            name: 'Test Customer',
            phone: '1234567890',
            email: 'test@example.com',
            totalVisits: 1,
            lastVisit: null,
            joinDate: new Date(),
            status: 'new',
            preferredBarberId: null,
            styleNotes: null,
            notes: null,
            createdAt: new Date(),
            updatedAt: new Date(),
        },
    };

    beforeEach(() => {
        jest.clearAllMocks();

        process.env.SMTP_HOST = 'smtp.example.com';
        process.env.SMTP_PORT = '587';
        process.env.SMTP_USER = 'user';
        process.env.SMTP_PASS = 'pass';
        process.env.TELEGRAM_BOT_TOKEN = 'token';
        process.env.TELEGRAM_CHAT_ID = 'chatId';

        mockTransporter = {
            sendMail: jest.fn().mockResolvedValue({}),
        };
        (nodemailer.createTransport as jest.Mock).mockReturnValue(mockTransporter);

        mockBot = {
            sendMessage: jest.fn().mockResolvedValue({}),
        };
        (TelegramBot as unknown as jest.Mock).mockReturnValue(mockBot);

        service = new NotificationService();
    });

    it('should send email if customer has email and transporter is ready', async () => {
        await service.sendBookingConfirmation(mockBooking);
        expect(mockTransporter.sendMail).toHaveBeenCalledWith(expect.objectContaining({
            to: 'test@example.com',
            subject: 'Подтверждение записи | Blade & Fade',
        }));
    });

    it('should not send email if customer has no email', async () => {
        const bookingNoEmail = {
            ...mockBooking,
            customer: { ...mockBooking.customer!, email: null },
        };
        await service.sendBookingConfirmation(bookingNoEmail);
        expect(mockTransporter.sendMail).not.toHaveBeenCalled();
    });

    it('should send telegram message if bot and chatId are configured', async () => {
        await service.sendBookingConfirmation(mockBooking);
        expect(mockBot.sendMessage).toHaveBeenCalledWith('chatId', expect.stringContaining('Новая запись подтверждена'), expect.any(Object));
    });

    it('should handle email error gracefully', async () => {
        mockTransporter.sendMail.mockRejectedValue(new Error('Email error'));
        await expect(service.sendBookingConfirmation(mockBooking)).resolves.not.toThrow();
        expect(mockTransporter.sendMail).toHaveBeenCalled();
    });

    it('should handle telegram error gracefully', async () => {
        mockBot.sendMessage.mockRejectedValue(new Error('Telegram error'));
        await expect(service.sendBookingConfirmation(mockBooking)).resolves.not.toThrow();
        expect(mockBot.sendMessage).toHaveBeenCalled();
    });
});
