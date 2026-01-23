import React, { useState } from 'react';
import { Booking, Customer, Service, SystemLog, InventoryItem } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { DollarSign, Users, Calendar as CalendarIcon, TrendingUp, Search, Bell, Settings, MoreHorizontal, Filter, Plus, ChevronLeft, ChevronRight, CheckCircle, Clock, Trash2, Package, AlertTriangle, Zap, Lock, Ban, X } from 'lucide-react';
import { SERVICES, BARBERS, TIME_SLOTS } from '../constants';
import BookingModal, { BookingInitialData } from './BookingModal';

interface AdminDashboardProps {
  bookings: Booking[];
  customers: Customer[];
  logs: SystemLog[];
  inventory?: InventoryItem[];
  onAddLog: (log: SystemLog) => void;
  onToggleBlock: (barberId: string, date: string, time: string) => void;
  onBook: (booking: Booking) => void;
}

enum AdminView {
  DASHBOARD = 'DASHBOARD',
  SCHEDULE = 'SCHEDULE',
  CUSTOMERS = 'CUSTOMERS',
  SERVICES = 'SERVICES',
  BOT_SETTINGS = 'BOT_SETTINGS'
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ bookings, customers, logs, inventory = [], onAddLog, onToggleBlock, onBook }) => {
  const [activeView, setActiveView] = useState<AdminView>(AdminView.DASHBOARD);
  
  // Admin Booking Modal State
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingInitialData, setBookingInitialData] = useState<BookingInitialData | null>(null);

  const openBookingModal = (data: BookingInitialData) => {
    setBookingInitialData(data);
    setIsBookingModalOpen(true);
  };

  const renderContent = () => {
    switch (activeView) {
      case AdminView.DASHBOARD:
        return <DashboardOverview bookings={bookings} customers={customers} inventory={inventory} />;
      case AdminView.SCHEDULE:
        return <ScheduleView bookings={bookings} onToggleBlock={onToggleBlock} onAddLog={onAddLog} openBookingModal={openBookingModal} />;
      case AdminView.CUSTOMERS:
        return <CustomerManager customers={customers} bookings={bookings} />;
      case AdminView.SERVICES:
        return <ServiceCatalog />;
      case AdminView.BOT_SETTINGS:
        return <BotSettings logs={logs} bookings={bookings} onAddLog={onAddLog} />;
      default:
        return <DashboardOverview bookings={bookings} customers={customers} inventory={inventory} />;
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-zinc-50 dark:bg-[#111621] text-zinc-900 dark:text-white font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 flex flex-col bg-white dark:bg-[#1a2133] border-r border-zinc-200 dark:border-[#2d364d] h-full transition-colors duration-200">
        <div className="p-6 flex flex-col h-full justify-between">
          <div className="flex flex-col gap-8">
            <div className="flex items-center gap-3">
              <div className="bg-barber-600 rounded-lg p-2 text-white">
                <Settings size={20} />
              </div>
              <div className="flex flex-col">
                <h1 className="text-base font-bold leading-tight">BarberAdmin</h1>
                <p className="text-zinc-500 dark:text-[#8ba2d0] text-xs">Business Automation</p>
              </div>
            </div>
            <nav className="flex flex-col gap-1">
              <NavItem 
                active={activeView === AdminView.DASHBOARD} 
                onClick={() => setActiveView(AdminView.DASHBOARD)}
                icon={<DollarSign size={20} />} 
                label="Dashboard" 
              />
              <NavItem 
                active={activeView === AdminView.SCHEDULE} 
                onClick={() => setActiveView(AdminView.SCHEDULE)}
                icon={<CalendarIcon size={20} />} 
                label="Schedule" 
              />
              <NavItem 
                active={activeView === AdminView.CUSTOMERS} 
                onClick={() => setActiveView(AdminView.CUSTOMERS)}
                icon={<Users size={20} />} 
                label="Customers" 
              />
              <NavItem 
                active={activeView === AdminView.SERVICES} 
                onClick={() => setActiveView(AdminView.SERVICES)}
                icon={<Filter size={20} />} 
                label="Service Catalog" 
              />
              <NavItem 
                active={activeView === AdminView.BOT_SETTINGS} 
                onClick={() => setActiveView(AdminView.BOT_SETTINGS)}
                icon={<Settings size={20} />} 
                label="Bot Settings" 
              />
            </nav>
          </div>
          <button className="flex items-center justify-center gap-2 rounded-lg h-10 px-4 bg-barber-600 text-white text-sm font-bold tracking-wide shadow-md hover:bg-barber-700 transition-all">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            <span className="truncate">Bot: Active</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto relative">
        {renderContent()}
      </main>

      {/* Admin Booking Modal */}
      <BookingModal 
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        onBook={(booking) => {
            onBook(booking);
            setIsBookingModalOpen(false);
        }}
        initialData={bookingInitialData}
      />
    </div>
  );
};

/* --- Sub Components --- */

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
      active 
        ? 'bg-barber-600/10 text-barber-600 dark:text-barber-400 font-medium' 
        : 'text-zinc-500 dark:text-[#8ba2d0] hover:bg-zinc-100 dark:hover:bg-[#2d364d] hover:text-zinc-900 dark:hover:text-white'
    }`}
  >
    {icon}
    <p className="text-sm">{label}</p>
  </button>
);

/* 1. Dashboard Overview */
const DashboardOverview: React.FC<{ bookings: Booking[], customers: Customer[], inventory: InventoryItem[] }> = ({ bookings, customers, inventory }) => {
  const totalRevenue = bookings.reduce((sum, b) => {
    // Only count non-blocked bookings
    if (b.status === 'blocked') return sum;
    const service = SERVICES.find(s => s.id === b.serviceId);
    return sum + (service ? service.price : 0);
  }, 0);

  // Mock chart data
  const chartData = [
    { name: 'Mon', revenue: 400 }, { name: 'Tue', revenue: 300 }, { name: 'Wed', revenue: 550 },
    { name: 'Thu', revenue: 450 }, { name: 'Fri', revenue: 700 }, { name: 'Sat', revenue: 850 }, { name: 'Sun', revenue: 200 },
  ];

  const lowStockItems = inventory.filter(item => item.stock <= item.threshold);

  return (
    <div className="p-8 max-w-[1200px] w-full mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Revenue" value={`$${totalRevenue}`} trend="+12.5%" icon={<DollarSign className="text-green-500" />} />
        <StatCard title="Total Customers" value={customers.length.toString()} trend="+5%" icon={<Users className="text-purple-500" />} />
        <StatCard title="Appointments" value={bookings.filter(b => b.status !== 'blocked').length.toString()} trend="+8%" icon={<CalendarIcon className="text-blue-500" />} />
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 bg-white dark:bg-[#1a2133] p-6 rounded-xl border border-zinc-200 dark:border-[#2d364d]">
           <h3 className="text-lg font-bold mb-4">Revenue Overview</h3>
           <div className="h-[300px]">
             <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" opacity={0.1} />
                  <XAxis dataKey="name" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#18181b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                  <Line type="monotone" dataKey="revenue" stroke="#8c6e4e" strokeWidth={3} dot={{ r: 4, fill: '#8c6e4e' }} />
                </LineChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* Inventory Alert Widget */}
        <div className="w-full lg:w-96 bg-white dark:bg-[#1a2133] p-6 rounded-xl border border-zinc-200 dark:border-[#2d364d]">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">Inventory Alerts</h3>
                <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full font-bold">{lowStockItems.length} Low</span>
            </div>
            
            <div className="space-y-3">
                {lowStockItems.map(item => (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-100 dark:border-red-900/30">
                        <div className="p-2 bg-white dark:bg-[#1a2133] rounded-full text-red-500 shadow-sm">
                            <AlertTriangle size={16} />
                        </div>
                        <div className="flex-1">
                            <p className="font-bold text-sm">{item.name}</p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">Stock: {item.stock} {item.unit} (Min: {item.threshold})</p>
                        </div>
                        <button className="text-xs font-bold text-barber-600 bg-white dark:bg-[#1a2133] px-2 py-1 rounded border border-zinc-200 dark:border-zinc-700">Order</button>
                    </div>
                ))}
                {lowStockItems.length === 0 && (
                    <div className="text-center py-8 text-zinc-400">
                        <Package size={32} className="mx-auto mb-2 opacity-50" />
                        <p className="text-sm">All stock levels nominal.</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string; trend: string; icon: React.ReactNode }> = ({ title, value, trend, icon }) => (
  <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-[#1a2133] border border-zinc-200 dark:border-[#2d364d] shadow-sm">
    <div className="flex justify-between items-start">
      <p className="text-zinc-500 dark:text-[#8ba2d0] text-sm font-medium">{title}</p>
      <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">{icon}</div>
    </div>
    <p className="text-3xl font-bold">{value}</p>
    <div className="flex items-center gap-1 mt-1">
      <TrendingUp size={14} className="text-green-500" />
      <p className="text-green-500 text-sm font-medium">{trend}</p>
    </div>
  </div>
);

/* 2. Schedule View */
interface ScheduleViewProps {
    bookings: Booking[];
    onToggleBlock: (barberId: string, date: string, time: string) => void;
    onAddLog: (log: SystemLog) => void;
    openBookingModal: (data: BookingInitialData) => void;
}

const ScheduleView: React.FC<ScheduleViewProps> = ({ bookings, onToggleBlock, onAddLog, openBookingModal }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Block Modal State
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [blockBarberId, setBlockBarberId] = useState<string>('');
  const [blockTime, setBlockTime] = useState<string>(TIME_SLOTS[0]);

  const formattedDateStr = currentDate.toISOString().split('T')[0];
  const displayDate = currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const handlePrevDay = () => {
    const prev = new Date(currentDate);
    prev.setDate(prev.getDate() - 1);
    setCurrentDate(prev);
  };

  const handleNextDay = () => {
    const next = new Date(currentDate);
    next.setDate(next.getDate() + 1);
    setCurrentDate(next);
  };

  const handleFillGaps = () => {
      // Simulate finding a gap and sending a promo
      const log: SystemLog = {
          id: Date.now().toString(),
          type: 'promo_sent',
          recipient: 'Multiple (Active Clients)',
          message: 'Automation: Found 2 gaps for tomorrow afternoon. Sent "Flash Deal: 15% Off" to 5 potential clients.',
          timestamp: Date.now(),
          status: 'sent'
      };
      onAddLog(log);
      alert('Automation Triggered: "Fill Gap" algorithm is running. Promotions sent to fill empty slots.');
  };
  
  const initiateBlock = (barberId: string) => {
      setBlockBarberId(barberId);
      setIsBlockModalOpen(true);
  };
  
  const confirmBlock = () => {
      if (blockBarberId && blockTime) {
          // Check if already blocked or booked to avoid weird toggles, although onToggleBlock handles it safely-ish
          // Ideally check availability before blocking
          onToggleBlock(blockBarberId, formattedDateStr, blockTime);
          setIsBlockModalOpen(false);
      }
  };

  return (
    <div className="flex flex-col h-full relative">
      <div className="p-4 bg-white dark:bg-[#1a2133] border-b border-zinc-200 dark:border-[#2d364d] flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Timeline & Schedule</h2>
          <p className="text-xs text-zinc-500">Manage bookings and optimize barber utilization.</p>
        </div>
        <div className="flex gap-4 items-center">
             <button onClick={handleFillGaps} className="flex items-center gap-2 bg-green-100 hover:bg-green-200 text-green-700 px-3 py-2 rounded-lg text-sm font-bold border border-green-200 transition-colors">
                <Zap size={14} fill="currentColor" />
                Fill Gaps (Auto)
            </button>
            
            <div className="flex gap-2 items-center border-l border-zinc-200 pl-4">
                <button onClick={handlePrevDay} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded"><ChevronLeft size={20}/></button>
                <span className="font-bold self-center w-32 text-center">{displayDate}</span>
                <button onClick={handleNextDay} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-700 rounded"><ChevronRight size={20}/></button>
            </div>
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-zinc-50 dark:bg-[#111621] p-4">
        <div className="grid grid-cols-4 gap-4 min-w-[800px]">
           <div className="col-span-1 text-right pr-4 pt-2 font-bold text-zinc-400 text-sm">Time</div> 
           {BARBERS.map(b => (
             <div key={b.id} className="text-center font-bold p-2 bg-white dark:bg-[#1a2133] rounded-t-lg border border-zinc-200 dark:border-[#2d364d] flex flex-col items-center justify-center gap-2 relative group">
                <div className="flex items-center gap-2">
                    <img src={b.image} className="w-8 h-8 rounded-full border-2 border-white dark:border-zinc-700" alt="" />
                    <div className="text-left leading-tight">
                        <div className="text-sm">{b.name.split(' ')[0]}</div>
                        <div className="text-[10px] text-zinc-400 font-normal">Chair {b.id.replace('b', '0')}</div>
                    </div>
                </div>
                {/* Block Time Slot Button (Header) */}
                <button 
                    onClick={() => initiateBlock(b.id)}
                    className="mt-1 bg-zinc-100 dark:bg-zinc-700 hover:bg-red-50 dark:hover:bg-red-900/30 text-zinc-500 hover:text-red-500 p-1.5 rounded-md text-[10px] font-bold flex items-center gap-1 transition-colors w-full justify-center"
                    title="Block Time Slot"
                >
                    <Ban size={12} />
                    Block Slot
                </button>
             </div>
           ))}
           
           {/* Time Slots Loop using TIME_SLOTS constant */}
           {TIME_SLOTS.map((time) => (
             <React.Fragment key={time}>
               <div className="text-right pr-4 text-zinc-500 text-sm py-8 border-t border-zinc-200 dark:border-zinc-800">{time}</div>
               {BARBERS.map(barber => {
                 const booking = bookings.find(b => b.barberId === barber.id && b.time === time && b.date === formattedDateStr);
                 
                 const isBlocked = booking?.status === 'blocked';

                 return (
                   <div 
                      key={`${barber.id}-${time}`} 
                      className={`border-t border-l border-zinc-200 dark:border-zinc-800 relative h-24 p-1 transition-all group hover:shadow-inner
                        ${isBlocked 
                            ? 'bg-zinc-100 dark:bg-zinc-800/50' 
                            : 'bg-white dark:bg-[#1a2133]/50 hover:bg-zinc-50 dark:hover:bg-[#2d364d]'
                        }`}
                   >
                      {/* Hover Action Label */}
                      {!booking && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                                onClick={() => openBookingModal({ barberId: barber.id, date: formattedDateStr, time })}
                                className="bg-barber-500 text-white text-xs font-bold px-3 py-1.5 rounded shadow-lg hover:bg-barber-600 flex items-center gap-1"
                            >
                                <Plus size={14} />
                                Book
                            </button>
                        </div>
                      )}

                      {booking && !isBlocked && (
                        <div className="absolute inset-1 bg-barber-100 dark:bg-barber-900/40 border-l-4 border-barber-500 rounded p-2 text-xs overflow-hidden shadow-sm hover:scale-[1.02] transition-transform">
                           <div className="flex justify-between items-start">
                                <p className="font-bold truncate text-barber-900 dark:text-barber-100">{booking.customerName}</p>
                                <span className="bg-white dark:bg-black/20 rounded px-1 text-[9px] font-bold opacity-70">CONFIRMED</span>
                           </div>
                           <p className="text-barber-700 dark:text-barber-300 truncate mt-1">{SERVICES.find(s=>s.id===booking.serviceId)?.name}</p>
                        </div>
                      )}
                      
                      {isBlocked && (
                          <div 
                             className="absolute inset-0 flex flex-col items-center justify-center opacity-70 cursor-pointer"
                             onClick={() => onToggleBlock(barber.id, formattedDateStr, time)} // Allow clicking to unblock
                           >
                              <Lock size={16} className="text-zinc-400 mb-1" />
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Blocked</span>
                          </div>
                      )}
                      
                      {/* Diagonal stripe overlay for blocked slots */}
                      {isBlocked && (
                        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(45deg,rgba(0,0,0,0.05)_25%,transparent_25%,transparent_50%,rgba(0,0,0,0.05)_50%,rgba(0,0,0,0.05)_75%,transparent_75%,transparent)] bg-[length:10px_10px]"></div>
                      )}
                   </div>
                 );
               })}
             </React.Fragment>
           ))}
        </div>
      </div>
      
      {/* Block Time Modal Overlay */}
      {isBlockModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white dark:bg-zinc-800 p-6 rounded-xl shadow-2xl w-80 animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg">Block Time Slot</h3>
                    <button onClick={() => setIsBlockModalOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="mb-4">
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Barber</label>
                    <div className="font-bold dark:text-white flex items-center gap-2">
                        {BARBERS.find(b => b.id === blockBarberId)?.name || 'Select Barber'}
                    </div>
                </div>

                <div className="mb-4">
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Date</label>
                    <div className="font-bold dark:text-white border-b border-zinc-200 dark:border-zinc-700 py-1">
                        {displayDate}
                    </div>
                </div>

                <div className="mb-6">
                    <label className="block text-xs font-bold text-zinc-500 uppercase mb-1">Time Slot</label>
                    <select 
                        value={blockTime}
                        onChange={(e) => setBlockTime(e.target.value)}
                        className="w-full p-2 bg-zinc-100 dark:bg-zinc-900 rounded border border-zinc-200 dark:border-zinc-700 outline-none focus:ring-2 focus:ring-barber-500"
                    >
                        {TIME_SLOTS.map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
                
                <button 
                    onClick={confirmBlock}
                    className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    <Ban size={16} />
                    Confirm Block
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

/* 3. Customer Manager */
const CustomerManager: React.FC<{ customers: Customer[], bookings: Booking[] }> = ({ customers, bookings }) => {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const getCustomerBookings = (cid: string) => bookings.filter(b => b.customerName === customers.find(c => c.id === cid)?.name); // Mock relation by name for now or ID if available

  return (
    <div className="flex h-full">
      {/* List */}
      <div className="w-full md:w-2/3 p-6 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
           <h2 className="text-2xl font-bold">Customers</h2>
           <button className="flex items-center gap-2 bg-barber-600 text-white px-4 py-2 rounded-lg text-sm font-bold"><Plus size={16}/> Add New</button>
        </div>
        <div className="bg-white dark:bg-[#1a2133] rounded-xl border border-zinc-200 dark:border-[#2d364d] overflow-hidden">
           <table className="w-full text-left">
             <thead className="bg-zinc-50 dark:bg-[#21293d] border-b border-zinc-200 dark:border-[#2d364d]">
               <tr>
                 <th className="px-6 py-4 text-xs font-bold uppercase text-zinc-500">Name</th>
                 <th className="px-6 py-4 text-xs font-bold uppercase text-zinc-500">Phone</th>
                 <th className="px-6 py-4 text-xs font-bold uppercase text-zinc-500">Status</th>
                 <th className="px-6 py-4 text-xs font-bold uppercase text-zinc-500">Total Visits</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-zinc-200 dark:divide-[#2d364d]">
               {customers.map(c => (
                 <tr key={c.id} onClick={() => setSelectedCustomer(c)} className="hover:bg-zinc-50 dark:hover:bg-[#2d364d]/50 cursor-pointer transition-colors">
                   <td className="px-6 py-4 font-medium">{c.name}</td>
                   <td className="px-6 py-4 text-zinc-500">{c.phone}</td>
                   <td className="px-6 py-4">
                     <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{c.status}</span>
                   </td>
                   <td className="px-6 py-4 text-zinc-500">{c.totalVisits}</td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>
      </div>
      
      {/* Details Panel */}
      {selectedCustomer && (
        <div className="w-1/3 border-l border-zinc-200 dark:border-[#2d364d] bg-white dark:bg-[#1a2133] p-6 overflow-y-auto hidden md:block">
           <div className="text-center mb-6">
             <div className="w-20 h-20 bg-zinc-200 dark:bg-zinc-700 rounded-full mx-auto mb-3 flex items-center justify-center text-2xl font-bold text-zinc-500">
               {selectedCustomer.name.charAt(0)}
             </div>
             <h3 className="text-xl font-bold">{selectedCustomer.name}</h3>
             <p className="text-zinc-500 text-sm">Customer since {selectedCustomer.joinDate}</p>
           </div>
           
           <div className="space-y-6">
             <div className="bg-zinc-50 dark:bg-[#111621] p-4 rounded-xl border border-zinc-200 dark:border-[#2d364d]">
               <h4 className="text-xs font-bold uppercase text-zinc-500 mb-2">Preferences</h4>
               <p className="text-sm"><strong>Barber:</strong> {BARBERS.find(b => b.id === selectedCustomer.preferences?.barberId)?.name || 'Any'}</p>
               {selectedCustomer.preferences?.styleNotes && (
                  <p className="text-sm mt-2"><strong>Style Notes:</strong> <span className="italic">"{selectedCustomer.preferences.styleNotes}"</span></p>
               )}
               {selectedCustomer.notes && (
                  <p className="text-sm mt-2 text-red-400"><strong>Internal Notes:</strong> {selectedCustomer.notes}</p>
               )}
             </div>

             <div>
               <h4 className="text-xs font-bold uppercase text-zinc-500 mb-2">Recent Bookings</h4>
               <div className="space-y-2">
                 {getCustomerBookings(selectedCustomer.id).length === 0 ? <p className="text-sm text-zinc-500">No recent bookings.</p> : null}
                 {getCustomerBookings(selectedCustomer.id).map(b => (
                   <div key={b.id} className="flex items-center gap-3 text-sm border-l-2 border-barber-500 pl-3 py-1">
                     <span className="font-bold">{b.date}</span>
                     <span className="text-zinc-500">{SERVICES.find(s=>s.id===b.serviceId)?.name}</span>
                   </div>
                 ))}
               </div>
             </div>
             
             <button className="w-full py-2 bg-barber-600 text-white rounded-lg font-bold text-sm">Book Appointment</button>
           </div>
        </div>
      )}
    </div>
  );
};

/* 4. Service Catalog */
const ServiceCatalog: React.FC = () => {
  const [filter, setFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['all', 'hair', 'beard', 'combo', 'kids'];

  const filteredServices = SERVICES.filter(service => {
    const matchesCategory = filter === 'all' || service.category === filter;
    const matchesSearch = service.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          service.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold">Service Catalog</h2>
          <p className="text-zinc-500">Manage your menu, visible on Website and Bot.</p>
        </div>
        <button className="bg-barber-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2"><Plus size={16}/> Add Service</button>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
        <div className="flex items-center gap-2 bg-zinc-100 dark:bg-[#1a2133] p-1 rounded-lg border border-zinc-200 dark:border-[#2d364d]">
          {categories.map(cat => (
             <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-all ${
                  filter === cat 
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm' 
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
             >
               {cat}
             </button>
          ))}
        </div>
        
        <div className="relative">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
           <input 
             type="text" 
             placeholder="Search services..." 
             className="pl-9 pr-4 py-2 rounded-lg bg-white dark:bg-[#1a2133] border border-zinc-200 dark:border-[#2d364d] text-sm outline-none focus:border-barber-500 w-full md:w-64 dark:text-white"
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
           />
        </div>
      </div>
      
      <div className="grid gap-4">
        {filteredServices.map(service => (
          <div key={service.id} className="bg-white dark:bg-[#1a2133] p-5 rounded-xl border border-zinc-200 dark:border-[#2d364d] flex items-center justify-between shadow-sm animate-in fade-in duration-300">
             <div className="flex-1">
               <div className="flex items-center gap-2 mb-1">
                 <h3 className="text-lg font-bold">{service.name}</h3>
                 <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded text-zinc-500 ${
                    service.category === 'hair' ? 'bg-blue-100 text-blue-700' :
                    service.category === 'beard' ? 'bg-orange-100 text-orange-700' :
                    service.category === 'combo' ? 'bg-purple-100 text-purple-700' :
                    service.category === 'kids' ? 'bg-green-100 text-green-700' :
                    'bg-zinc-100'
                 }`}>
                   {service.category || 'General'}
                 </span>
               </div>
               <p className="text-sm text-zinc-500">{service.description}</p>
             </div>
             <div className="flex items-center gap-8">
               <div className="text-right">
                 <p className="text-lg font-bold text-barber-600 dark:text-barber-400">${service.price}</p>
                 <p className="text-xs text-zinc-500">{service.duration} min</p>
               </div>
               <div className="flex gap-2">
                 <button className="p-2 hover:bg-zinc-100 dark:hover:bg-[#2d364d] rounded-lg text-zinc-500"><Settings size={18}/></button>
               </div>
             </div>
          </div>
        ))}
        
        {filteredServices.length === 0 && (
            <div className="text-center py-12 text-zinc-500">
                <p>No services found matching your criteria.</p>
            </div>
        )}
      </div>
    </div>
  );
};

