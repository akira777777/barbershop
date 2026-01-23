import { jest, expect } from '@jest/globals';

// Define mocks
const mockPrisma = {
    service: { findUnique: jest.fn() },
    barber: { findUnique: jest.fn() },
    booking: { findFirst: jest.fn(), create: jest.fn() },
    blockedSlot: { findUnique: jest.fn() },
    customer: { findUnique: jest.fn(), update: jest.fn(), create: jest.fn() },
    systemLog: { create: jest.fn() },
};

const mockCreateBookingSchema = { parse: jest.fn() };
const mockUuid = jest.fn();
const mockNotificationService = { sendBookingConfirmation: jest.fn() };

// Mock modules
jest.unstable_mockModule('../config/environment.js', () => ({
    config: {
        telegramBotToken: 'test',
        telegramChatId: '123',
        smtp: {},
    },
}));

jest.unstable_mockModule('../config/database.js', () => ({
    prisma: mockPrisma,
}));

jest.unstable_mockModule('../validators/booking.validator.js', () => ({
    createBookingSchema: mockCreateBookingSchema,
    updateBookingSchema: { parse: jest.fn() },
}));

jest.unstable_mockModule('uuid', () => ({
    v4: mockUuid,
}));

jest.unstable_mockModule('../services/notificationService.js', () => ({
    notificationService: mockNotificationService,
}));

jest.unstable_mockModule('../middleware/errorHandler.js', () => ({
    asyncHandler: (fn: any) => fn,
    AppError: class extends Error {},
}));

describe('createBooking', () => {
    let createBooking: any;
    let req: any;
    let res: any;
    let next: any;

    beforeAll(async () => {
        const module = await import('./bookingController.js');
        createBooking = module.createBooking;
    });

    beforeEach(() => {
        jest.clearAllMocks();

        req = {
            body: {
                serviceId: 'service1',
                barberId: 'barber1',
                date: '2024-01-01',
                time: '10:00',
                customerName: 'Test Customer',
                customerPhone: '1234567890',
                specialRequests: '',
            },
        };
        res = {
            status: jest.fn(),
            json: jest.fn(),
        };
        res.status.mockReturnValue(res);
        next = jest.fn();

        (mockCreateBookingSchema.parse as any).mockReturnValue(req.body);
        (mockUuid as any).mockReturnValue('mock-uuid');
    });

    it('should create a booking successfully', async () => {
        (mockPrisma.service.findUnique as any).mockResolvedValue({ id: 'service1', isActive: true });
        (mockPrisma.barber.findUnique as any).mockResolvedValue({ id: 'barber1', isActive: true });
        (mockPrisma.booking.findFirst as any).mockResolvedValue(null);
        (mockPrisma.blockedSlot.findUnique as any).mockResolvedValue(null);
        (mockPrisma.customer.findUnique as any).mockResolvedValue(null);
        (mockPrisma.customer.create as any).mockResolvedValue({ id: 'customer1' });
        (mockPrisma.booking.create as any).mockResolvedValue({
            id: 'booking1',
            service: { name: 'Service' },
            barber: { name: 'Barber' },
            customer: { name: 'Customer', email: 'test@test.com' },
            date: new Date(),
            time: '10:00',
            customerName: 'Customer',
            customerPhone: '123',
        });
        (mockPrisma.systemLog.create as any).mockResolvedValue({ id: 'log1' });

        await createBooking(req, res, next);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({
                success: true,
                message: 'Запись успешно создана!',
            })
        );

        expect(mockNotificationService.sendBookingConfirmation).toHaveBeenCalled();
    });
});
