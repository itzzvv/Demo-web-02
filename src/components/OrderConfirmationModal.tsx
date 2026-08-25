import React, { useEffect, useState } from 'react';
import { 
  CheckCircle2, 
  Package, 
  Truck, 
  MapPin, 
  Sparkles, 
  ArrowRight, 
  Download, 
  Clock, 
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Order } from '../types';

interface OrderConfirmationModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onContinueShopping: () => void;
}

export const OrderConfirmationModal: React.FC<OrderConfirmationModalProps> = ({
  order,
  isOpen,
  onClose,
  onContinueShopping,
}) => {
  const [activeTrackingStep, setActiveTrackingStep] = useState(1);
  const [showLiveTracker, setShowLiveTracker] = useState(false);

  useEffect(() => {
    if (isOpen && order) {
      // Launch celebratory confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#E58C36', '#8C3A24', '#5B2113', '#2E6F40']
        });
      } catch (e) {
        // safe fallback
      }
    }
  }, [isOpen, order]);

  if (!isOpen || !order) return null;

  const displayOrderId = order.id.startsWith('ZH-')
    ? order.id
    : `ZH-${order.id.slice(0, 8).toUpperCase()}`;

  const trackingSteps = [
    { step: 1, title: 'Order Confirmed & Batched', desc: 'Received at Spice Vault, Delhi', time: 'Today, 09:30 AM', done: true },
    { step: 2, title: 'Fresh Stone-Milling & Nitrogen Seal', desc: 'Cold milled under 45°C to lock volatile oils', time: 'In Progress', done: activeTrackingStep >= 2 },
    { step: 3, title: 'Dispatched via Air Cargo', desc: `Waybill #${order.trackingNumber}`, time: 'Expected Tomorrow', done: activeTrackingStep >= 3 },
    { step: 4, title: 'Out for Doorstep Delivery', desc: `Delivering to ${order.shippingAddress.city}`, time: order.estimatedDeliveryDate, done: activeTrackingStep >= 4 },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#24140E]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#FAF7F2] rounded-2xl shadow-2xl border border-[#DFCBB9] overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Header Ribbon */}
        <div className="bg-[#422412] text-[#FAF7F2] px-6 py-6 text-center border-b border-[#5B331A] relative overflow-hidden">
          <div className="w-14 h-14 bg-[#2E6F40] rounded-full flex items-center justify-center mx-auto mb-3 text-white shadow-lg animate-in zoom-in-50">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <span className="text-[11px] uppercase tracking-widest text-[#E58C36] font-bold block mb-1">
            PURCHASE CONFIRMED
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">
            Order Confirmed!
          </h2>
          <p className="text-xs text-[#D8C7B8] max-w-md mx-auto mt-1">
            Your single-origin spices are being carefully hand-weighed and stone-packed in nitrogen-flushed packaging.
          </p>

          <div className="mt-4 inline-flex items-center gap-3 bg-[#2C1810]/70 px-4 py-1.5 rounded-full border border-[#5B331A] text-xs">
            <span className="text-[#D8C7B8]">Order Ref: <strong className="text-white font-mono">{displayOrderId}</strong></span>
            <span className="text-[#8C6D58]">•</span>
            <span className="text-[#D8C7B8]">Placed: <strong className="text-white">{order.date}</strong></span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-6 space-y-6">
          
          {/* Tracking Simulation Toggle */}
          <div className="p-4 rounded-xl bg-[#F5EDE4] border border-[#DFCBB9] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-[#8C3A24]" />
                <h4 className="font-display text-base font-bold text-[#2C1810]">
                  Live Spice Dispatch Tracker
                </h4>
              </div>
              <button
                onClick={() => setShowLiveTracker(!showLiveTracker)}
                className="text-xs font-semibold text-[#8C3A24] underline hover:text-[#5B2113]"
              >
                {showLiveTracker ? 'Hide Details' : 'View Full Journey'}
              </button>
            </div>

            {/* Visual Step Bar */}
            <div className="space-y-3 pt-2">
              {trackingSteps.map((s, idx) => (
                <div key={s.step} className="flex items-start gap-3 text-xs">
                  <div className="flex flex-col items-center">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      s.done
                        ? 'bg-[#2E6F40] text-white shadow-xs'
                        : 'bg-[#DFCBB9] text-[#55382B]'
                    }`}>
                      {s.done ? '✓' : s.step}
                    </span>
                    {idx < trackingSteps.length - 1 && (
                      <div className={`w-0.5 h-6 my-0.5 ${s.done ? 'bg-[#2E6F40]' : 'bg-[#DFCBB9]'}`} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 pb-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#2C1810]">{s.title}</span>
                      <span className="text-[10px] text-[#8C6D58] font-medium">{s.time}</span>
                    </div>
                    <p className="text-[11px] text-[#6B4F3F] mt-0.5">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Purchased Items List */}
          <div className="space-y-3">
            <h4 className="font-display text-base font-bold text-[#2C1810]">
              Ordered Spices ({order.items.length})
            </h4>

            <div className="rounded-xl border border-[#DFCBB9] divide-y divide-[#E8DFD3] bg-white overflow-hidden text-xs">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="w-10 h-10 rounded-lg object-cover border border-[#DFCBB9]"
                    />
                    <div>
                      <p className="font-bold text-[#2C1810]">{item.productName}</p>
                      <span className="text-[10px] text-[#8C6D58]">{item.weight} × {item.quantity}</span>
                    </div>
                  </div>
                  <span className="font-bold text-[#2C1810]">
                    ₹{item.totalPrice}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping & Payment Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#DFCBB9]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D58] block mb-1">
                Delivering To:
              </span>
              <p className="font-bold text-[#2C1810]">{order.shippingAddress.fullName}</p>
              <p className="text-[#55382B]">{order.shippingAddress.street}</p>
              <p className="text-[#55382B]">{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
              <p className="text-[#8C6D58] mt-1">Phone: {order.shippingAddress.phone}</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#DFCBB9] flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D58] block mb-1">
                  Payment Summary:
                </span>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>Payment Mode:</span>
                    <span className="font-bold uppercase text-[#2C1810]">{order.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Amount Paid:</span>
                    <span className="font-bold text-[#2C1810]">₹{order.total}</span>
                  </div>
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-[#E8DFD3] flex items-center gap-1.5 text-[10px] text-[#2E6F40] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" /> Order Invoice & SMS Notification Sent
              </div>
            </div>
          </div>

          {/* CTAs */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={() => {
                alert(`Official Tax Invoice for order ${order.id} downloaded!`);
              }}
              className="w-full sm:w-auto px-4 py-2.5 bg-white border border-[#DFCBB9] hover:bg-[#F5EDE4] text-[#55382B] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download Tax Invoice (PDF)</span>
            </button>

            <button
              id="continue-shopping-btn"
              onClick={onContinueShopping}
              className="w-full sm:w-auto px-6 py-2.5 bg-[#5B2113] hover:bg-[#43160B] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-spice-md transition-colors"
            >
              <span>Continue Exploring Spices</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