/* 5. Bot Settings & Logs */
const BotSettings: React.FC<{ logs: SystemLog[], bookings: Booking[], onAddLog: (log: SystemLog) => void }> = ({ logs, bookings, onAddLog }) => {
  
  const runDailyCheck = () => {
    // Simulate checking for appointments tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    
    // For demo purposes, let's just pretend we found bookings or use the existing mock ones if date matches
    // To make the demo work visually, let's pick a random booking or create a dummy log
    const count = Math.floor(Math.random() * 3) + 1;
    
    for(let i=0; i<count; i++) {
        const log: SystemLog = {
            id: Date.now().toString() + i,
            type: 'reminder',
            recipient: `Customer #${Math.floor(Math.random()*1000)}`,
            message: `Reminder: Appointment tomorrow at 10:00 AM with Marcus at 123 Heritage Lane.`,
            timestamp: Date.now(),
            status: 'sent'
        };
        onAddLog(log);
    }
    alert(`Simulated Daily Check: Sent ${count} reminders.`);
  };

  return (
    <div className="flex h-full">
       <div className="flex-1 p-8 overflow-y-auto">
          <h2 className="text-3xl font-bold mb-6">Automation & Bot Settings</h2>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
             <div className="space-y-6">
                <div className="bg-white dark:bg-[#1a2133] rounded-xl border border-zinc-200 dark:border-[#2d364d] p-6">
                   <h3 className="text-lg font-bold mb-4">Global Automations</h3>
                   <div className="space-y-4">
                      <div className="flex items-center justify-between">
                         <div>
                            <p className="font-bold">Booking Confirmation</p>
                            <p className="text-xs text-zinc-500">Sent immediately via Telegram</p>
                         </div>
                         <div className="w-10 h-6 bg-barber-600 rounded-full relative cursor-pointer"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
                      </div>
                      <div className="flex items-center justify-between">
                         <div>
                            <p className="font-bold">24-hour Reminder</p>
                            <p className="text-xs text-zinc-500">Cron job checks daily</p>
                         </div>
                         <div className="w-10 h-6 bg-barber-600 rounded-full relative cursor-pointer"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
                      </div>
                      <div className="flex items-center justify-between">
                         <div>
                            <p className="font-bold">Inventory Alerts</p>
                            <p className="text-xs text-zinc-500">Notify Admin when stock is low</p>
                         </div>
                         <div className="w-10 h-6 bg-barber-600 rounded-full relative cursor-pointer"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
                      </div>
                   </div>
                   <button onClick={runDailyCheck} className="mt-6 w-full py-2 bg-zinc-100 dark:bg-zinc-700 text-zinc-900 dark:text-white font-bold text-sm rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-600">Simulate Daily Check (Run Now)</button>
                </div>

                <div className="bg-white dark:bg-[#1a2133] rounded-xl border border-zinc-200 dark:border-[#2d364d] p-6">
                   <h3 className="text-lg font-bold mb-4">System Logs</h3>
                   <div className="max-h-[300px] overflow-y-auto space-y-3">
                      {logs.length === 0 && <p className="text-sm text-zinc-500">No logs yet.</p>}
                      {logs.slice().reverse().map(log => (
                          <div key={log.id} className="p-3 bg-zinc-50 dark:bg-[#111621] rounded-lg border border-zinc-200 dark:border-[#2d364d]">
                             <div className="flex justify-between items-center mb-1">
                                <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                                    log.type === 'confirmation' ? 'bg-green-100 text-green-700' : 
                                    log.type === 'promo_sent' ? 'bg-purple-100 text-purple-700' :
                                    log.type === 'inventory_alert' ? 'bg-red-100 text-red-700' :
                                    'bg-blue-100 text-blue-700'
                                }`}>{log.type}</span>
                                <span className="text-[10px] text-zinc-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
                             </div>
                             <p className="text-xs font-bold">{log.recipient}</p>
                             <p className="text-xs text-zinc-500 truncate">{log.message}</p>
                          </div>
                      ))}
                   </div>
                </div>
             </div>

             <div className="bg-white dark:bg-[#1a2133] rounded-xl border border-zinc-200 dark:border-[#2d364d] p-6 flex flex-col items-center">
                 <h3 className="text-sm font-bold mb-4 flex items-center gap-2"><Settings size={16}/> Telegram Mobile Preview</h3>
                 <div className="w-[280px] h-[500px] bg-zinc-900 rounded-[30px] border-4 border-zinc-800 overflow-hidden relative shadow-xl">
                    <div className="h-12 bg-[#517da2] flex items-center px-4 gap-2">
                       <div className="w-8 h-8 rounded-full bg-barber-600 flex items-center justify-center text-white text-xs font-bold">B</div>
                       <div className="text-white text-xs font-bold">BarberBot</div>
                    </div>
                    <div className="p-3 space-y-3 bg-[#0e1621] h-full bg-[url('data:image/svg+xml...')]">
                       <div className="bg-white p-2 rounded-lg rounded-tl-none max-w-[90%] text-[10px]">
                          <p className="font-bold mb-1">Success! Booking Confirmed.</p>
                          <p>📅 Oct 24 @ 2:00 PM</p>
                          <p>📍 123 Heritage Lane</p>
                       </div>
                       <div className="bg-white p-2 rounded-lg rounded-tl-none max-w-[90%] text-[10px]">
                           Reminder: Your appointment is tomorrow!
                       </div>
                    </div>
                 </div>
             </div>
          </div>
       </div>
    </div>
  );
};

export default AdminDashboard;