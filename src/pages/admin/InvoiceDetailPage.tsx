import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import { FileText, Calendar, MapPin, Phone, Mail, DollarSign, Copy, Check, ExternalLink, Plus, Edit } from 'lucide-react';

interface Invoice {
  id: string;
  invoice_number: string;
  invoice_token: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  service_type: string;
  job_description: string;
  job_completed_date: string | null;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  notes: string | null;
  admin_notes: string | null;
  due_date: string | null;
  created_at: string;
  paid_at: string | null;
  converted_from_quote_id: string | null;
}

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface Payment {
  id: string;
  amount: number;
  payment_method: string;
  payment_date: string;
  reference_number: string | null;
  notes: string | null;
  created_at: string;
}

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [addingPayment, setAddingPayment] = useState(false);

  useEffect(() => {
    if (id) {
      fetchInvoice();
    }
  }, [id]);

  const fetchInvoice = async () => {
    const { data: invoiceData } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', id)
      .single();

    if (invoiceData) {
      setInvoice(invoiceData);

      const { data: itemsData } = await supabase
        .from('invoice_line_items')
        .select('*')
        .eq('invoice_id', invoiceData.id)
        .order('sort_order');

      if (itemsData) {
        setLineItems(itemsData);
      }

      const { data: paymentsData } = await supabase
        .from('invoice_payments')
        .select('*')
        .eq('invoice_id', invoiceData.id)
        .order('payment_date', { ascending: false });

      if (paymentsData) {
        setPayments(paymentsData);
      }
    }

    setLoading(false);
  };

  const copyInvoiceLink = () => {
    if (invoice) {
      const link = `${window.location.origin}/invoice/${invoice.invoice_token}`;
      navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddPayment = async () => {
    if (!invoice || !paymentAmount) return;

    setAddingPayment(true);
    try {
      const { data: userData } = await supabase.auth.getUser();

      const { error } = await supabase
        .from('invoice_payments')
        .insert({
          invoice_id: invoice.id,
          amount: parseFloat(paymentAmount),
          payment_method: paymentMethod,
          payment_date: paymentDate,
          reference_number: referenceNumber || null,
          notes: paymentNotes || null,
          created_by: userData?.user?.id
        });

      if (error) throw error;

      setPaymentAmount('');
      setPaymentMethod('cash');
      setPaymentDate(new Date().toISOString().split('T')[0]);
      setReferenceNumber('');
      setPaymentNotes('');
      setShowPaymentForm(false);

      await fetchInvoice();
    } catch (err: any) {
      alert(err.message || 'Failed to add payment');
    } finally {
      setAddingPayment(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'bg-gray-100 text-gray-800',
      sent: 'bg-blue-100 text-blue-800',
      viewed: 'bg-yellow-100 text-yellow-800',
      partial_paid: 'bg-orange-100 text-orange-800',
      paid: 'bg-green-100 text-green-800',
      overdue: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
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

  if (!invoice) {
    return (
      <AdminLayout>
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Invoice not found</h1>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{invoice.invoice_number}</h1>
            <p className="text-gray-600 mt-2">Invoice Details</p>
          </div>
          <div className="flex gap-3">
            <Link
              to={`/admin/invoices/${invoice.id}/edit`}
              className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              <Edit className="w-5 h-5" />
              Edit Invoice
            </Link>

            <button
              onClick={copyInvoiceLink}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              {copied ? 'Copied!' : 'Copy Link'}
            </button>

            <a
              href={`/invoice/${invoice.invoice_token}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <ExternalLink className="w-5 h-5" />
              View as Customer
            </a>

            {invoice.converted_from_quote_id && (
              <Link
                to={`/admin/quotes/${invoice.converted_from_quote_id}`}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <FileText className="w-5 h-5" />
                View Quote
              </Link>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          <div className="flex items-center justify-between pb-6 border-b border-gray-200">
            <div className="flex items-center gap-4">
              <span className={`px-4 py-2 rounded-full text-sm font-medium capitalize ${getStatusColor(invoice.status)}`}>
                {invoice.status.replace('_', ' ')}
              </span>
              {invoice.due_date && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">Due {formatDate(invoice.due_date)}</span>
                </div>
              )}
            </div>

            <div className="text-right">
              <p className="text-sm text-gray-600">Balance Due</p>
              <p className={`text-2xl font-bold ${Number(invoice.balance_due) > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                ${Number(invoice.balance_due).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Customer Information</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-semibold text-gray-900">{invoice.customer_name}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-semibold text-gray-900">{invoice.customer_email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-semibold text-gray-900">{invoice.customer_phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Service Address</p>
                    <p className="font-semibold text-gray-900">{invoice.customer_address}</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-gray-900 mb-4">Job Details</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Service Type</p>
                  <p className="font-semibold text-gray-900 capitalize">
                    {invoice.service_type.replace('_', ' ')}
                  </p>
                </div>
                {invoice.job_completed_date && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Completed Date</p>
                      <p className="font-semibold text-gray-900">{formatDate(invoice.job_completed_date)}</p>
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">Description</p>
                  <p className="font-semibold text-gray-900">{invoice.job_description}</p>
                </div>
              </div>
            </div>
          </div>

          {lineItems.length > 0 && (
            <div className="pt-6 border-t border-gray-200">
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
                  <span className="font-semibold">${Number(invoice.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax ({invoice.tax_rate}%):</span>
                  <span className="font-semibold">${Number(invoice.tax_amount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-2xl font-bold text-gray-900 border-t-2 border-gray-300 pt-2">
                  <span>Total:</span>
                  <span>${Number(invoice.total_amount).toFixed(2)}</span>
                </div>
                {Number(invoice.amount_paid) > 0 && (
                  <>
                    <div className="flex justify-between text-gray-700 pt-2">
                      <span>Amount Paid:</span>
                      <span className="font-semibold text-green-600">${Number(invoice.amount_paid).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold text-orange-600">
                      <span>Balance Due:</span>
                      <span>${Number(invoice.balance_due).toFixed(2)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {payments.length > 0 && (
            <div className="pt-6 border-t border-gray-200">
              <h3 className="font-bold text-gray-900 mb-4">Payment History</h3>
              <div className="space-y-3">
                {payments.map((payment) => (
                  <div key={payment.id} className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-green-900">${Number(payment.amount).toFixed(2)}</p>
                        <p className="text-sm text-green-700 capitalize">{payment.payment_method.replace('_', ' ')}</p>
                        {payment.reference_number && (
                          <p className="text-sm text-green-600">Ref: {payment.reference_number}</p>
                        )}
                        {payment.notes && (
                          <p className="text-sm text-green-600 mt-1">{payment.notes}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-green-700">{formatDate(payment.payment_date)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {Number(invoice.balance_due) > 0 && (
            <div className="pt-6 border-t border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-900">Record Payment</h3>
                {!showPaymentForm && (
                  <button
                    onClick={() => setShowPaymentForm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    Add Payment
                  </button>
                )}
              </div>

              {showPaymentForm && (
                <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Amount *
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Method *
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        <option value="cash">Cash</option>
                        <option value="check">Check</option>
                        <option value="credit_card">Credit Card</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Date
                      </label>
                      <input
                        type="date"
                        value={paymentDate}
                        onChange={(e) => setPaymentDate(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Reference Number
                      </label>
                      <input
                        type="text"
                        value={referenceNumber}
                        onChange={(e) => setReferenceNumber(e.target.value)}
                        placeholder="Check #, Transaction ID, etc."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Notes
                    </label>
                    <textarea
                      value={paymentNotes}
                      onChange={(e) => setPaymentNotes(e.target.value)}
                      rows={2}
                      placeholder="Optional notes about this payment..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleAddPayment}
                      disabled={addingPayment || !paymentAmount}
                      className="flex-1 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      {addingPayment ? 'Adding Payment...' : 'Add Payment'}
                    </button>
                    <button
                      onClick={() => setShowPaymentForm(false)}
                      className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {invoice.notes && (
            <div className="pt-6 border-t border-gray-200">
              <h3 className="font-bold text-gray-900 mb-2">Notes</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{invoice.notes}</p>
            </div>
          )}

          {invoice.admin_notes && (
            <div className="pt-6 border-t border-gray-200">
              <h3 className="font-bold text-gray-900 mb-2">Admin Notes (Internal)</h3>
              <p className="text-gray-700 whitespace-pre-wrap bg-yellow-50 p-4 rounded-lg">{invoice.admin_notes}</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
