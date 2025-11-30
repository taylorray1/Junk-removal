import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Mail, Phone, MapPin, Tag, TrendingUp, Search, Plus, Download, X, Edit2, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';

interface Customer {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  address: string | null;
  customer_since: string;
  total_jobs: number;
  total_revenue: number;
  last_contact_date: string | null;
  source: string;
  tags: string[];
  marketing_consent: boolean;
  created_at: string;
}

interface EmailSubscriber {
  id: string;
  email: string;
  source_page: string | null;
  subscribed_at: string;
  confirmed: boolean;
  unsubscribed_at: string | null;
}

interface CombinedContact {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  address: string | null;
  source: string;
  tags: string[];
  type: 'customer' | 'subscriber';
  created_at: string;
  total_jobs?: number;
  total_revenue?: number;
  marketing_consent: boolean;
}

export default function CustomersPage() {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<CombinedContact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<CombinedContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'customer' | 'subscriber'>('all');
  const [allTags, setAllTags] = useState<string[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingContact, setEditingContact] = useState<CombinedContact | null>(null);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    source: 'manual',
    tags: '',
    notes: '',
    marketing_consent: true
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  useEffect(() => {
    filterContacts();
  }, [searchTerm, filterTag, filterType, contacts]);

  const fetchCustomers = async () => {
    try {
      const [customersRes, subscribersRes] = await Promise.all([
        supabase.from('customers').select('*').order('created_at', { ascending: false }),
        supabase.from('email_subscribers').select('*').order('subscribed_at', { ascending: false })
      ]);

      if (customersRes.error) throw customersRes.error;
      if (subscribersRes.error) throw subscribersRes.error;

      const customerContacts: CombinedContact[] = (customersRes.data || []).map(c => ({
        id: c.id,
        email: c.email,
        name: c.name,
        phone: c.phone,
        address: c.address,
        source: c.source,
        tags: c.tags || [],
        type: 'customer' as const,
        created_at: c.created_at,
        total_jobs: c.total_jobs,
        total_revenue: c.total_revenue,
        marketing_consent: c.marketing_consent,
      }));

      const subscriberContacts: CombinedContact[] = (subscribersRes.data || [])
        .filter(s => !s.unsubscribed_at)
        .map(s => ({
          id: s.id,
          email: s.email,
          name: null,
          phone: null,
          address: null,
          source: s.source_page || 'website',
          tags: ['subscriber'],
          type: 'subscriber' as const,
          created_at: s.subscribed_at,
          marketing_consent: true,
        }));

      const allContacts = [...customerContacts, ...subscriberContacts];
      setContacts(allContacts);

      const tags = new Set<string>();
      allContacts.forEach(contact => {
        contact.tags?.forEach((tag: string) => tags.add(tag));
      });
      setAllTags(Array.from(tags).sort());
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterContacts = () => {
    let filtered = contacts;

    if (filterType !== 'all') {
      filtered = filtered.filter(contact => contact.type === filterType);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(contact =>
        contact.name?.toLowerCase().includes(term) ||
        contact.email.toLowerCase().includes(term) ||
        contact.phone?.toLowerCase().includes(term) ||
        contact.address?.toLowerCase().includes(term)
      );
    }

    if (filterTag) {
      filtered = filtered.filter(contact =>
        contact.tags?.includes(filterTag)
      );
    }

    setFilteredContacts(filtered);
  };

  const totalRevenue = contacts.reduce((sum, c) => sum + Number(c.total_revenue || 0), 0);
  const totalJobs = contacts.reduce((sum, c) => sum + (c.total_jobs || 0), 0);
  const marketingOptIns = contacts.filter(c => c.marketing_consent).length;
  const totalCustomers = contacts.filter(c => c.type === 'customer').length;
  const totalSubscribers = contacts.filter(c => c.type === 'subscriber').length;

  const exportToCSV = () => {
    const headers = ['Type', 'Name', 'Email', 'Phone', 'Address', 'Since', 'Total Jobs', 'Total Revenue', 'Tags', 'Source'];
    const rows = filteredContacts.map(c => [
      c.type,
      c.name || '',
      c.email,
      c.phone || '',
      c.address || '',
      new Date(c.created_at).toLocaleDateString(),
      c.total_jobs || 0,
      c.total_revenue || 0,
      c.tags?.join('; ') || '',
      c.source
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const tagsArray = formData.tags
        ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
        : [];

      const { error } = await supabase.from('customers').insert([
        {
          name: formData.name || null,
          email: formData.email,
          phone: formData.phone || null,
          address: formData.address || null,
          source: formData.source,
          tags: tagsArray,
          notes: formData.notes || null,
          marketing_consent: formData.marketing_consent
        }
      ]);

      if (error) throw error;

      setShowCreateModal(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        source: 'manual',
        tags: '',
        notes: '',
        marketing_consent: true
      });
      await fetchCustomers();
    } catch (error: any) {
      alert(`Failed to create customer: ${error.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleEditClick = (contact: CombinedContact) => {
    if (contact.type !== 'customer') {
      alert('Only customers can be edited. Email subscribers are managed separately.');
      return;
    }
    setEditingContact(contact);
    setFormData({
      name: contact.name || '',
      email: contact.email,
      phone: contact.phone || '',
      address: contact.address || '',
      source: contact.source,
      tags: contact.tags?.join(', ') || '',
      notes: '',
      marketing_consent: contact.marketing_consent
    });
    setShowEditModal(true);
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContact) return;

    setSaving(true);

    try {
      const tagsArray = formData.tags
        ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
        : [];

      const { error } = await supabase
        .from('customers')
        .update({
          name: formData.name || null,
          email: formData.email,
          phone: formData.phone || null,
          address: formData.address || null,
          source: formData.source,
          tags: tagsArray,
          marketing_consent: formData.marketing_consent
        })
        .eq('id', editingContact.id);

      if (error) throw error;

      setShowEditModal(false);
      setEditingContact(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        source: 'manual',
        tags: '',
        notes: '',
        marketing_consent: true
      });
      await fetchCustomers();
    } catch (error: any) {
      alert(`Failed to update customer: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="text-xl text-gray-600">Loading customers...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Customer Management</h1>
              <p className="text-gray-600 mt-1">Manage your customer database and marketing lists</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Customer
              </button>
              <button
                onClick={exportToCSV}
                className="bg-gray-900 text-white px-6 py-3 rounded-lg hover:bg-gray-800 transition-colors inline-flex items-center gap-2"
              >
                <Download className="w-5 h-5" />
                Export to CSV
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-8 h-8 text-blue-600" />
                <div>
                  <div className="text-sm text-gray-600">Total Contacts</div>
                  <div className="text-2xl font-bold text-gray-900">{contacts.length}</div>
                  <div className="text-xs text-gray-500">{totalCustomers} customers, {totalSubscribers} leads</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-8 h-8 text-green-600" />
                <div>
                  <div className="text-sm text-gray-600">Total Revenue</div>
                  <div className="text-2xl font-bold text-gray-900">${totalRevenue.toFixed(2)}</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-2">
                <Tag className="w-8 h-8 text-purple-600" />
                <div>
                  <div className="text-sm text-gray-600">Total Jobs</div>
                  <div className="text-2xl font-bold text-gray-900">{totalJobs}</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-2">
                <Mail className="w-8 h-8 text-red-600" />
                <div>
                  <div className="text-sm text-gray-600">Marketing Opt-ins</div>
                  <div className="text-2xl font-bold text-gray-900">{marketingOptIns}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as 'all' | 'customer' | 'subscriber')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="all">All Contacts</option>
                  <option value="customer">Customers Only</option>
                  <option value="subscriber">Leads Only</option>
                </select>
              </div>

              <div>
                <select
                  value={filterTag}
                  onChange={(e) => setFilterTag(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="">All Tags</option>
                  {allTags.map(tag => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Info</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stats</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tags</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Marketing</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredContacts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      No contacts found. Email subscribers from your website and customers from quotes/contracts will appear here.
                    </td>
                  </tr>
                ) : (
                  filteredContacts.map((customer) => (
                    <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{customer.name || 'N/A'}</span>
                            <span className={`px-2 py-1 text-xs rounded-full ${customer.type === 'customer' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                              {customer.type === 'customer' ? 'Customer' : 'Lead'}
                            </span>
                          </div>
                          <div className="text-sm text-gray-500">Since {new Date(customer.created_at).toLocaleDateString()}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <a href={`mailto:${customer.email}`} className="text-blue-600 hover:underline">
                              {customer.email}
                            </a>
                          </div>
                          {customer.phone && (
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="w-4 h-4 text-gray-400" />
                              <a href={`tel:${customer.phone}`} className="text-gray-600 hover:underline">
                                {customer.phone}
                              </a>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {customer.type === 'customer' ? (
                          <div className="text-sm">
                            <div className="text-gray-900 font-medium">{customer.total_jobs || 0} jobs</div>
                            <div className="text-gray-600">${Number(customer.total_revenue || 0).toFixed(2)} revenue</div>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-400">No jobs yet</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {customer.tags?.length > 0 ? (
                            customer.tags.map((tag, idx) => (
                              <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                {tag}
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-400 text-sm">No tags</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full capitalize">
                          {customer.source}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {customer.marketing_consent ? (
                          <span className="text-green-600 text-sm font-medium">Opted In</span>
                        ) : (
                          <span className="text-gray-400 text-sm">Opted Out</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {customer.type === 'customer' && (
                          <button
                            onClick={() => handleEditClick(customer)}
                            className="text-blue-500 hover:text-blue-600 p-2 rounded hover:bg-blue-50 transition-colors"
                            title="Edit Customer"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Add New Customer</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleCreateCustomer} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="john@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="555-1234"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Source
                    </label>
                    <select
                      value={formData.source}
                      onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    >
                      <option value="manual">Manual Entry</option>
                      <option value="website">Website</option>
                      <option value="referral">Referral</option>
                      <option value="social_media">Social Media</option>
                      <option value="phone">Phone</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="123 Main St, City, State 12345"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="vip, repeat, commercial (comma-separated)"
                  />
                  <p className="text-sm text-gray-500 mt-1">Separate multiple tags with commas</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Additional notes about this customer..."
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="marketing_consent"
                    checked={formData.marketing_consent}
                    onChange={(e) => setFormData({ ...formData, marketing_consent: e.target.checked })}
                    className="w-4 h-4 text-orange-500 border-gray-300 rounded focus:ring-orange-500"
                  />
                  <label htmlFor="marketing_consent" className="text-sm text-gray-700">
                    Customer has opted in to marketing emails
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {creating ? 'Creating...' : 'Create Customer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showEditModal && editingContact && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">Edit Customer</h2>
              </div>

              <form onSubmit={handleUpdateCustomer} className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Source
                    </label>
                    <select
                      value={formData.source}
                      onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    >
                      <option value="website">Website</option>
                      <option value="referral">Referral</option>
                      <option value="phone">Phone</option>
                      <option value="email">Email</option>
                      <option value="manual">Manual</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    placeholder="vip, repeat, commercial"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.marketing_consent}
                      onChange={(e) => setFormData({ ...formData, marketing_consent: e.target.checked })}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Marketing Consent</span>
                  </label>
                </div>

                <div className="flex gap-3 justify-end pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingContact(null);
                    }}
                    className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
