import { useState, useEffect } from 'react';
import { Clock, Mail, Edit2, Save, X, Plus, Play, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface FollowUpRule {
  id: string;
  name: string;
  description: string;
  trigger_hours: number;
  email_subject: string;
  email_content: string;
  is_active: boolean;
  priority: number;
  created_at: string;
}

interface FollowUpStats {
  total_sent: number;
  total_pending: number;
  delivery_rate: number;
}

export default function QuoteFollowUpsPage() {
  const [rules, setRules] = useState<FollowUpRule[]>([]);
  const [stats, setStats] = useState<FollowUpStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRule, setEditingRule] = useState<FollowUpRule | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    trigger_hours: 24,
    email_subject: '',
    email_content: '',
    is_active: true,
    priority: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rulesRes, statsRes] = await Promise.all([
        supabase.from('quote_follow_up_rules').select('*').order('priority'),
        supabase.from('quote_follow_ups').select('id, email_status'),
      ]);

      if (rulesRes.error) throw rulesRes.error;
      setRules(rulesRes.data || []);

      if (statsRes.data) {
        const totalSent = statsRes.data.length;
        const delivered = statsRes.data.filter(f => f.email_status === 'delivered').length;
        const deliveryRate = totalSent > 0 ? (delivered / totalSent) * 100 : 0;

        const { data: quotesData } = await supabase
          .from('quotes')
          .select('id')
          .eq('status', 'sent')
          .not('sent_at', 'is', null);

        setStats({
          total_sent: totalSent,
          total_pending: quotesData?.length || 0,
          delivery_rate: deliveryRate,
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('quote_follow_up_rules').insert([formData]);
      if (error) throw error;

      setShowCreateModal(false);
      resetForm();
      await fetchData();
    } catch (error: any) {
      alert(`Failed to create rule: ${error.message}`);
    }
  };

  const handleUpdateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRule) return;

    try {
      const { error } = await supabase
        .from('quote_follow_up_rules')
        .update(formData)
        .eq('id', editingRule.id);

      if (error) throw error;

      setEditingRule(null);
      resetForm();
      await fetchData();
    } catch (error: any) {
      alert(`Failed to update rule: ${error.message}`);
    }
  };

  const handleEdit = (rule: FollowUpRule) => {
    setEditingRule(rule);
    setFormData({
      name: rule.name,
      description: rule.description,
      trigger_hours: rule.trigger_hours,
      email_subject: rule.email_subject,
      email_content: rule.email_content,
      is_active: rule.is_active,
      priority: rule.priority,
    });
  };

  const toggleActive = async (rule: FollowUpRule) => {
    try {
      const { error } = await supabase
        .from('quote_follow_up_rules')
        .update({ is_active: !rule.is_active })
        .eq('id', rule.id);

      if (error) throw error;
      await fetchData();
    } catch (error: any) {
      alert(`Failed to toggle rule: ${error.message}`);
    }
  };

  const processFollowUps = async () => {
    setProcessing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/process-quote-followups`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to process follow-ups');
      }

      alert(`Follow-ups processed!\n\nSent: ${result.totalSent}\nFailed: ${result.totalFailed}`);
      await fetchData();
    } catch (error) {
      console.error('Error processing follow-ups:', error);
      alert(`Failed to process follow-ups: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setProcessing(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      trigger_hours: 24,
      email_subject: '',
      email_content: '',
      is_active: true,
      priority: 0,
    });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="text-xl text-gray-600">Loading follow-up rules...</div>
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
              <h1 className="text-3xl font-bold text-gray-900">Quote Follow-up Automation</h1>
              <p className="text-gray-600 mt-1">Automatically follow up with customers who haven't accepted their quotes</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={processFollowUps}
                disabled={processing}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play className="w-5 h-5" />
                {processing ? 'Processing...' : 'Run Now'}
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                New Rule
              </button>
            </div>
          </div>

          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Mail className="w-8 h-8 text-blue-600" />
                  <div>
                    <div className="text-sm text-gray-600">Total Sent</div>
                    <div className="text-2xl font-bold text-gray-900">{stats.total_sent}</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="w-8 h-8 text-orange-600" />
                  <div>
                    <div className="text-sm text-gray-600">Pending Quotes</div>
                    <div className="text-2xl font-bold text-gray-900">{stats.total_pending}</div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                  <div>
                    <div className="text-sm text-gray-600">Delivery Rate</div>
                    <div className="text-2xl font-bold text-gray-900">{stats.delivery_rate.toFixed(1)}%</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Follow-up Rules</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {rules.length === 0 ? (
              <div className="px-6 py-12 text-center text-gray-500">
                No follow-up rules yet. Create your first rule to start automating follow-ups!
              </div>
            ) : (
              rules.map((rule) => (
                <div key={rule.id} className="px-6 py-6 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{rule.name}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          rule.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {rule.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3">{rule.description}</p>
                      <div className="flex items-center gap-6 text-sm">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">
                            Triggers {rule.trigger_hours} hours after quote sent
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">Priority: {rule.priority}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleActive(rule)}
                        className={`p-2 rounded hover:bg-gray-100 transition-colors ${
                          rule.is_active ? 'text-green-600' : 'text-gray-400'
                        }`}
                        title={rule.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {rule.is_active ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                      </button>
                      <button
                        onClick={() => handleEdit(rule)}
                        className="text-blue-500 hover:text-blue-600 p-2 rounded hover:bg-blue-50 transition-colors"
                        title="Edit Rule"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-blue-900 mb-2">🤖 Automation Setup</h3>
          <p className="text-blue-800 mb-4">
            To run follow-ups automatically, you'll need to set up a cron job or scheduled task:
          </p>
          <div className="bg-white rounded p-4 font-mono text-sm text-gray-800">
            curl -X POST "{import.meta.env.VITE_SUPABASE_URL}/functions/v1/process-quote-followups" \<br/>
            &nbsp;&nbsp;-H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY"
          </div>
          <p className="text-blue-800 mt-4 text-sm">
            <strong>Recommended schedule:</strong> Run this every hour to ensure timely follow-ups.
            You can use services like GitHub Actions, Vercel Cron, or any cron job service.
          </p>
        </div>

        {(showCreateModal || editingRule) && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingRule ? 'Edit Follow-up Rule' : 'Create New Follow-up Rule'}
                </h2>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingRule(null);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={editingRule ? handleUpdateRule : handleCreateRule} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rule Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="24 Hour Follow-up"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Trigger After (hours) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.trigger_hours}
                      onChange={(e) => setFormData({ ...formData, trigger_hours: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="What does this rule do?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.email_subject}
                    onChange={(e) => setFormData({ ...formData, email_subject: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Following up on your quote"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Available variables: {'{customer_name}'}, {'{quote_number}'}, {'{total_amount}'}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Content <span className="text-red-500">*</span>
                  </label>
                  <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                    <ReactQuill
                      theme="snow"
                      value={formData.email_content}
                      onChange={(content) => setFormData({ ...formData, email_content: content })}
                      modules={{
                        toolbar: [
                          [{ 'header': [1, 2, 3, false] }],
                          ['bold', 'italic', 'underline'],
                          [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                          ['link'],
                          ['clean']
                        ]
                      }}
                      className="min-h-[300px]"
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    Available variables: {'{customer_name}'}, {'{quote_number}'}, {'{total_amount}'}, {'{quote_link}'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priority
                    </label>
                    <input
                      type="number"
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                    <p className="text-xs text-gray-500 mt-1">Lower numbers run first</p>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 mt-8">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        className="w-4 h-4 text-orange-500 focus:ring-orange-500 rounded"
                      />
                      <span className="text-sm font-medium text-gray-700">Active</span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setEditingRule(null);
                      resetForm();
                    }}
                    className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors inline-flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {editingRule ? 'Save Changes' : 'Create Rule'}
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
