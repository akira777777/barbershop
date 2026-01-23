import { createBooking } from './bookingController';
import { prisma } from '../config/database';
import { createBookingSchema } from '../validators/booking.validator';
import { v4 as uuidv4 } from 'uuid';
import { notificationService } from '../services/notificationService';

jest.mock('../services/notificationService', () => ({
  notificationService: {
    sendBookingConfirmation: jest.fn(),
  },
}));

jest.mock('../config/database', () => ({
  prisma: {
    service: {
      findUnique: jest.fn(),
    },
    barber: {
      findUnique: jest.fn(),
    },
    booking: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
    blockedSlot: {
      findUnique: jest.fn(),
    },
    customer: {
      findUnique: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
    },
    systemLog: {
        create: jest.fn(),
    },
  },
}));

jest.mock('../validators/booking.validator', () => ({
    createBookingSchema: {
      parse: jest.fn(),
    },
  }));

  jest.mock('uuid', () => ({
    v4: jest.fn(),
  }));

describe('createBooking', () => {
  let req: any;
  let res: any;
  let next: any;

  beforeEach(() => {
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
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.mocked(createBookingSchema.parse).mockReturnValue(req.body);
    (jest.mocked(uuidv4) as jest.Mock).mockReturnValue('mock-uuid');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create a booking successfully', async () => {
    jest.mocked(prisma.service.findUnique).mockResolvedValue({ id: 'service1', isActive: true } as any);
    jest.mocked(prisma.barber.findUnique).mockResolvedValue({ id: 'barber1', isActive: true } as any);
    jest.mocked(prisma.booking.findFirst).mockResolvedValue(null);
    jest.mocked(prisma.blockedSlot.findUnique).mockResolvedValue(null);
    jest.mocked(prisma.customer.findUnique).mockResolvedValue(null);
    jest.mocked(prisma.customer.create).mockResolvedValue({ id: 'customer1' } as any);
    jest.mocked(prisma.booking.create).mockResolvedValue({ id: 'booking1' } as any);
    jest.mocked(prisma.systemLog.create).mockResolvedValue({ id: 'log1' } as any);

    await createBooking(req, res, next);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        message: 'Запись успешно создана!',
      })
    );
    expect(notificationService.sendBookingConfirmation).toHaveBeenCalled();
  });
});
