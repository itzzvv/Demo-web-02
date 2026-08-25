import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Search, 
  Plus, 
  Filter, 
  Truck, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Edit, 
  Trash2, 
  RefreshCw, 
  AlertCircle, 
  Zap,
  Check,
  ShieldAlert
} from 'lucide-react';
import { 
  AdminDeliveryZoneRecord, 
  CreateDeliveryZoneInput, 
  UpdateDeliveryZoneInput, 
  DeliveryZoneMetrics 
} from '../../types';
import { 
  getAdminDeliveryZones, 
  createAdminDeliveryZone, 
  updateAdminDeliveryZone, 
  toggleAdminDeliveryZoneStatus, 
  deleteAdminDeliveryZone,
  calculateDeliveryZoneMetrics
} from '../../lib/db';
import { AdminDeliveryZoneModal } from './AdminDeliveryZoneModal';
import { useAdminReadOnly } from './AdminReadOnlyContext';

export const AdminDeliveryZones: React.FC = () => {
  const { isReadOnlyPreview, notifyReadOnlyAction } = useAdminReadOnly();
  const [zones, setZones] = useState<AdminDeliveryZoneRecord[]>([]);
  const [metrics, setMetrics] = useState<DeliveryZoneMetrics>({
    totalZones: 0,
    activeZones: 0,
    customFeeZones: 0,
    localExpressZones: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState<AdminDeliveryZoneRecord | null>(null);
  const [zoneToDelete, setZoneToDelete] = useState<AdminDeliveryZoneRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchZones = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAdminDeliveryZones({
        status: statusFilter,
        search: searchQuery,
      });
      setZones(data);
      setMetrics(calculateDeliveryZoneMetrics(data));
    } catch (err: any) {
      console.error('Error loading delivery zones:', err);
      setError(err?.message || 'Failed to load delivery zones.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchZones();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchZones();
  };

  const handleOpenAddModal = () => {
    setSelectedZone(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (zone: AdminDeliveryZoneRecord) => {
    setSelectedZone(zone);
    setIsModalOpen(true);
  };

  const handleSaveZone = async (input: CreateDeliveryZoneInput | UpdateDeliveryZoneInput): Promise<boolean> => {
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Saving delivery zone rules');
      return false;
    }
    try {
      if (selectedZone) {
        const res = await updateAdminDeliveryZone(selectedZone.id, input);
        if (!res.success) {
          throw new Error(res.error || 'Failed to update delivery zone.');
        }
        setSuccessMessage(`Delivery rule for PIN ${res.data?.pincode || selectedZone.pincode} updated successfully.`);
      } else {
        const res = await createAdminDeliveryZone(input as CreateDeliveryZoneInput);
        if (!res.success) {
          throw new Error(res.error || 'Failed to create delivery zone.');
        }
        setSuccessMessage(`Serviceable PIN ${res.data?.pincode} created successfully.`);
      }

      await fetchZones();
      setTimeout(() => setSuccessMessage(null), 4000);
      return true;
    } catch (err: any) {
      throw err;
    }
  };

  const handleToggleStatus = async (zone: AdminDeliveryZoneRecord) => {
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Updating delivery zone status');
      return;
    }
    try {
      const nextStatus = !zone.is_active;
      const res = await toggleAdminDeliveryZoneStatus(zone.id, nextStatus);
      if (!res.success) {
        throw new Error(res.error || 'Failed to update status.');
      }
      setSuccessMessage(`PIN ${zone.pincode} marked as ${nextStatus ? 'Serviceable (Active)' : 'Unserviceable (Inactive)'}.`);
      await fetchZones();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Error updating status.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!zoneToDelete) return;
    if (isReadOnlyPreview) {
      notifyReadOnlyAction('Deleting delivery zone rule');
      setZoneToDelete(null);
      return;
    }
    setIsDeleting(true);
    try {
      const res = await deleteAdminDeliveryZone(zoneToDelete.id);
      if (!res.success) {
        throw new Error(res.error || 'Failed to delete rule.');
      }
      setSuccessMessage(`PIN rule ${zoneToDelete.pincode} removed successfully.`);
      setZoneToDelete(null);
      await fetchZones();
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete rule.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 flex items-center gap-2.5">
            <Truck className="w-6 h-6 text-amber-600" />
            <span>Delivery Zones & PIN-Level Serviceability</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure serviceable postal codes, minimum/maximum transit days, and custom regional shipping fees
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Serviceable PIN</span>
        </button>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Total Rules</span>
            <MapPin className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">{metrics.totalZones}</p>
          <span className="text-[10px] text-slate-400">Postal codes registered</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Active & Serviceable</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-700">{metrics.activeZones}</p>
          <span className="text-[10px] text-slate-400">Live checkout enabled</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Local / Express</span>
            <Zap className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-amber-700">{metrics.localExpressZones}</p>
          <span className="text-[10px] text-slate-400">1-2 days quick dispatch</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-medium">Fee Overrides</span>
            <Truck className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-700">{metrics.customFeeZones}</p>
          <span className="text-[10px] text-slate-400">Custom regional shipping</span>
        </div>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-600 hover:text-emerald-800 cursor-pointer">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-600 hover:text-rose-800 cursor-pointer">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search PIN (e.g. 273209) or Zone name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-slate-900 placeholder-slate-400"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>

        {/* Status Filters */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg self-stretch sm:self-auto justify-center">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All PINs ({metrics.totalZones})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              statusFilter === 'active'
                ? 'bg-white text-emerald-700 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Serviceable ({metrics.activeZones})
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              statusFilter === 'inactive'
                ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Blocked / Inactive ({metrics.totalZones - metrics.activeZones})
          </button>
        </div>

        <button
          onClick={fetchZones}
          title="Refresh table"
          className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 text-amber-600 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Main Delivery Zones Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-amber-600" />
            <p className="text-xs">Loading delivery rules and PINs...</p>
          </div>
        ) : zones.length === 0 ? (
          <div className="p-12 text-center">
            <MapPin className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No delivery rules found</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              {searchQuery
                ? `No PIN code or zone matched "${searchQuery}".`
                : 'No delivery rules are registered yet. Click "Add Serviceable PIN" to create your first delivery zone.'}
            </p>
            <button
              onClick={handleOpenAddModal}
              className="mt-4 px-4 py-2 bg-amber-500 text-white text-xs font-bold rounded-xl hover:bg-amber-600 transition-colors cursor-pointer shadow-xs"
            >
              Add First PIN Rule
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  <th className="py-3 px-4">PIN Code</th>
                  <th className="py-3 px-4">Zone / Destination</th>
                  <th className="py-3 px-4">Transit Duration</th>
                  <th className="py-3 px-4">Shipping Fee</th>
                  <th className="py-3 px-4 text-center">Serviceable</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {zones.map((zone) => (
                  <tr
                    key={zone.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      !zone.is_active ? 'opacity-60 bg-slate-50/50' : ''
                    }`}
                  >
                    {/* PIN Code */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 tracking-wider">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-600" />
                        <span>{zone.pincode}</span>
                      </div>
                    </td>

                    {/* Zone Name */}
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">{zone.zone_name}</p>
                      {zone.zone_name.toLowerCase().includes('express') || zone.min_delivery_days <= 1 ? (
                        <span className="inline-block mt-0.5 px-2 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 text-[10px] rounded-md font-medium">
                          Local Express
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">Standard Transit</span>
                      )}
                    </td>

                    {/* Transit Days */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1 text-slate-700">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-medium">
                          {zone.min_delivery_days} – {zone.max_delivery_days} days
                        </span>
                      </div>
                    </td>

                    {/* Shipping Fee Override */}
                    <td className="py-3.5 px-4">
                      {zone.shipping_fee_override !== null ? (
                        zone.shipping_fee_override === 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px] border border-emerald-200">
                            Free (₹0)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-[11px] border border-blue-200">
                            ₹{zone.shipping_fee_override} (Override)
                          </span>
                        )
                      ) : (
                        <span className="text-slate-500 text-[11px]">
                          Default (₹60)
                        </span>
                      )}
                    </td>

                    {/* Active Serviceability Toggle */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => handleToggleStatus(zone)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                          zone.is_active
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                        }`}
                        title={zone.is_active ? 'Click to deactivate PIN' : 'Click to activate PIN'}
                      >
                        {zone.is_active ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span>Serviceable</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 text-slate-400" />
                            <span>Blocked</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEditModal(zone)}
                          className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit PIN Rule"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setZoneToDelete(zone)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete PIN Rule"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <AdminDeliveryZoneModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        zone={selectedZone}
        onSave={handleSaveZone}
      />

      {/* Delete Confirmation Modal */}
      {zoneToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-center text-slate-900">
              Delete PIN Rule?
            </h3>
            <p className="text-xs text-slate-500 text-center mt-1">
              Are you sure you want to remove PIN <strong>{zoneToDelete.pincode}</strong> ({zoneToDelete.zone_name})? Deliveries to this postal code will no longer be serviceable at checkout.
            </p>
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setZoneToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
