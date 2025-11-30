import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import { Save, Plus, Edit2, Trash2, Globe, Sparkles } from 'lucide-react';

interface MonthlySpecial {
  id: string;
  title: string;
  subtitle: string;
  discount_text: string;
  discount_subtext: string;
  valid_dates: string;
  description: string;
  terms: string;
  is_active: boolean;
  start_date: string;
  end_date: string;
  background_color: string;
  created_at: string;
}

export default function WebsiteSettingsPage() {
  const [specials, setSpecials] = useState<MonthlySpecial[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingSpecial, setEditingSpecial] = useState<MonthlySpecial | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    discount_text: '',
    discount_subtext: '',
    valid_dates: '',
    description: '',
    terms: '',
    is_active: false,
    start_date: '',
    end_date: '',
    background_color: '#dc2626',
  });

  useEffect(() => {
    fetchSpecials();
  }, []);

  const fetchSpecials = async () => {
    try {
      const { data, error } = await supabase
        .from('monthly_specials')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSpecials(data || []);
    } catch (error) {
      console.error('Error fetching specials:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (editingSpecial) {
        const { error } = await supabase
          .from('monthly_specials')
          .update(formData)
          .eq('id', editingSpecial.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('monthly_specials')
          .insert([{ ...formData, created_by: user?.id }]);

        if (error) throw error;
      }

      setShowModal(false);
      setEditingSpecial(null);
      resetForm();
      fetchSpecials();
    } catch (error: any) {
      alert(`Failed to save special: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (special: MonthlySpecial) => {
    setEditingSpecial(special);
    setFormData({
      title: special.title,
      subtitle: special.subtitle || '',
      discount_text: special.discount_text,
      discount_subtext: special.discount_subtext || '',
      valid_dates: special.valid_dates,
      description: special.description || '',
      terms: special.terms || '',
      is_active: special.is_active,
      start_date: special.start_date || '',
      end_date: special.end_date || '',
      background_color: special.background_color || '#dc2626',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this special?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('monthly_specials')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchSpecials();
    } catch (error: any) {
      alert(`Failed to delete special: ${error.message}`);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      if (!currentStatus) {
        await supabase
          .from('monthly_specials')
          .update({ is_active: false })
          .neq('id', id);
      }

      const { error } = await supabase
        .from('monthly_specials')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      fetchSpecials();
    } catch (error: any) {
      alert(`Failed to update special: ${error.message}`);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      subtitle: '',
      discount_text: '',
      discount_subtext: '',
      valid_dates: '',
      description: '',
      terms: '',
      is_active: false,
      start_date: '',
      end_date: '',
      background_color: '#dc2626',
    });
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingSpecial(null);
    resetForm();
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Website Settings</h1>
            <p className="text-gray-600 mt-1">Manage content displayed on your website</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Special
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-md mb-6">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-yellow-500" />
              Monthly Specials
            </h2>
            <p className="text-gray-600 mt-1">Create and manage promotional offers displayed on your homepage</p>
          </div>

          <div className="p-6">
            {specials.length === 0 ? (
              <div className="text-center py-12">
                <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No specials created yet</p>
                <p className="text-gray-400 mt-1">Create your first special to get started</p>
              </div>
            ) : (
              <div className="space-y-4">
                {specials.map((special) => (
                  <div
                    key={special.id}
                    className="border border-gray-200 rounded-lg p-6 hover:border-orange-300 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-gray-900">{special.title}</h3>
                          {special.is_active && (
                            <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        {special.subtitle && (
                          <p className="text-sm text-gray-600 mb-2">{special.subtitle}</p>
                        )}
                        <div className="flex items-center gap-4 mb-3">
                          <div className="bg-red-100 text-red-700 font-bold px-4 py-2 rounded-lg">
                            {special.discount_text}
                            {special.discount_subtext && (
                              <span className="block text-sm">{special.discount_subtext}</span>
                            )}
                          </div>
                          <div className="text-sm text-gray-600">
                            <p className="font-semibold">{special.valid_dates}</p>
                          </div>
                        </div>
                        {special.description && (
                          <p className="text-gray-700 mb-2">{special.description}</p>
                        )}
                        {special.terms && (
                          <p className="text-sm text-gray-500">{special.terms}</p>
                        )}
                        <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                          {special.start_date && special.end_date && (
                            <span>
                              {new Date(special.start_date).toLocaleDateString()} - {new Date(special.end_date).toLocaleDateString()}
                            </span>
                          )}
                          <div className="flex items-center gap-2">
                            <span>Color:</span>
                            <div
                              className="w-6 h-6 rounded border border-gray-300"
                              style={{ backgroundColor: special.background_color }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleToggleActive(special.id, special.is_active)}
                          className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                            special.is_active
                              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}
                        >
                          {special.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => handleEdit(special)}
                          className="text-blue-500 hover:text-blue-600 p-2"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(special.id)}
                          className="text-red-500 hover:text-red-600 p-2"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {editingSpecial ? 'Edit Monthly Special' : 'Create Monthly Special'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="End of Year Clean Up!"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="December Special"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Discount Text *
                    </label>
                    <input
                      type="text"
                      value={formData.discount_text}
                      onChange={(e) => setFormData({ ...formData, discount_text: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="10% OFF"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Discount Subtext
                    </label>
                    <input
                      type="text"
                      value={formData.discount_subtext}
                      onChange={(e) => setFormData({ ...formData, discount_subtext: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="All Haul Offs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Valid Dates Text *
                  </label>
                  <input
                    type="text"
                    value={formData.valid_dates}
                    onChange={(e) => setFormData({ ...formData, valid_dates: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Valid All Month Long - December 2024"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Describe the special offer..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Terms & Conditions
                  </label>
                  <textarea
                    value={formData.terms}
                    onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Mention this special when booking • Cannot be combined with other offers"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Background Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={formData.background_color}
                      onChange={(e) => setFormData({ ...formData, background_color: e.target.value })}
                      className="w-20 h-10 border border-gray-300 rounded-lg cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.background_color}
                      onChange={(e) => setFormData({ ...formData, background_color: e.target.value })}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Set as Active Special (will deactivate other specials)
                    </span>
                  </label>
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" />
                    {saving ? 'Saving...' : editingSpecial ? 'Update Special' : 'Create Special'}
                  </button>
                  <button
                    type="button"
                    onClick={handleModalClose}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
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
