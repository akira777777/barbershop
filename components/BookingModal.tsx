import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, User, Scissors, CheckCircle, MessageSquare, CreditCard, Smartphone } from 'lucide-react';
import { SERVICES, BARBERS, TIME_SLOTS, SHOP_ADDRESS } from '../constants';
import { Booking, Service, Barber } from '../types';

export interface BookingInitialData {
  barberId?: string;
  date?: string;
  time?: string;
}

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBook: (booking: Booking) => void;
  initialData?: BookingInitialData | null;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, onBook, initialData }) => {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  useEffect(() => {
    if (isOpen && initialData) {
      if (initialData.barberId) {
        const b = BARBERS.find(b => b.id === initialData.barberId);
        if (b) setSelectedBarber(b);
      }
      if (initialData.date) setSelectedDate(initialData.date);
      if (initialData.time) setSelectedTime(initialData.time);
    } else if (!isOpen) {
       // Optional: reset logic on close handled by closeAndReset
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleNext = () => setStep((p) => p + 1);
  const handleBack = () => setStep((p) => p - 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedService && selectedBarber && selectedDate && selectedTime && customerName) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'BookingModal.tsx:47',message:'handleSubmit called',data:{selectedService:selectedService?.id,selectedBarber:selectedBarber?.id,selectedDate,selectedTime,customerName},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      const newBooking: Booking = {
        id: Math.random().toString(36).substr(2, 9),
        serviceId: selectedService.id,
        barberId: selectedBarber.id,
        date: selectedDate,
        time: selectedTime,
        customerName,
        customerPhone,
        specialRequests,
        status: 'confirmed',
        createdAt: Date.now(),
      };
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'BookingModal.tsx:62',message:'Creating booking locally (no API call)',data:{bookingId:newBooking.id,serviceId:newBooking.serviceId,barberId:newBooking.barberId,date:newBooking.date,time:newBooking.time},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      onBook(newBooking);
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'BookingModal.tsx:64',message:'onBook callback called, moving to success step',data:{bookingId:newBooking.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      setStep(5); // Success step
    } else {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/253409b5-c7f0-47ff-a765-f3e94ab03a28',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'BookingModal.tsx:65',message:'handleSubmit validation failed',data:{hasService:!!selectedService,hasBarber:!!selectedBarber,hasDate:!!selectedDate,hasTime:!!selectedTime,hasCustomerName:!!customerName},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
      // #endregion
    }
  };

  const closeAndReset = () => {
    onClose();
    setTimeout(() => {
      setStep(1);
      setSelectedService(null);
      setSelectedBarber(null);
      setSelectedDate('');
      setSelectedTime('');
      setCustomerName('');
      setCustomerPhone('');
      setSpecialRequests('');
    }, 300);
  };

  // Smart Sorting: Recommend slots based on current time
  const currentHour = new Date().getHours();
  // If it's evening (> 17), recommend morning slots. Else recommend afternoon.
  const isEvening = currentHour > 17;
  
  const getSlotPriority = (time: string) => {
      const timeHour = parseInt(time.split(':')[0]);
      const isPM = time.includes('PM') && timeHour !== 12;
      const hour24 = isPM ? timeHour + 12 : timeHour;
      
      if (isEvening && hour24 < 12) return 1; // Prioritize morning
      if (!isEvening && hour24 >= 12) return 1; // Prioritize afternoon
      return 2;
  };

  const sortedSlots = [...TIME_SLOTS].sort((a, b) => getSlotPriority(a) - getSlotPriority(b));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="text-2xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
            {step === 5 ? 'Booking Confirmed' : 'Book Appointment'}
          </h2>
          <button onClick={closeAndReset} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full text-zinc-500">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* Progress Bar (hidden on success) */}
          {step < 5 && (
            <div className="flex items-center justify-between mb-8 px-4">
              {[1, 2, 3, 4].map((s) => (
                <div key={s} className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                    step >= s ? 'bg-barber-500 text-white shadow-lg shadow-barber-500/40' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400'
                  }`}>
                    {s}
                  </div>
                </div>
              ))}
              <div className="absolute top-24 left-0 w-full h-0.5 bg-zinc-200 dark:bg-zinc-800 -z-10" />
            </div>
          )}

          {/* Step 1: Services */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold dark:text-white mb-4">Select Service</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SERVICES.map((service) => (
                  <button
                    key={service.id}
                    onClick={() => setSelectedService(service)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      selectedService?.id === service.id
                        ? 'border-barber-500 bg-barber-50 dark:bg-barber-900/20'
                        : 'border-zinc-200 dark:border-zinc-800 hover:border-barber-300'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">{service.name}</span>
                      <span className="text-barber-600 dark:text-barber-400 font-bold">${service.price}</span>
                    </div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{service.description}</p>
                    <div className="mt-3 text-xs font-semibold text-zinc-400 flex items-center">
                      <Clock size={12} className="mr-1" /> {service.duration} mins
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Barbers */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold dark:text-white mb-4">Select Master & Station</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {BARBERS.map((barber) => (
                  <button
                    key={barber.id}
                    onClick={() => setSelectedBarber(barber)}
                    className={`p-4 rounded-xl border-2 flex flex-col items-center text-center transition-all relative overflow-hidden group ${
                      selectedBarber?.id === barber.id
                        ? 'border-barber-500 bg-barber-50 dark:bg-barber-900/20'
                        : 'border-zinc-200 dark:border-zinc-800 hover:border-barber-300'
                    }`}
                  >
                    <div className="relative">
                        <img src={barber.image} alt={barber.name} className="w-20 h-20 rounded-full object-cover mb-3 border-2 border-white dark:border-zinc-700 shadow-md" />
                        <div className={`absolute bottom-0 right-0 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center ${selectedBarber?.id === barber.id ? 'bg-green-500' : 'bg-zinc-300'}`}>
                           <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                    </div>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{barber.name}</span>
                    <span className="text-xs text-barber-600 dark:text-barber-400">{barber.role}</span>
                    
                    {/* Visual Seat Indicator */}
                    <div className="mt-3 text-[10px] bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-zinc-500 uppercase tracking-widest">Station {barber.id.replace('b', '0')}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Date & Time */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Date</label>
                <input
                  type="date"
                  className="w-full p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-barber-500 focus:border-transparent outline-none"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Available Slots</label>
                    <span className="text-xs text-barber-500 font-bold bg-barber-100 dark:bg-barber-900/30 px-2 py-1 rounded-full">
                        Recommended for you
                    </span>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  {sortedSlots.map((time, idx) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors relative ${
                        selectedTime === time
                          ? 'bg-barber-500 text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {time}
                      {/* Visual cue for recommended slots (first 3) */}
                      {idx < 3 && selectedTime !== time && (
                          <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Details & Confirm */}
          {step === 4 && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-xl space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Service:</span>
                  <span className="font-medium dark:text-zinc-200">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Barber:</span>
                  <span className="font-medium dark:text-zinc-200">{selectedBarber?.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Date & Time:</span>
                  <span className="font-medium dark:text-zinc-200">{selectedDate} at {selectedTime}</span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t border-zinc-200 dark:border-zinc-700">
                  <span className="text-zinc-900 dark:text-white font-bold">Total:</span>
                  <span className="text-barber-500 font-bold">${selectedService?.price}</span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-zinc-400" size={18} />
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      className="w-full pl-10 p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 dark:text-white focus:ring-2 focus:ring-barber-500 outline-none"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Phone Number</label>
                  <div className="relative">
                    <Scissors className="absolute left-3 top-3 text-zinc-400" size={18} />
                    <input
                      type="tel"
                      required
                      placeholder="(555) 123-4567"
                      className="w-full pl-10 p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 dark:text-white focus:ring-2 focus:ring-barber-500 outline-none"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              
              {/* Payment Buttons */}
               <div className="grid grid-cols-2 gap-3 pt-4">
                  <button type="submit" className="bg-black text-white py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-900 font-medium">
                      <span className="font-bold">Pay</span>
                  </button>
                  <button type="submit" className="bg-white border border-zinc-300 text-zinc-900 py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-zinc-50 font-medium">
                     <span className="text-blue-500 font-bold">G</span> <span className="font-bold">Pay</span>
                  </button>
               </div>
               <button 
                type="submit"
                className="w-full text-sm text-zinc-500 hover:text-zinc-900 underline mt-2"
               >
                 Or pay at the shop
               </button>
            </form>
          )}

          {/* Step 5: Success */}
          {step === 5 && (
            <div className="flex flex-col items-center justify-center h-full py-8 text-center animate-in fade-in zoom-in duration-300">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6 text-green-600 dark:text-green-400">
                <CheckCircle size={40} />
              </div>
              <h3 className="text-2xl font-serif font-bold text-zinc-900 dark:text-white mb-2">Booking Confirmed!</h3>
              <p className="text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto mb-4">
                You are booked with <span className="text-barber-600 dark:text-primary font-bold">{selectedBarber?.name}</span>.
                <br />
                We look forward to seeing you at <span className="font-medium text-zinc-900 dark:text-zinc-200">{SHOP_ADDRESS}</span>.
              </p>
               <p className="text-zinc-500 dark:text-zinc-500 text-sm max-w-xs mx-auto mb-8">
                 A confirmation has been sent to your Telegram.
              </p>
              <button
                onClick={closeAndReset}
                className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-8 py-3 rounded-full font-medium hover:scale-105 transition-transform"
              >
                Close
              </button>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        {step < 5 && step !== 4 && (
          <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 flex justify-between">
            {step > 1 ? (
              <button
                onClick={handleBack}
                className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white px-4 py-2"
              >
                Back
              </button>
            ) : (
              <div></div>
            )}
            
            <button
              onClick={handleNext}
              disabled={
                (step === 1 && !selectedService) ||
                (step === 2 && !selectedBarber) ||
                (step === 3 && (!selectedDate || !selectedTime))
              }
              className="bg-barber-500 hover:bg-barber-600 text-white px-8 py-3 rounded-full font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-barber-500/30"
            >
              Next Step
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingModal;