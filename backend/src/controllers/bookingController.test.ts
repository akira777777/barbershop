import { createBooking } from './bookingController';
import { prisma } from '../config/database';
import { createBookingSchema } from '../validators/booking.validator';
import { v4 as uuidv4 } from 'uuid';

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
    next = jest.fn();
    (createBookingSchema.parse as jest.Mock).mockReturnValue(req.body);
    (uuidv4 as unknown as jest.Mock).mockReturnValue('mock-uuid');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create a booking successfully', async () => {
    (prisma.service.findUnique as jest.Mock).mockResolvedValue({ id: 'service1', isActive: true });
    (prisma.barber.findUnique as jest.Mock).mockResolvedValue({ id: 'barber1', isActive: true });
    (prisma.booking.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.blockedSlot.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.customer.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.customer.create as jest.Mock).mockResolvedValue({ id: 'customer1' });
    (prisma.booking.create as jest.Mock).mockResolvedValue({ id: 'booking1' });
    (prisma.systemLog.create as jest.Mock).mockResolvedValue({ id: 'log1' });

    let resolveJson: (value: unknown) => void;
    const completionPromise = new Promise(resolve => {
        resolveJson = resolve;
    });

    res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockImplementation((data) => resolveJson(data)),
    };

    createBooking(req, res, next);

    await completionPromise;

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        message: 'Запись успешно создана!',
      })
    );
  });
});
