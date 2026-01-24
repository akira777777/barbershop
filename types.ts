export interface Service {
  id: string;
  name: string;
  duration: number; // in minutes
  price: number;
  description: string;
  category?: 'hair' | 'beard' | 'combo' | 'kids';
  videoUrl?: string; // Video background
  imageUrl?: string; // Custom service image (preferred over video)
}

export interface Barber {
  id: string;
  name: string;
  role: string;
  image: string;
  specialties: string[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  preferences?: {
    barberId?: string;
    styleNotes?: string;
  };
  totalVisits: number;
  lastVisit?: string;
  status: 'active' | 'new' | 'churn_risk';
  joinDate: string;
}

export interface Booking {
  id: string;
  serviceId: string;
  barberId: string;
  date: string;
  time: string;
  customerId?: string; // Link to customer
  customerName: string;
  customerPhone: string;
  specialRequests?: string; // New field
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled' | 'blocked';
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface SystemLog {
  id: string;
  type: 'confirmation' | 'reminder' | 'review_request' | 'inventory_alert' | 'promo_sent';
  recipient: string;
  message: string;
  timestamp: number;
  status: 'sent' | 'failed' | 'queued';
}

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  threshold: number;
  unit: string;
}