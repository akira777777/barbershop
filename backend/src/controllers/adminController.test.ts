import { getDashboardAnalytics } from './adminController';
import { prisma } from '../config/database';
import { Request, Response, NextFunction } from 'express';

// Mock prisma
jest.mock('../config/database', () => ({
  prisma: {
    booking: {
      count: jest.fn(),
      findMany: jest.fn(),
      groupBy: jest.fn(),
    },
    customer: {
        count: jest.fn(),
    },
    inventoryItem: {
        findMany: jest.fn(),
    },
    adminUser: {
        findUnique: jest.fn(),
    }
  },
}));

// Mock errorHandler to bypass asyncHandler
jest.mock('../middleware/errorHandler', () => ({
  asyncHandler: (fn: any) => fn,
  AppError: class extends Error {},
}));

describe('adminController', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  it('getDashboardAnalytics should return correct chart data using optimized query', async () => {
    // Setup mocks
    (prisma.booking.count as jest.Mock).mockResolvedValue(10);
    (prisma.customer.count as jest.Mock).mockResolvedValue(5);
    (prisma.inventoryItem.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.booking.findMany as jest.Mock).mockResolvedValue([]);

    // Mock groupBy for charts
    // We expect it to return data for some days
    const today = new Date();
    today.setHours(0,0,0,0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Note: Prisma returns Date objects for date fields
    const mockGroupedData = [
        {
            date: today,
            _count: { _all: 3 }
        },
        {
            date: yesterday,
            _count: { _all: 2 }
        }
    ];

    (prisma.booking.groupBy as jest.Mock).mockResolvedValue(mockGroupedData);

    await getDashboardAnalytics(req as Request, res as Response, next);

    expect(res.json).toHaveBeenCalled();
    const responseData = (res.json as jest.Mock).mock.calls[0][0];

    expect(responseData.success).toBe(true);
    expect(responseData.data.charts.bookingsByDay).toHaveLength(7);

    // Verify specific days
    const todayStr = today.toISOString().split('T')[0];
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const chartData = responseData.data.charts.bookingsByDay;
    const todayEntry = chartData.find((d: any) => d.date === todayStr);
    const yesterdayEntry = chartData.find((d: any) => d.date === yesterdayStr);

    expect(todayEntry).toBeDefined();
    expect(todayEntry.bookings).toBe(3);

    expect(yesterdayEntry).toBeDefined();
    expect(yesterdayEntry.bookings).toBe(2);

    // Verify optimization: groupBy called once
    expect(prisma.booking.groupBy).toHaveBeenCalledTimes(1);
  });

  it('should aggregate counts correctly if multiple groups fall on same day', async () => {
    (prisma.booking.count as jest.Mock).mockResolvedValue(10);
    (prisma.customer.count as jest.Mock).mockResolvedValue(5);
    (prisma.inventoryItem.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.booking.findMany as jest.Mock).mockResolvedValue([]);

    const today = new Date();
    today.setHours(0,0,0,0);
    const todayStr = today.toISOString().split('T')[0];

    // Simulate two groups for today (e.g. different times if they were not normalized)
    const mockGroupedData = [
        {
            date: today,
            _count: { _all: 2 }
        },
        {
            date: today, // Same date
            _count: { _all: 3 }
        }
    ];

    (prisma.booking.groupBy as jest.Mock).mockResolvedValue(mockGroupedData);

    await getDashboardAnalytics(req as Request, res as Response, next);

    const responseData = (res.json as jest.Mock).mock.calls[0][0];
    const chartData = responseData.data.charts.bookingsByDay;
    const todayEntry = chartData.find((d: any) => d.date === todayStr);

    expect(todayEntry).toBeDefined();
    expect(todayEntry.bookings).toBe(5); // 2 + 3
  });
});
