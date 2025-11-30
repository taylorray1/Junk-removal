import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import { ArrowLeft, Copy, CheckCheck, Edit, Trash2, FileText, Send } from 'lucide-react';

interface Contract {
  id: string;
  contract_number: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  service_type: string;
  job_description: string;
  job_date: string | null;
  job_time: string | null;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  deposit_amount: number;
  terms_conditions: string;
  admin_notes: string;
  contract_token: string;
  created_at: string;
  signed_at: string | null;
  converted_from_quote_id: string | null;
  invoice_number: string | null;
  invoice_sent_at: string | null;
  payment_method: string | null;
  payment_notes: string | null;
  paid_at: string | null;
}

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface Signature {
  signature_data: string;
  signed_at: string;
}

export default function ContractDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [contract, setContract] = useState<Contract | null>(null);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [signature, setSignature] = useState<Signature | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [sending, setSending] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    if (id) {
      fetchContract();
    }
  }, [id]);

  const fetchContract = async () => {
    const { data: contractData, error: contractError } = await supabase
      .from('contracts')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (contractError || !contractData) {
      setLoading(false);
      return;
    }

    setContract(contractData);
    setNewStatus(contractData.status);

    const { data: lineItemsData } = await supabase
      .from('contract_line_items')
      .select('*')
      .eq('contract_id', contractData.id)
      .order('sort_order');

    if (lineItemsData) {
      setLineItems(lineItemsData);
    }

    const { data: signatureData } = await supabase
      .from('contract_signatures')
      .select('*')
      .eq('contract_id', contractData.id)
      .maybeSingle();

    if (signatureData) {
      setSignature(signatureData);
    }

    setLoading(false);
  };

  const copyContractLink = () => {
    if (!contract) return;
    const url = `${window.location.origin}/contract/${contract.contract_token}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const resendContract = async () => {
    if (!contract) return;
    if (!confirm(`Resend contract to ${contract.customer_email}?`)) return;

    setSending(true);
    try {
      const { error } = await supabase
        .from('contracts')
        .update({
          sent_at: new Date().toISOString(),
          status: 'sent'
        })
        .eq('id', contract.id);

      if (error) throw error;

      alert('Contract resent successfully! The customer will receive an email with the contract link.');
      await fetchContract();
    } catch (error: any) {
      alert(`Failed to resend contract: ${error.message}`);
    } finally {
      setSending(false);
    }
  };

  const updateStatus = async () => {
    if (!contract || newStatus === contract.status) return;

    const updates: any = { status: newStatus };

    if (newStatus === 'completed' && !contract.completed_at) {
      updates.completed_at = new Date().toISOString();
    }
    if (newStatus === 'paid' && !contract.paid_at) {
      updates.paid_at = new Date().toISOString();
    }

    await supabase
      .from('contracts')
      .update(updates)
      .eq('id', contract.id);

    await fetchContract();
  };

  const deleteContract = async () => {
    if (!contract) return;
    if (!confirm('Are you sure you want to delete this contract? This action cannot be undone.')) return;

    await supabase.from('contracts').delete().eq('id', contract.id);
    navigate('/admin/dashboard');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-700';
      case 'sent': return 'bg-blue-100 text-blue-700';
      case 'signed': return 'bg-green-100 text-green-700';
      case 'in_progress': return 'bg-yellow-100 text-yellow-700';
      case 'completed': return 'bg-purple-100 text-purple-700';
      case 'paid': return 'bg-emerald-100 text-emerald-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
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

  if (!contract) {
    return (
      <AdminLayout>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Contract Not Found</h2>
            <Link to="/admin/dashboard" className="text-orange-500 hover:text-orange-600 font-semibold">
              Return to Dashboard
            </Link>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-semibold mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </Link>

        <div className="bg-white rounded-xl shadow-md p-8 mb-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Contract Details</h1>
              <p className="text-gray-600">Contract #{contract.contract_number}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={deleteContract}
                className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete Contract"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {contract.converted_from_quote_id && (
            <div className="mb-6 bg-purple-50 border border-purple-200 rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-900">Converted from Quote</p>
                <p className="text-sm text-purple-700">This contract was created from an accepted quote</p>
              </div>
              <Link
                to={`/admin/quotes/${contract.converted_from_quote_id}`}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                View Quote
              </Link>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contract Status
              </label>
              <div className="flex gap-2">
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="signed">Signed</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="paid">Paid</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                {newStatus !== contract.status && (
                  <button
                    onClick={updateStatus}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors"
                  >
                    Update
                  </button>
                )}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customer Contract Link
              </label>
              <div className="space-y-2">
                <button
                  onClick={copyContractLink}
                  className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {copiedLink ? (
                    <>
                      <CheckCheck className="w-5 h-5" />
                      Link Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-5 h-5" />
                      Copy Customer Link
                    </>
                  )}
                </button>
                <button
                  onClick={resendContract}
                  disabled={sending}
                  className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                  {sending ? 'Sending...' : 'Resend to Customer'}
                </button>
              </div>
            </div>
          </div>

          {(contract.invoice_number || contract.payment_method || contract.paid_at) && (
            <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-bold text-green-900 mb-3">Invoice & Payment Information</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {contract.invoice_number && (
                  <div>
                    <p className="text-sm text-green-700">Invoice Number</p>
                    <p className="font-semibold text-green-900">{contract.invoice_number}</p>
                  </div>
                )}
                {contract.payment_method && (
                  <div>
                    <p className="text-sm text-green-700">Payment Method</p>
                    <p className="font-semibold text-green-900 capitalize">{contract.payment_method.replace('_', ' ')}</p>
                  </div>
                )}
                {contract.paid_at && (
                  <div>
                    <p className="text-sm text-green-700">Paid On</p>
                    <p className="font-semibold text-green-900">{formatDate(contract.paid_at)}</p>
                  </div>
                )}
              </div>
              {contract.payment_notes && (
                <div className="mt-3">
                  <p className="text-sm text-green-700">Payment Notes</p>
                  <p className="text-green-900">{contract.payment_notes}</p>
                </div>
              )}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Customer Information</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm text-gray-600">Name</dt>
                  <dd className="font-semibold text-gray-900">{contract.customer_name}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Email</dt>
                  <dd className="font-semibold text-gray-900">{contract.customer_email}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Phone</dt>
                  <dd className="font-semibold text-gray-900">{contract.customer_phone}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Service Address</dt>
                  <dd className="font-semibold text-gray-900">{contract.customer_address}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-4">Job Details</h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm text-gray-600">Service Type</dt>
                  <dd className="font-semibold text-gray-900 capitalize">{contract.service_type.replace('_', ' ')}</dd>
                </div>
                {contract.job_date && (
                  <div>
                    <dt className="text-sm text-gray-600">Scheduled Date/Time</dt>
                    <dd className="font-semibold text-gray-900">
                      {formatDate(contract.job_date)}
                      {contract.job_time && ` at ${contract.job_time}`}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm text-gray-600">Description</dt>
                  <dd className="font-semibold text-gray-900">{contract.job_description}</dd>
                </div>
                <div>
                  <dt className="text-sm text-gray-600">Created</dt>
                  <dd className="font-semibold text-gray-900">{formatDate(contract.created_at)}</dd>
                </div>
                {contract.signed_at && (
                  <div>
                    <dt className="text-sm text-gray-600">Signed</dt>
                    <dd className="font-semibold text-gray-900">{formatDate(contract.signed_at)}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {lineItems.length > 0 && (
            <div className="mb-8">
              <h3 className="font-bold text-gray-900 mb-4">Line Items</h3>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-700">Qty</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-700">Price</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-700">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((item) => (
                      <tr key={item.id} className="border-t border-gray-200">
                        <td className="py-3 px-4">{item.description}</td>
                        <td className="py-3 px-4 text-center">{item.quantity}</td>
                        <td className="py-3 px-4 text-right">${Number(item.unit_price).toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-semibold">${Number(item.total_price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 max-w-md ml-auto space-y-2">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal:</span>
                  <span className="font-semibold">${Number(contract.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax ({contract.tax_rate}%):</span>
                  <span className="font-semibold">${Number(contract.tax_amount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-2xl font-bold text-gray-900 border-t-2 border-gray-300 pt-2">
                  <span>Total:</span>
                  <span>${Number(contract.total_amount).toFixed(2)}</span>
                </div>
                {contract.deposit_amount > 0 && (
                  <div className="flex justify-between text-gray-700 pt-2">
                    <span>Deposit:</span>
                    <span className="font-semibold">${Number(contract.deposit_amount).toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {signature && (
            <div className="mb-8">
              <h3 className="font-bold text-gray-900 mb-4">Customer Signature</h3>
              <div className="bg-gray-50 rounded-lg p-6">
                <img src={signature.signature_data} alt="Signature" className="h-24 border-b-2 border-gray-300 mb-2" />
                <p className="text-sm text-gray-600">Signed on {formatDate(signature.signed_at)}</p>
              </div>
            </div>
          )}

          {contract.admin_notes && (
            <div className="mb-8">
              <h3 className="font-bold text-gray-900 mb-4">Admin Notes</h3>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-gray-700 whitespace-pre-wrap">{contract.admin_notes}</p>
              </div>
            </div>
          )}

          <div>
            <h3 className="font-bold text-gray-900 mb-4">Terms & Conditions</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-700 whitespace-pre-wrap">{contract.terms_conditions}</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
