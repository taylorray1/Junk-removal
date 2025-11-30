import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { CheckCircle, FileText, Calendar, MapPin, Phone, Mail, XCircle, Clock } from 'lucide-react';

interface Quote {
  id: string;
  quote_number: string;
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
  valid_until: string | null;
  created_at: string;
}

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export default function QuoteViewPage() {
  const { token } = useParams<{ token: string }>();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) {
      fetchQuote();
    }
  }, [token]);

  const fetchQuote = async () => {
    const { data: quoteData, error: quoteError } = await supabase
      .from('quotes')
      .select('*')
      .eq('quote_token', token)
      .maybeSingle();

    if (quoteError || !quoteData) {
      setError('Quote not found');
      setLoading(false);
      return;
    }

    setQuote(quoteData);

    const { data: lineItemsData } = await supabase
      .from('quote_line_items')
      .select('*')
      .eq('quote_id', quoteData.id)
      .order('sort_order');

    if (lineItemsData) {
      setLineItems(lineItemsData);
    }

    setLoading(false);
  };

  const handleResponse = async (accepted: boolean) => {
    if (!quote) return;

    setResponding(true);
    setError('');

    try {
      if (accepted) {
        const { data: contractData, error: convertError } = await supabase.rpc('convert_quote_to_contract', {
          quote_id_param: quote.id
        });

        console.log('Contract conversion result:', { contractData, convertError });

        if (convertError) {
          console.error('Convert error:', convertError);
          throw new Error(`Failed to create contract: ${convertError.message}`);
        }

        if (!contractData) {
          throw new Error('No data returned from contract creation');
        }

        if (typeof contractData === 'string') {
          window.location.href = `/contract/${contractData}`;
          return;
        }

        if (!contractData.contract_token) {
          console.error('Contract data:', contractData);
          throw new Error('No contract token in response');
        }

        const { error: updateError } = await supabase
          .from('quotes')
          .update({
            status: 'accepted',
            accepted_at: new Date().toISOString()
          })
          .eq('id', quote.id);

        if (updateError) {
          console.error('Update error:', updateError);
          throw new Error(`Failed to update quote: ${updateError.message}`);
        }

        console.log('Redirecting to contract:', contractData.contract_token);
        window.location.href = `/contract/${contractData.contract_token}`;
        return;
      } else {
        const { error: updateError } = await supabase
          .from('quotes')
          .update({
            status: 'declined',
            declined_at: new Date().toISOString()
          })
          .eq('id', quote.id);

        if (updateError) throw updateError;
      }

      await fetchQuote();
    } catch (err: any) {
      setError(err.message || 'Failed to update quote');
    } finally {
      setResponding(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isExpired = quote?.valid_until && new Date(quote.valid_until) < new Date();
  const canRespond = quote && quote.status === 'sent' && !isExpired;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error || !quote) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Quote Not Found</h1>
          <p className="text-gray-600">
            The quote link may be invalid or expired. Please contact Parker County Junk Pros for assistance.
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <img src="/Junk Logo Final.png" alt="Logo" className="h-12 w-12" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Parker County Junk Pros</h1>
              <p className="text-gray-600">Service Quote</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {quote.status === 'accepted' && (
          <div className="bg-green-50 border-2 border-green-500 rounded-xl p-6 mb-6 flex items-start gap-4">
            <div className="bg-green-500 rounded-full p-2">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-green-900 text-lg mb-1">Quote Accepted!</h3>
              <p className="text-green-700">
                Thank you for accepting this quote. A contract has been created and sent to you. Please review and sign the contract to proceed.
              </p>
            </div>
          </div>
        )}

        {quote.status === 'declined' && (
          <div className="bg-red-50 border-2 border-red-500 rounded-xl p-6 mb-6 flex items-start gap-4">
            <div className="bg-red-500 rounded-full p-2">
              <XCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-red-900 text-lg mb-1">Quote Declined</h3>
              <p className="text-red-700">
                This quote has been declined. If you have any questions or would like to discuss alternatives, please contact us.
              </p>
            </div>
          </div>
        )}

        {isExpired && quote.status === 'sent' && (
          <div className="bg-yellow-50 border-2 border-yellow-500 rounded-xl p-6 mb-6 flex items-start gap-4">
            <div className="bg-yellow-500 rounded-full p-2">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-yellow-900 text-lg mb-1">Quote Expired</h3>
              <p className="text-yellow-700">
                This quote expired on {formatDate(quote.valid_until!)}. Please contact us for an updated quote.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Service Quote</h2>
              <p className="text-gray-600">Quote #{quote.quote_number}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Created</p>
              <p className="font-semibold text-gray-900">{formatDate(quote.created_at)}</p>
              {quote.valid_until && (
                <>
                  <p className="text-sm text-gray-600 mt-2">Valid Until</p>
                  <p className="font-semibold text-gray-900">{formatDate(quote.valid_until)}</p>
                </>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-8 pb-8 border-b border-gray-200">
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
            <div className="mb-8">
              <h3 className="font-bold text-gray-900 mb-4">Services</h3>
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
            <div className="mb-8 pb-8 border-b border-gray-200">
              <h3 className="font-bold text-gray-900 mb-4">Additional Notes</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{quote.notes}</p>
            </div>
          )}

          {canRespond && (
            <div>
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <p className="text-red-700">{error}</p>
                </div>
              )}

              <div className="flex gap-4">
                <button
                  onClick={() => handleResponse(false)}
                  disabled={responding}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 border-2 border-red-500 text-red-600 font-bold rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                >
                  <XCircle className="w-6 h-6" />
                  Decline Quote
                </button>

                <button
                  onClick={() => handleResponse(true)}
                  disabled={responding}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg transition-colors disabled:opacity-50"
                >
                  <CheckCircle className="w-6 h-6" />
                  Accept Quote
                </button>
              </div>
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
