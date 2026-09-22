import React, { useState, useEffect } from 'react';
import { Search, Plus, Building, MapPin, DollarSign, ChevronRight, Edit, Power } from 'lucide-react';
import { listProperties, deactivateProperty, updateProperty } from '../data/db';

export default function PropertiesView({
  onSelectProperty,
  onOpenNewProperty,
  onEditProperty,
  lang = 'en',
  currentUser
}) {
  const isUrdu = lang === 'ur';

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchProperties = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listProperties();
      setProperties(data || []);
    } catch (err) {
      setError(err.message || 'Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleToggleStatus = async (prop, e) => {
    e.stopPropagation();
    try {
      if (prop.status === 'active') {
        await deactivateProperty(prop.id);
      } else {
        await updateProperty(prop.id, { status: 'active' });
      }
      fetchProperties();
    } catch (err) {
      alert(err.message || 'Failed to change property status');
    }
  };

  const filteredProperties = properties.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchTitle = (p.title || '').toLowerCase().includes(q);
    const matchCode = (p.code || '').toLowerCase().includes(q);
    const matchType = (p.propertyType || '').toLowerCase().includes(q);
    const matchLocation = (p.location || '').toLowerCase().includes(q);
    const matchSite = (p.siteName || '').toLowerCase().includes(q);
    return matchTitle || matchCode || matchType || matchLocation || matchSite;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-erp-border pb-4">
        <div>
          <h1 className={`text-xl sm:text-2xl font-bold text-ink tracking-tight ${isUrdu ? 'urdu-font text-2xl' : ''}`}>
            {isUrdu ? "پراپرٹیز ڈائریکٹری" : "Properties Register"}
          </h1>
          <p className="text-xs text-ink-muted mt-0.5">
            {isUrdu ? "پلاٹس، کمرشل و رہائشی عمارتیں اور ملکیتی جائیداد" : "Manage real estate assets: plots, commercial plazas, residential projects & land"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {currentUser?.role === 'admin' && (
            <button
              onClick={onOpenNewProperty}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-registry text-white rounded-md font-bold text-xs hover:bg-registry-hover transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? "+ نئی پراپرٹی" : "+ Add Property"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-ink-light" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isUrdu ? "پراپرٹی کا نام، کوڈ، یا قسم تلاش کریں..." : "Search by title, code, type, location..."}
            className="w-full pl-9 pr-3 py-1.5 bg-surface border border-erp-border rounded-md text-ink text-xs focus:outline-none focus:border-registry shadow-xs"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1 bg-surface border border-erp-border rounded-md p-1">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 text-xs font-semibold rounded ${
              statusFilter === 'all' ? 'bg-registry text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            All ({properties.length})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1 text-xs font-semibold rounded ${
              statusFilter === 'active' ? 'bg-emerald-600 text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Active ({properties.filter(p => p.status === 'active').length})
          </button>
          <button
            onClick={() => setStatusFilter('inactive')}
            className={`px-3 py-1 text-xs font-semibold rounded ${
              statusFilter === 'inactive' ? 'bg-gray-600 text-white' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Inactive ({properties.filter(p => p.status === 'inactive').length})
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md">
          {error}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border text-xs">
          Loading properties...
        </div>
      ) : filteredProperties.length === 0 ? (
        <div className="p-8 text-center text-ink-muted bg-surface rounded-erp border border-erp-border italic text-xs">
          No properties found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProperties.map((prop) => (
            <div
              key={prop.id}
              onClick={() => onSelectProperty(prop.id)}
              className="bg-surface rounded-erp border border-erp-border hover:border-registry p-4 cursor-pointer shadow-erp hover:shadow-erp-hover transition-all flex flex-col justify-between gap-3 group"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-workspace border border-erp-border text-ink-muted">
                      {prop.code}
                    </span>
                    <h2 className="text-base font-bold text-ink group-hover:text-registry transition-colors">
                      {prop.title}
                    </h2>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      prop.status === 'active' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200' : 'bg-gray-500/10 text-gray-500 border border-gray-200'
                    }`}>
                      {prop.status}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted mt-1 flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-gray-400" />
                    <span className="font-semibold text-ink-light">{prop.propertyType}</span>
                    {prop.siteName && <span>• Site: <strong>{prop.siteName}</strong></span>}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {currentUser?.role === 'admin' && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditProperty(prop);
                        }}
                        className="p-1.5 text-ink-muted hover:text-registry hover:bg-concrete rounded transition-colors"
                        title="Edit Property"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleToggleStatus(prop, e)}
                        className="p-1.5 text-ink-muted hover:text-red-500 hover:bg-concrete rounded transition-colors"
                        title={prop.status === 'active' ? 'Deactivate Property' : 'Reactivate Property'}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {prop.location && (
                <p className="text-xs text-ink-muted flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{prop.location}</span>
                </p>
              )}

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-erp-border text-xs">
                <div>
                  <span className="text-[10px] text-ink-muted uppercase block font-semibold">Estimated Value</span>
                  <span className="font-bold text-ink text-sm">
                    {prop.totalValue ? `Rs. ${Number(prop.totalValue).toLocaleString()}` : '-'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-muted uppercase block font-semibold">Documents Attached</span>
                  <span className="font-bold text-registry text-sm">
                    {prop.documentsCount || 0} files
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-ink-light pt-1">
                <span className="truncate">{prop.description || 'Property asset'}</span>
                <span className="flex items-center gap-1 font-semibold text-registry group-hover:translate-x-0.5 transition-transform shrink-0">
                  View Details <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
