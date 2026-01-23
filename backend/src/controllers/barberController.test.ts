import { getBarberSchedule } from './barberController';
import { prisma } from '../config/database';
import { jest } from '@jest/globals';

// Mock asyncHandler to return the promise so we can await it
jest.mock('../middleware/errorHandler.js', () => ({
  asyncHandler: (fn: any) => (req: any, res: any, next: any) => {
    return fn(req, res, next).catch(next);
  },
  AppError: class AppError extends Error {
      constructor(public statusCode: number, public message: string) {
          super(message);
      }
  }
}));

// Mock the dependencies
jest.mock('../config/database', () => ({
  prisma: {
    barber: {
      findUnique: jest.fn(),
    },
    booking: {
      findMany: jest.fn(),
    },
    blockedSlot: {
      findMany: jest.fn(),
    },
  },
}));

describe('getBarberSchedule', () => {
  let req: any;
  let res: any;
  let next: any;

  beforeEach(() => {
    req = {
      params: { id: 'barber1' },
      query: { date: '2024-01-01' },
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  it('should return 400 if date is missing', async () => {
    req.query.date = undefined;
    await getBarberSchedule(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400 }));
  });

  it('should return 404 if barber is not found', async () => {
    (prisma.barber.findUnique as any).mockResolvedValue(null);
    await getBarberSchedule(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 404 }));
  });

  it('should return 200 and schedule data if successful', async () => {
    const mockBarber = { id: 'barber1', name: 'John' };
    const mockBookings = [{ id: 'booking1' }];
    const mockBlockedSlots = [{ id: 'slot1' }];

    (prisma.barber.findUnique as any).mockResolvedValue(mockBarber);
    (prisma.booking.findMany as any).mockResolvedValue(mockBookings);
    (prisma.blockedSlot.findMany as any).mockResolvedValue(mockBlockedSlots);

    await getBarberSchedule(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: {
        barber: mockBarber,
        date: '2024-01-01',
        bookings: mockBookings,
        blockedSlots: mockBlockedSlots,
      },
    });
  });
});
