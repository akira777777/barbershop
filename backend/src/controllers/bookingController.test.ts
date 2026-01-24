import { createBooking } from './bookingController';
import { prisma } from '../config/database';
import { createBookingSchema } from '../validators/booking.validator';
import { v4 as uuidv4 } from 'uuid';
import { Request, Response, NextFunction } from 'express';
import { BookingStatus, CustomerStatus, ServiceCategory, LogStatus, SystemLogType } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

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
  v4: jest.fn(() => 'mock-uuid'),
}));

describe('createBooking', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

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
    jest.mocked(uuidv4).mockReturnValue('mock-uuid' as any);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create a booking successfully', async () => {
    const mockService = {
      id: 'service1',
      name: 'Haircut',
      duration: 30,
      price: new Decimal(25.00),
      description: 'Standard haircut',
      category: 'haircut' as ServiceCategory,
      videoUrl: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockBarber = {
      id: 'barber1',
      name: 'John Doe',
      role: 'master',
      image: '/images/barber1.jpg',
      specialties: ['haircut', 'beard'],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockCustomer = {
      id: 'customer1',
      name: 'Test Customer',
      phone: '1234567890',
      email: null,
      totalVisits: 1,
      lastVisit: null,
      joinDate: new Date(),
      preferredBarberId: null,
      styleNotes: null,
      notes: null,
      status: 'new' as CustomerStatus,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockBooking = {
      id: 'booking1',
      serviceId: 'service1',
      barberId: 'barber1',
      customerId: 'customer1',
      date: new Date('2024-01-01'),
      time: '10:00',
      customerName: 'Test Customer',
      customerPhone: '1234567890',
      specialRequests: '',
      status: 'pending' as BookingStatus,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockLog = {
      id: 'log1',
      type: 'confirmation' as SystemLogType,
      recipient: '1234567890',
      message: 'Запись создана',
      status: 'sent' as LogStatus,
      error: null,
      timestamp: new Date(),
      bookingId: 'booking1',
    };

    jest.mocked(prisma.service.findUnique).mockResolvedValue(mockService);
    jest.mocked(prisma.barber.findUnique).mockResolvedValue(mockBarber);
    jest.mocked(prisma.booking.findFirst).mockResolvedValue(null);
    jest.mocked(prisma.blockedSlot.findUnique).mockResolvedValue(null);
    jest.mocked(prisma.customer.findUnique).mockResolvedValue(null);
    jest.mocked(prisma.customer.create).mockResolvedValue(mockCustomer);
    jest.mocked(prisma.booking.create).mockResolvedValue(mockBooking as any);
    jest.mocked(prisma.systemLog.create).mockResolvedValue(mockLog);

    await createBooking(req as Request, res as Response, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        message: 'Запись успешно создана!',
      })
    );
  });
});
