import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { FileText, Calendar, MapPin, Phone, Mail, CheckCircle, CreditCard, AlertCircle } from 'lucide-react';

interface Invoice {
  id: string;
  invoice_number: string;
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
  due_date: string | null;
  created_at: string;
  paid_at: string | null;
}

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export default function InvoiceViewPage() {
  const { token } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const paymentStatus = searchParams.get('payment');

  useEffect(() => {
    if (token) {
      fetchInvoice();
    }
  }, [token]);

  const fetchInvoice = async () => {
    const { data: invoiceData, error: invoiceError } = await supabase
      .from('invoices')
      .select('*')
      .eq('invoice_token', token)
      .maybeSingle();

    if (invoiceError || !invoiceData) {
      setError('Invoice not found');
      setLoading(false);
      return;
    }

    if (!invoiceData.viewed_at) {
      await supabase
        .from('invoices')
        .update({ viewed_at: new Date().toISOString() })
        .eq('id', invoiceData.id);
    }

    setInvoice(invoiceData);

    const { data: lineItemsData } = await supabase
      .from('invoice_line_items')
      .select('*')
      .eq('invoice_id', invoiceData.id)
      .order('sort_order');

    if (lineItemsData) {
      setLineItems(lineItemsData);
    }

    setLoading(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handlePayNow = async () => {
    if (!invoice) return;

    setProcessingPayment(true);
    setPaymentError('');

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-checkout-session`;
      const returnUrl = window.location.href.split('?')[0];

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoice_number,
          customerEmail: invoice.customer_email,
          customerName: invoice.customer_name,
          amount: Number(invoice.balance_due),
          returnUrl,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create checkout session');
      }

      const { url } = await response.json();
      window.location.href = url;
    } catch (err: any) {
      setPaymentError(err.message || 'Failed to process payment');
      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invoice Not Found</h1>
          <p className="text-gray-600">
            The invoice link may be invalid. Please contact Parker County Junk Pros for assistance.
          </p>
          <a
            href="tel:682-393-7838"
            className="mt-6 inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            Call (682) 393-7838
          </a>
        </div>
      </div>
    );
  }

  const isPaid = invoice.status === 'paid';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <img src="/Junk Logo Final.png" alt="Logo" className="h-12 w-12" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Parker County Junk Pros</h1>
              <p className="text-gray-600">Invoice</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {paymentStatus === 'success' && (
          <div className="bg-green-50 border-2 border-green-500 rounded-xl p-6 mb-6 flex items-start gap-4">
            <div className="bg-green-500 rounded-full p-2">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-green-900 text-lg mb-1">Payment Successful!</h3>
              <p className="text-green-700">
                Your payment has been processed successfully. You will receive a confirmation email shortly.
              </p>
            </div>
          </div>
        )}

        {paymentStatus === 'cancelled' && (
          <div className="bg-yellow-50 border-2 border-yellow-500 rounded-xl p-6 mb-6 flex items-start gap-4">
            <div className="bg-yellow-500 rounded-full p-2">
              <AlertCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-yellow-900 text-lg mb-1">Payment Cancelled</h3>
              <p className="text-yellow-700">
                Your payment was cancelled. You can try again or contact us for assistance.
              </p>
            </div>
          </div>
        )}

        {isPaid && (
          <div className="bg-green-50 border-2 border-green-500 rounded-xl p-6 mb-6 flex items-start gap-4">
            <div className="bg-green-500 rounded-full p-2">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-green-900 text-lg mb-1">Invoice Paid!</h3>
              <p className="text-green-700">
                This invoice was paid in full on {invoice.paid_at && formatDate(invoice.paid_at)}. Thank you for your business!
              </p>
            </div>
          </div>
        )}

        {Number(invoice.balance_due) > 0 && invoice.due_date && (
          <div className="bg-blue-50 border-2 border-blue-500 rounded-xl p-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-blue-900 text-lg mb-1">Payment Due</h3>
                <p className="text-blue-700">
                  Please make payment by {formatDate(invoice.due_date)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-700">Amount Due</p>
                <p className="text-3xl font-bold text-blue-900">${Number(invoice.balance_due).toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Invoice</h2>
              <p className="text-gray-600">Invoice #{invoice.invoice_number}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Invoice Date</p>
              <p className="font-semibold text-gray-900">{formatDate(invoice.created_at)}</p>
              {invoice.due_date && (
                <>
                  <p className="text-sm text-gray-600 mt-2">Due Date</p>
                  <p className="font-semibold text-gray-900">{formatDate(invoice.due_date)}</p>
                </>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8 pb-8 border-b border-gray-200">
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Bill To</h3>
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
              <h3 className="font-bold text-gray-900 mb-4">Service Details</h3>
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
                      <p className="text-sm text-gray-600">Service Completed</p>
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
            <div className="mb-8">
              <h3 className="font-bold text-gray-900 mb-4">Services Provided</h3>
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

          {invoice.notes && (
            <div className="mb-8 pb-8 border-b border-gray-200">
              <h3 className="font-bold text-gray-900 mb-4">Notes</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{invoice.notes}</p>
            </div>
          )}

          {Number(invoice.balance_due) > 0 && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-6">
              <h3 className="font-bold text-blue-900 mb-3 text-xl">Payment Options</h3>

              {paymentError && (
                <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-700 text-sm">{paymentError}</p>
                </div>
              )}

              <div className="mb-6">
                <p className="text-blue-800 mb-4">
                  Pay securely online with your credit or debit card, or contact us for other payment methods.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handlePayNow}
                  disabled={processingPayment}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold px-6 py-4 rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <CreditCard className="w-6 h-6" />
                  {processingPayment ? 'Processing...' : `Pay $${Number(invoice.balance_due).toFixed(2)} Online`}
                </button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-blue-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-700 font-medium">
                      Or contact us
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href="tel:682-393-7838"
                    className="text-center bg-white border-2 border-blue-500 text-blue-600 font-semibold px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    Call Us
                  </a>
                  <a
                    href={`mailto:${invoice.customer_email}`}
                    className="text-center bg-white border-2 border-blue-500 text-blue-600 font-semibold px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    Email Us
                  </a>
                </div>
              </div>

              <p className="text-xs text-blue-600 mt-4 text-center">
                🔒 Secure payment powered by Stripe
              </p>
            </div>
          )}
        </div>

        <div className="text-center text-gray-600">
          <p>Questions? Call us at <a href="tel:682-393-7838" className="text-orange-500 font-semibold hover:text-orange-600">(682) 393-7838</a></p>
        </div>
      </div>
    </div>
  );
}
