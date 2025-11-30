import { useState, useEffect } from 'react';
import { Mail, Send, Users, Eye, MousePointer, Plus, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface EmailCampaign {
  id: string;
  name: string;
  subject: string;
  content: string;
  status: string;
  target_tags: string[];
  scheduled_at: string | null;
  sent_at: string | null;
  recipient_count: number;
  open_count: number;
  click_count: number;
  created_at: string;
}

interface Customer {
  id: string;
  email: string;
  name: string;
  tags: string[];
  marketing_consent: boolean;
}

export default function EmailMarketingPage() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [allTags, setAllTags] = useState<string[]>([]);
  const [sendingCampaignId, setSendingCampaignId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    content: '',
    target_tags: [] as string[],
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [campaignsRes, customersRes, subscribersRes] = await Promise.all([
        supabase.from('email_campaigns').select('*').order('created_at', { ascending: false }),
        supabase.from('customers').select('id, email, name, tags, marketing_consent').eq('marketing_consent', true),
        supabase.from('email_subscribers').select('id, email').is('unsubscribed_at', null)
      ]);

      if (campaignsRes.error) throw campaignsRes.error;
      if (customersRes.error) throw customersRes.error;
      if (subscribersRes.error) throw subscribersRes.error;

      setCampaigns(campaignsRes.data || []);

      const customerEmails = new Set((customersRes.data || []).map(c => c.email));
      const uniqueSubscribers = (subscribersRes.data || [])
        .filter(s => !customerEmails.has(s.email))
        .map(s => ({
          id: s.id,
          email: s.email,
          name: 'Subscriber',
          tags: ['subscriber'],
          marketing_consent: true
        }));

      const allRecipients = [...(customersRes.data || []), ...uniqueSubscribers];
      setCustomers(allRecipients);

      const tags = new Set<string>();
      allRecipients.forEach(customer => {
        customer.tags?.forEach((tag: string) => tags.add(tag));
      });
      setAllTags(Array.from(tags).sort());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data: { user } } = await supabase.auth.getUser();

      const targetedCustomers = formData.target_tags.length === 0
        ? customers
        : customers.filter(c =>
            formData.target_tags.some(tag => c.tags?.includes(tag))
          );

      const { error } = await supabase.from('email_campaigns').insert({
        name: formData.name,
        subject: formData.subject,
        content: formData.content,
        target_tags: formData.target_tags,
        recipient_count: targetedCustomers.length,
        status: 'draft',
        created_by: user?.id,
      });

      if (error) throw error;

      alert(`Campaign created! ${targetedCustomers.length} recipients targeted.`);
      setShowCreateForm(false);
      setFormData({ name: '', subject: '', content: '', target_tags: [] });
      fetchData();
    } catch (error) {
      console.error('Error creating campaign:', error);
      alert('Failed to create campaign');
    }
  };

  const toggleTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      target_tags: prev.target_tags.includes(tag)
        ? prev.target_tags.filter(t => t !== tag)
        : [...prev.target_tags, tag]
    }));
  };

  const getTargetedCount = () => {
    if (formData.target_tags.length === 0) return customers.length;
    return customers.filter(c =>
      formData.target_tags.some(tag => c.tags?.includes(tag))
    ).length;
  };

  const sendCampaign = async (campaignId: string) => {
    if (!confirm('Are you sure you want to send this campaign? This action cannot be undone.')) {
      return;
    }

    setSendingCampaignId(campaignId);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-email-campaign`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ campaignId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send campaign');
      }

      alert(`Campaign sent successfully!\n\nSent: ${result.successCount}\nFailed: ${result.failureCount}`);
      fetchData();
    } catch (error) {
      console.error('Error sending campaign:', error);
      alert(`Failed to send campaign: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSendingCampaignId(null);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="text-xl text-gray-600">Loading campaigns...</div>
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
              <h1 className="text-3xl font-bold text-gray-900">Email Marketing</h1>
              <p className="text-gray-600 mt-1">Create and manage email campaigns</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/admin/quote-followups')}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors inline-flex items-center gap-2"
              >
                <Zap className="w-5 h-5" />
                Quote Follow-ups
              </button>
              <button
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                New Campaign
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-2">
                <Mail className="w-8 h-8 text-blue-600" />
                <div>
                  <div className="text-sm text-gray-600">Total Campaigns</div>
                  <div className="text-2xl font-bold text-gray-900">{campaigns.length}</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-8 h-8 text-green-600" />
                <div>
                  <div className="text-sm text-gray-600">Subscribers</div>
                  <div className="text-2xl font-bold text-gray-900">{customers.length}</div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-2">
                <Send className="w-8 h-8 text-purple-600" />
                <div>
                  <div className="text-sm text-gray-600">Sent</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {campaigns.filter(c => c.status === 'sent').length}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3 mb-2">
                <Eye className="w-8 h-8 text-orange-600" />
                <div>
                  <div className="text-sm text-gray-600">Total Opens</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {campaigns.reduce((sum, c) => sum + c.open_count, 0)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {showCreateForm && (
          <div className="bg-white rounded-lg shadow p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Campaign</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Campaign Name (Internal)
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="e.g., Spring Cleaning Special 2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Subject Line
                </label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="🎉 20% Off Junk Removal This Month!"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Content
                </label>
                <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                  <ReactQuill
                    theme="snow"
                    value={formData.content}
                    onChange={(content) => setFormData({ ...formData, content })}
                    modules={{
                      toolbar: [
                        [{ 'header': [1, 2, 3, false] }],
                        ['bold', 'italic', 'underline', 'strike'],
                        [{ 'color': [] }, { 'background': [] }],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        [{ 'align': [] }],
                        ['link', 'image'],
                        ['clean']
                      ]
                    }}
                    className="min-h-[300px]"
                    placeholder="Hi {name}, Spring is here and it's time to declutter! We're offering 20% off all junk removal services this month..."
                  />
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Tip: Use {'{name}'} to personalize with customer names. The editor supports rich text formatting, colors, and images.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Audience
                </label>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {allTags.length > 0 ? (
                      allTags.map(tag => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            formData.target_tags.includes(tag)
                              ? 'bg-red-600 text-white'
                              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'
                          }`}
                        >
                          {tag}
                        </button>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No tags available yet. Add tags to customers first.</p>
                    )}
                  </div>
                  <div className="bg-white p-3 rounded border border-gray-200">
                    <div className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-gray-600" />
                      <span className="text-gray-900 font-medium">
                        {getTargetedCount()} recipients
                      </span>
                      <span className="text-gray-500 text-sm">
                        {formData.target_tags.length === 0 ? '(All customers)' : `(Tagged: ${formData.target_tags.join(', ')})`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  className="bg-red-600 text-white px-8 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Create Campaign
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="bg-gray-200 text-gray-700 px-8 py-3 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Campaign History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recipients</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {campaigns.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      No campaigns yet. Create your first campaign to start marketing!
                    </td>
                  </tr>
                ) : (
                  campaigns.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-gray-900">{campaign.name}</div>
                          <div className="text-sm text-gray-500">{campaign.subject}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          campaign.status === 'sent' ? 'bg-green-100 text-green-800' :
                          campaign.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                          campaign.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {campaign.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-900">{campaign.recipient_count}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {campaign.status === 'sent' ? (
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center gap-2">
                              <Eye className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-600">{campaign.open_count} opens</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MousePointer className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-600">{campaign.click_count} clicks</span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">Not sent yet</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(campaign.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        {campaign.status === 'draft' && (
                          <button
                            onClick={() => sendCampaign(campaign.id)}
                            disabled={sendingCampaignId === campaign.id}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2 text-sm font-medium"
                          >
                            <Send className="w-4 h-4" />
                            {sendingCampaignId === campaign.id ? 'Sending...' : 'Send Now'}
                          </button>
                        )}
                        {campaign.status === 'sent' && (
                          <span className="text-green-600 text-sm font-medium">Sent</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-blue-900 mb-2">📧 Email Marketing Setup</h3>
          <p className="text-blue-800 mb-4">
            To send emails, you need to add your Resend API key to Supabase:
          </p>
          <ol className="text-blue-800 text-sm list-decimal list-inside space-y-2">
            <li>Sign up for a free account at <a href="https://resend.com" target="_blank" rel="noopener noreferrer" className="underline font-medium">resend.com</a> (free tier: 3,000 emails/month)</li>
            <li>Get your API key from the Resend dashboard</li>
            <li>Go to your Supabase project settings → Edge Functions → Add Secret</li>
            <li>Add a secret named <code className="bg-blue-100 px-2 py-1 rounded">RESEND_API_KEY</code> with your API key</li>
            <li>You also need to verify your domain in Resend to send from noreply@parkercountyjunkpros.co</li>
          </ol>
        </div>
      </div>
    </AdminLayout>
  );
}
