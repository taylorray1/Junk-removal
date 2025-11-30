import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import { Save, Plus, Edit2, Trash2, FileText, Copy } from 'lucide-react';

interface ContractTemplate {
  id: string;
  name: string;
  content: string;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
}

export default function ContractTemplatesPage() {
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ContractTemplate | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    content: '',
    is_default: false,
    is_active: true,
  });

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('contract_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTemplates(data || []);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (editingTemplate) {
        const { error } = await supabase
          .from('contract_templates')
          .update(formData)
          .eq('id', editingTemplate.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('contract_templates')
          .insert([{ ...formData, created_by: user?.id }]);

        if (error) throw error;
      }

      setShowModal(false);
      setEditingTemplate(null);
      resetForm();
      fetchTemplates();
    } catch (error: any) {
      alert(`Failed to save template: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (template: ContractTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      content: template.content,
      is_default: template.is_default,
      is_active: template.is_active,
    });
    setShowModal(true);
  };

  const handleDuplicate = (template: ContractTemplate) => {
    setFormData({
      name: `${template.name} (Copy)`,
      content: template.content,
      is_default: false,
      is_active: true,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('contract_templates')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchTemplates();
    } catch (error: any) {
      alert(`Failed to delete template: ${error.message}`);
    }
  };

  const handleToggleDefault = async (id: string, currentStatus: boolean) => {
    try {
      if (!currentStatus) {
        await supabase
          .from('contract_templates')
          .update({ is_default: false })
          .neq('id', id);
      }

      const { error } = await supabase
        .from('contract_templates')
        .update({ is_default: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      fetchTemplates();
    } catch (error: any) {
      alert(`Failed to update template: ${error.message}`);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      content: '',
      is_default: false,
      is_active: true,
    });
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingTemplate(null);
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
            <h1 className="text-3xl font-bold text-gray-900">Contract Templates</h1>
            <p className="text-gray-600 mt-1">Create and manage reusable contract templates</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Template
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">Available Placeholders:</h3>
          <div className="grid md:grid-cols-3 gap-2 text-sm text-blue-800">
            <div><code className="bg-blue-100 px-2 py-1 rounded">{'{customer_name}'}</code></div>
            <div><code className="bg-blue-100 px-2 py-1 rounded">{'{customer_email}'}</code></div>
            <div><code className="bg-blue-100 px-2 py-1 rounded">{'{customer_phone}'}</code></div>
            <div><code className="bg-blue-100 px-2 py-1 rounded">{'{customer_address}'}</code></div>
            <div><code className="bg-blue-100 px-2 py-1 rounded">{'{service_address}'}</code></div>
            <div><code className="bg-blue-100 px-2 py-1 rounded">{'{service_description}'}</code></div>
            <div><code className="bg-blue-100 px-2 py-1 rounded">{'{total_amount}'}</code></div>
            <div><code className="bg-blue-100 px-2 py-1 rounded">{'{contract_number}'}</code></div>
            <div><code className="bg-blue-100 px-2 py-1 rounded">{'{date}'}</code></div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md">
          {templates.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No templates created yet</p>
              <p className="text-gray-400 mt-1">Create your first contract template</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {templates.map((template) => (
                <div key={template.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{template.name}</h3>
                        {template.is_default && (
                          <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
                            DEFAULT
                          </span>
                        )}
                        {!template.is_active && (
                          <span className="bg-gray-100 text-gray-700 text-xs font-semibold px-3 py-1 rounded-full">
                            INACTIVE
                          </span>
                        )}
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4 mt-3">
                        <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono max-h-40 overflow-y-auto">
                          {template.content}
                        </pre>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleToggleDefault(template.id, template.is_default)}
                        className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                          template.is_default
                            ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {template.is_default ? 'Remove Default' : 'Set Default'}
                      </button>
                      <button
                        onClick={() => handleDuplicate(template)}
                        className="text-blue-500 hover:text-blue-600 p-2"
                        title="Duplicate"
                      >
                        <Copy className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleEdit(template)}
                        className="text-blue-500 hover:text-blue-600 p-2"
                        title="Edit"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(template.id)}
                        className="text-red-500 hover:text-red-600 p-2"
                        title="Delete"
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

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {editingTemplate ? 'Edit Contract Template' : 'Create Contract Template'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Standard Service Contract"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contract Content *
                  </label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    rows={20}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono text-sm"
                    placeholder="Enter your contract template here... Use placeholders like {customer_name}, {total_amount}, etc."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.is_default}
                      onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Set as Default Template
                    </span>
                  </label>

                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="w-4 h-4 text-orange-500 focus:ring-orange-500 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Active (available for selection)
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
                    {saving ? 'Saving...' : editingTemplate ? 'Update Template' : 'Create Template'}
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
