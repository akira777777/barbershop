import { Barber, Service, Customer, InventoryItem } from './types';

export const SHOP_ADDRESS = "123 Heritage Lane, Downtown";

export const SERVICES: Service[] = [
  {
    id: 's1',
    name: 'The Classic Cut',
    duration: 45,
    price: 35,
    description: 'Precision haircut with hot towel finish and styling.',
    category: 'hair',
    imageUrl: '/images/services/classic-cut-service.jpg',
    videoUrl: 'https://cdn.coverr.co/videos/coverr-haircut-with-scissors-5390/1080p.mp4'
  },
  {
    id: 's2',
    name: 'Beard Sculpting',
    duration: 30,
    price: 25,
    description: 'Expert trimming, shaping, and conditioning for your beard.',
    category: 'beard',
    imageUrl: '/images/services/beard-sculpting-service.jpg',
    videoUrl: 'https://cdn.coverr.co/videos/coverr-shaving-beard-with-electric-razor-5396/1080p.mp4'
  },
  {
    id: 's3',
    name: 'The Royal Treatment',
    duration: 75,
    price: 65,
    description: 'Haircut, beard trim, facial massage, and hot towel shave.',
    category: 'combo',
    imageUrl: '/images/services/royal-treatment-service.jpg',
    videoUrl: 'https://cdn.coverr.co/videos/coverr-barber-spraying-water-5395/1080p.mp4'
  },
  {
    id: 's4',
    name: 'Kids Cut',
    duration: 30,
    price: 25,
    description: 'Gentle and stylish cut for gentlemen under 12.',
    category: 'kids',
    imageUrl: '/images/services/kids-cut-service.jpg',
    videoUrl: 'https://cdn.coverr.co/videos/coverr-haircut-with-scissors-5390/1080p.mp4'
  },
  {
    id: 's5',
    name: 'Buzz Cut',
    duration: 20,
    price: 20,
    description: 'Single guard all over, tapered edges, hot towel.',
    category: 'hair',
    imageUrl: '/images/services/buzz-cut-service.jpg',
    videoUrl: 'https://cdn.coverr.co/videos/coverr-barber-cutting-hair-with-trimmer-5398/1080p.mp4'
  },
  {
    id: 's6',
    name: 'Hot Towel Shave',
    duration: 30,
    price: 30,
    description: 'Traditional straight razor shave with essential oils.',
    category: 'beard',
    imageUrl: '/images/services/hot-towel-shave-service.jpg',
    videoUrl: 'https://cdn.coverr.co/videos/coverr-barber-applying-shaving-foam-5400/1080p.mp4'
  }
];

export const BARBERS: Barber[] = [
  {
    id: 'b1',
    name: 'Marcus "The Blade"',
    role: 'Master Barber',
    image: 'https://images.unsplash.com/photo-1583542225031-4884a04927ba?q=80&w=2574&auto=format&fit=crop',
    specialties: ['Fades', 'Razor Art'],
  },
  {
    id: 'b2',
    name: 'Sarah Jenkins',
    role: 'Senior Stylist',
    image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=2670&auto=format&fit=crop',
    specialties: ['Scissors Over Comb', 'Long Hair'],
  },
  {
    id: 'b3',
    name: 'Elias Thorne',
    role: 'Beard Specialist',
    image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=2670&auto=format&fit=crop',
    specialties: ['Beard Sculpting', 'Hot Towel Shave'],
  },
];

export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    name: 'Alex Thompson',
    phone: '(555) 123-4567',
    email: 'alex.t@example.com',
    totalVisits: 12,
    lastVisit: '2023-10-12',
    joinDate: '2022-06-15',
    status: 'active',
    preferences: {
      barberId: 'b1',
      styleNotes: 'Low fade, hard part on left. Uses matte pomade.'
    }
  },
  {
    id: 'c2',
    name: 'Sarah Miller',
    phone: '(555) 987-6543',
    totalVisits: 8,
    lastVisit: '2023-09-28',
    joinDate: '2023-01-10',
    status: 'active',
    preferences: {
      barberId: 'b2',
    }
  },
  {
    id: 'c3',
    name: 'Michael Scott',
    phone: '(555) 222-3333',
    totalVisits: 3,
    lastVisit: '2023-08-15',
    joinDate: '2023-05-20',
    status: 'churn_risk',
    notes: 'Likes to talk about paper.'
  }
];

export const MOCK_INVENTORY: InventoryItem[] = [
  { id: 'i1', name: 'Matte Pomade (Strong)', stock: 24, threshold: 10, unit: 'tins' },
  { id: 'i2', name: 'Beard Oil (Sandalwood)', stock: 5, threshold: 8, unit: 'bottles' }, // Low stock
  { id: 'i3', name: 'Shaving Cream (Pro)', stock: 12, threshold: 5, unit: 'tubes' },
  { id: 'i4', name: 'Aftershave Splash', stock: 3, threshold: 5, unit: 'bottles' }, // Low stock
  { id: 'i5', name: 'Neck Strips', stock: 4, threshold: 2, unit: 'rolls' },
];

export const TIME_SLOTS = [
  '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM',
  '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'
];