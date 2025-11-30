import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import SignaturePad from '../components/SignaturePad';
import { CheckCircle, FileText, Calendar, MapPin, Phone, Mail, Check } from 'lucide-react';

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
  created_at: string;
  signed_at: string | null;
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

export default function ContractViewPage() {
  const { token } = useParams<{ token: string }>();
  const [contract, setContract] = useState<Contract | null>(null);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [signature, setSignature] = useState<Signature | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSignaturePad, setShowSignaturePad] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [signing, setSigning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) {
      fetchContract();
    }
  }, [token]);

  const fetchContract = async () => {
    console.log('Fetching contract with token:', token);

    const { data: contractData, error: contractError } = await supabase
      .from('contracts')
      .select('*')
      .eq('contract_token', token)
      .maybeSingle();

    console.log('Contract fetch result:', { contractData, contractError });

    if (contractError) {
      console.error('Contract error:', contractError);
      setError(`Contract error: ${contractError.message}`);
      setLoading(false);
      return;
    }

    if (!contractData) {
      console.error('No contract data returned for token:', token);
      setError('Contract not found');
      setLoading(false);
      return;
    }

    setContract(contractData);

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

  const handleSign = async (signatureData: string) => {
    if (!contract || !termsAccepted) return;

    setSigning(true);
    setError('');

    try {
      const { error: signatureError } = await supabase
        .from('contract_signatures')
        .insert({
          contract_id: contract.id,
          signature_data: signatureData,
          ip_address: null,
          user_agent: navigator.userAgent
        });

      if (signatureError) throw signatureError;

      const { error: contractError } = await supabase
        .from('contracts')
        .update({
          status: 'signed',
          signed_at: new Date().toISOString()
        })
        .eq('id', contract.id);

      if (contractError) throw contractError;

      const { data: invoiceData, error: convertError } = await supabase.rpc('convert_contract_to_invoice', {
        contract_id_param: contract.id
      });

      if (convertError) throw convertError;

      if (invoiceData && invoiceData.invoice_token) {
        window.location.href = `/invoice/${invoiceData.invoice_token}`;
        return;
      }

      await fetchContract();
      setShowSignaturePad(false);
    } catch (err: any) {
      setError(err.message || 'Failed to save signature');
    } finally {
      setSigning(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Contract Not Found</h1>
          <p className="text-gray-600 mb-4">
            The contract link may be invalid or expired. Please contact Parker County Junk Pros for assistance.
          </p>
          <div className="bg-gray-100 p-4 rounded text-left mb-4">
            <p className="text-xs text-gray-600 mb-1"><strong>Debug Info:</strong></p>
            <p className="text-xs text-gray-500 break-all">Token: {token || 'undefined'}</p>
            <p className="text-xs text-gray-500">Error: {error || 'No contract data'}</p>
          </div>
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

  const isSigned = signature !== null || contract.status === 'signed';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <img src="/Junk Logo Final.png" alt="Logo" className="h-12 w-12" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Parker County Junk Pros</h1>
              <p className="text-gray-600">Service Contract</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {isSigned && (
          <div className="bg-green-50 border-2 border-green-500 rounded-xl p-6 mb-6 flex items-start gap-4">
            <div className="bg-green-500 rounded-full p-2">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-green-900 text-lg mb-1">Contract Signed!</h3>
              <p className="text-green-700">
                This contract was signed on {signature && formatDate(signature.signed_at)}.
                We'll be in touch to confirm your appointment.
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Service Contract</h2>
              <p className="text-gray-600">Contract #{contract.contract_number}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Created</p>
              <p className="font-semibold text-gray-900">{formatDate(contract.created_at)}</p>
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
                    <p className="font-semibold text-gray-900">{contract.customer_name}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-semibold text-gray-900">{contract.customer_email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-semibold text-gray-900">{contract.customer_phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Service Address</p>
                    <p className="font-semibold text-gray-900">{contract.customer_address}</p>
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
                    {contract.service_type.replace('_', ' ')}
                  </p>
                </div>
                {contract.job_date && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-600">Scheduled Date</p>
                      <p className="font-semibold text-gray-900">
                        {formatDate(contract.job_date)}
                        {contract.job_time && ` at ${contract.job_time}`}
                      </p>
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">Description</p>
                  <p className="font-semibold text-gray-900">{contract.job_description}</p>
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
                    <span>Deposit Required:</span>
                    <span className="font-semibold">${Number(contract.deposit_amount).toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mb-8 pb-8 border-b border-gray-200">
            <h3 className="font-bold text-gray-900 mb-4">Terms & Conditions</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{contract.terms_conditions}</p>
          </div>

          {isSigned ? (
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-2">Customer Signature</p>
                  {signature && (
                    <img src={signature.signature_data} alt="Signature" className="h-20 border-b-2 border-gray-300" />
                  )}
                  <p className="text-sm text-gray-600 mt-2">
                    Signed on {signature && formatDate(signature.signed_at)}
                  </p>
                </div>
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
            </div>
          ) : (
            <div>
              <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-6 mb-6">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1 w-5 h-5 text-orange-500 rounded focus:ring-2 focus:ring-orange-500"
                  />
                  <span className="text-gray-700">
                    I have read and agree to the terms and conditions outlined in this contract. I authorize Parker County Junk Pros to perform the services described above.
                  </span>
                </label>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <p className="text-red-700">{error}</p>
                </div>
              )}

              <button
                onClick={() => setShowSignaturePad(true)}
                disabled={!termsAccepted || signing}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-8 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Check className="w-6 h-6" />
                Sign Contract
              </button>
            </div>
          )}
        </div>

        <div className="text-center text-gray-600">
          <p>Questions? Call us at <a href="tel:682-393-7838" className="text-orange-500 font-semibold hover:text-orange-600">(682) 393-7838</a></p>
        </div>
      </div>

      {showSignaturePad && (
        <SignaturePad
          onSave={handleSign}
          onCancel={() => setShowSignaturePad(false)}
        />
      )}
    </div>
  );
}
