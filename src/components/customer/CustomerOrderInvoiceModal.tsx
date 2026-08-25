import React from 'react';
import { X, Printer, Download, CheckCircle2, ShieldCheck, MapPin, Calendar, CreditCard, Tag, Package, Award, FileText } from 'lucide-react';
import { CustomerOrderRecord } from '../../types';
import { formatDisplayOrderId } from '../../lib/adminOrders';
import { PublicStoreSettings } from '../../lib/storeSettings';

interface CustomerOrderInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: CustomerOrderRecord | null;
  storeSettings?: PublicStoreSettings;
}

export const CustomerOrderInvoiceModal: React.FC<CustomerOrderInvoiceModalProps> = ({
  isOpen,
  onClose,
  order,
  storeSettings,
}) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const companyName = storeSettings?.legal_business_name || storeSettings?.store_name || 'ZAIKA HERITAGE';
  const addr = storeSettings?.business_address;
  const addressLine = addr
    ? [addr.street, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')
    : 'Spice Mills, Civil Lines, Delhi - 110054';
  const emailLine = storeSettings?.contact_email || 'support@zaikaheritage.com';
  const gstin = storeSettings?.gstin;
  const fssai = storeSettings?.fssai_license_number;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 print:p-0 print:bg-white">
      <div className="bg-white rounded-2xl max-w-2xl w-full flex flex-col overflow-hidden shadow-2xl border border-[#DFCBB9]/60 print:border-none print:shadow-none print:max-w-full">
        {/* Header Action Bar (Hidden during printing) */}
        <div className="px-6 py-3.5 bg-[#FAF7F2] border-b border-[#DFCBB9]/60 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-sm text-[#5B2113]">Order Receipt & Invoice</span>
            <span className="font-mono text-xs text-stone-500">#{formatDisplayOrderId(order.id)}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#8C3A24] hover:bg-[#702E1B] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-stone-600 rounded-lg hover:bg-stone-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div id="printable-receipt" className="p-8 space-y-6 text-stone-800 bg-white">
          {/* Brand Header */}
          <div className="flex items-start justify-between border-b border-stone-200 pb-6">
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-tight text-[#5B2113]">
                {companyName.toUpperCase()}
              </h1>
              <p className="text-xs text-[#8C3A24] font-medium tracking-wide">
                Artisanal Indian Spices & Heritage Masalas
              </p>
              <p className="text-[11px] text-stone-500 mt-1">
                {addressLine} • {emailLine}
              </p>
              {(gstin || fssai) && (
                <div className="flex flex-wrap items-center gap-3 mt-2 text-[10px] text-stone-600 font-mono">
                  {gstin && (
                    <span className="px-1.5 py-0.5 bg-stone-100 border border-stone-200 rounded">
                      GSTIN: {gstin}
                    </span>
                  )}
                  {fssai && (
                    <span className="px-1.5 py-0.5 bg-stone-100 border border-stone-200 rounded">
                      FSSAI Lic. #{fssai}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="text-right">
              <span className="inline-block px-2.5 py-1 bg-stone-100 text-stone-700 text-xs font-bold rounded uppercase tracking-wider mb-1">
                Order Receipt
              </span>
              <p className="font-mono text-xs font-bold text-stone-900">
                {formatDisplayOrderId(order.id)}
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Date: {formatDate(order.createdAt)}
              </p>
            </div>
          </div>

          {/* Customer & Shipping Details Grid */}
          <div className="grid grid-cols-2 gap-6 text-xs">
            <div>
              <h2 className="font-bold text-[#5B2113] uppercase tracking-wider text-[10px] mb-1.5">
                Billed / Shipped To
              </h2>
              <p className="font-semibold text-stone-900">{order.customerName}</p>
              <p className="text-stone-600">{order.customerPhone}</p>
              <p className="text-stone-600 mt-1">
                {order.shippingAddress?.street}
                {order.shippingAddress?.apartment ? `, ${order.shippingAddress.apartment}` : ''}
              </p>
              <p className="text-stone-600">
                {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.deliveryPincode || order.shippingAddress?.pincode}
              </p>
            </div>

            <div className="text-right">
              <h2 className="font-bold text-[#5B2113] uppercase tracking-wider text-[10px] mb-1.5">
                Order & Payment Info
              </h2>
              <p className="text-stone-700">
                <span className="text-stone-400">Payment Mode:</span>{' '}
                <span className="font-semibold uppercase">{order.paymentMethod}</span>
              </p>
              <p className="text-stone-700 mt-0.5">
                <span className="text-stone-400">Payment Status:</span>{' '}
                <span className={`font-semibold capitalize ${order.paymentStatus === 'paid' ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {order.paymentStatus}
                </span>
              </p>
              <p className="text-stone-700 mt-0.5">
                <span className="text-stone-400">Fulfillment Status:</span>{' '}
                <span className="font-semibold capitalize text-stone-900">{order.orderStatus}</span>
              </p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-stone-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold text-[11px]">
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3">Weight</th>
                  <th className="py-2.5 px-3 text-right">Price</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {order.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/50">
                    <td className="py-2.5 px-3 font-medium text-stone-900">
                      {item.productName}
                    </td>
                    <td className="py-2.5 px-3 text-stone-500">
                      {item.variantWeight}
                    </td>
                    <td className="py-2.5 px-3 text-right text-stone-700">
                      ₹{item.unitPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3 text-center font-semibold text-stone-800">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold text-stone-900">
                      ₹{item.totalPrice.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pricing Totals & Summary */}
          <div className="flex justify-end pt-2">
            <div className="w-64 space-y-1.5 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Items Subtotal:</span>
                <span className="font-medium text-stone-900">₹{order.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Coupon Discount {order.couponCode ? `(${order.couponCode})` : ''}:</span>
                  <span>-₹{order.discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping Fee:</span>
                <span className="font-medium text-stone-900">
                  {order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="border-t border-stone-200 pt-2 flex justify-between font-bold text-sm text-[#5B2113]">
                <span>Total Amount:</span>
                <span className="text-[#8C3A24]">₹{order.totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="border-t border-stone-100 pt-6 text-center text-[10px] text-stone-400 space-y-1">
            <p>Thank you for choosing Zaika Heritage. All masalas are small-batch roasted and sealed fresh for authentic aroma.</p>
            <p>For questions or assistance regarding your order, contact us with reference #{formatDisplayOrderId(order.id)}.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
