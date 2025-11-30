import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import { FileText, Calendar, MapPin, Phone, Mail, DollarSign, Copy, Check, ArrowRight, ExternalLink } from 'lucide-react';

interface Quote {
  id: string;
  quote_number: string;
  quote_token: string;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  service_type: string;
  job_description: string;
  estimated_date: string | null;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
  deposit_amount: number;
  notes: string | null;
  admin_notes: string | null;
  valid_until: string | null;
  created_at: string;
  sent_at: string | null;
  accepted_at: string | null;
  declined_at: string | null;
  converted_to_contract_id: string | null;
  converted_to_invoice_id: string | null;
}

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export default function QuoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [converting, setConverting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (id) {
      fetchQuote();
    }
  }, [id]);

  const fetchQuote = async () => {
    const { data: quoteData, error: quoteError } = await supabase
      .from('quotes')
      .select('*')
      .eq('id', id)
      .single();

    if (quoteData) {
      setQuote(quoteData);

      const { data: itemsData } = await supabase
        .from('quote_line_items')
        .select('*')
        .eq('quote_id', quoteData.id)
        .order('sort_order');

      if (itemsData) {
        setLineItems(itemsData);
      }
    }

    setLoading(false);
  };

  const copyQuoteLink = () => {
    if (quote) {
      const link = `${window.location.origin}/quote/${quote.quote_token}`;
      navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const convertToContract = async () => {
    if (!quote) return;

    setConverting(true);
    try {
      const { data, error } = await supabase.rpc('convert_quote_to_contract', {
        quote_id_param: quote.id
      });

      if (error) throw error;

      navigate(`/admin/contracts/${data}`);
    } catch (err: any) {
      alert(err.message || 'Failed to convert quote to contract');
    } finally {
      setConverting(false);
    }
  };

  const convertToInvoice = async () => {
    if (!quote) return;

    setConverting(true);
    try {
      const { data, error } = await supabase.rpc('convert_quote_to_invoice', {
        quote_id_param: quote.id
      });

      if (error) throw error;

      navigate(`/admin/invoices/${data}`);
    } catch (err: any) {
      alert(err.message || 'Failed to convert quote to invoice');
    } finally {
      setConverting(false);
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
      accepted: 'bg-green-100 text-green-800',
      declined: 'bg-red-100 text-red-800',
      expired: 'bg-yellow-100 text-yellow-800',
      converted: 'bg-purple-100 text-purple-800'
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

  if (!quote) {
    return (
      <AdminLayout>
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Quote not found</h1>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{quote.quote_number}</h1>
            <p className="text-gray-600 mt-2">Quote Details</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={copyQuoteLink}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              {copied ? 'Copied!' : 'Copy Link'}
            </button>

            <a
              href={`/quote/${quote.quote_token}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <ExternalLink className="w-5 h-5" />
              View as Customer
            </a>

            {!quote.converted_to_invoice_id && !quote.converted_to_contract_id && (
              <button
                onClick={convertToInvoice}
                disabled={converting}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                <DollarSign className="w-5 h-5" />
                {converting ? 'Converting...' : 'Convert to Invoice'}
              </button>
            )}

            {quote.status === 'accepted' && !quote.converted_to_contract_id && !quote.converted_to_invoice_id && (
              <button
                onClick={convertToContract}
                disabled={converting}
                className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
              >
                <ArrowRight className="w-5 h-5" />
                {converting ? 'Converting...' : 'Convert to Contract'}
              </button>
            )}

            {quote.converted_to_contract_id && (
              <Link
                to={`/admin/contracts/${quote.converted_to_contract_id}`}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <FileText className="w-5 h-5" />
                View Contract
              </Link>
            )}

            {quote.converted_to_invoice_id && (
              <Link
                to={`/admin/invoices/${quote.converted_to_invoice_id}`}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <DollarSign className="w-5 h-5" />
                View Invoice
              </Link>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
            <span className={`px-4 py-2 rounded-full text-sm font-medium capitalize ${getStatusColor(quote.status)}`}>
              {quote.status}
            </span>
            {quote.valid_until && (
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">Valid until {formatDate(quote.valid_until)}</span>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Customer Information</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-semibold text-gray-900">{quote.customer_name}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-semibold text-gray-900">{quote.customer_email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-semibold text-gray-900">{quote.customer_phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Service Address</p>
                    <p className="font-semibold text-gray-900">{quote.customer_address}</p>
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
                    {quote.service_type.replace('_', ' ')}
                  </p>
                </div>
                {quote.estimated_date && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Estimated Date</p>
                      <p className="font-semibold text-gray-900">{formatDate(quote.estimated_date)}</p>
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">Description</p>
                  <p className="font-semibold text-gray-900">{quote.job_description}</p>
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
                  <span className="font-semibold">${Number(quote.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax ({quote.tax_rate}%):</span>
                  <span className="font-semibold">${Number(quote.tax_amount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-2xl font-bold text-gray-900 border-t-2 border-gray-300 pt-2">
                  <span>Total:</span>
                  <span>${Number(quote.total_amount).toFixed(2)}</span>
                </div>
                {quote.deposit_amount > 0 && (
                  <div className="flex justify-between text-gray-700 pt-2">
                    <span>Deposit Required:</span>
                    <span className="font-semibold">${Number(quote.deposit_amount).toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {quote.notes && (
            <div className="pt-6 border-t border-gray-200">
              <h3 className="font-bold text-gray-900 mb-2">Customer Notes</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{quote.notes}</p>
            </div>
          )}

          {quote.admin_notes && (
            <div className="pt-6 border-t border-gray-200">
              <h3 className="font-bold text-gray-900 mb-2">Admin Notes (Internal)</h3>
              <p className="text-gray-700 whitespace-pre-wrap bg-yellow-50 p-4 rounded-lg">{quote.admin_notes}</p>
            </div>
          )}

          <div className="pt-6 border-t border-gray-200">
            <h3 className="font-bold text-gray-900 mb-4">Timeline</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Created:</span>
                <span className="font-semibold">{formatDate(quote.created_at)}</span>
              </div>
              {quote.sent_at && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Sent to Customer:</span>
                  <span className="font-semibold">{formatDate(quote.sent_at)}</span>
                </div>
              )}
              {quote.accepted_at && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Accepted:</span>
                  <span className="font-semibold">{formatDate(quote.accepted_at)}</span>
                </div>
              )}
              {quote.declined_at && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Declined:</span>
                  <span className="font-semibold">{formatDate(quote.declined_at)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
