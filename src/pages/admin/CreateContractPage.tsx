import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import AdminLayout from '../../components/admin/AdminLayout';
import { Plus, X, Save, Send } from 'lucide-react';

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

interface EmailSubscriber {
  id: string;
  email: string;
}

interface ContractTemplate {
  id: string;
  name: string;
  content: string;
}

export default function CreateContractPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [emailSubscribers, setEmailSubscribers] = useState<EmailSubscriber[]>([]);
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [useManualEntry, setUseManualEntry] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [serviceType, setServiceType] = useState('residential');
  const [jobDescription, setJobDescription] = useState('');
  const [jobDate, setJobDate] = useState('');
  const [jobTime, setJobTime] = useState('');
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { id: '1', description: '', quantity: 1, unit_price: 0, total_price: 0 }
  ]);
  const [taxRate, setTaxRate] = useState(8.25);
  const [depositAmount, setDepositAmount] = useState(0);
  const [termsConditions, setTermsConditions] = useState(
    'Standard terms and conditions apply. Payment due upon completion. Customer agrees to provide clear access to all items. Cancellation must be made 24 hours in advance.'
  );
  const [adminNotes, setAdminNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      { id: Date.now().toString(), description: '', quantity: 1, unit_price: 0, total_price: 0 }
    ]);
  };

  const removeLineItem = (id: string) => {
    if (lineItems.length > 1) {
      setLineItems(lineItems.filter(item => item.id !== id));
    }
  };

  const updateLineItem = (id: string, field: keyof LineItem, value: string | number) => {
    setLineItems(lineItems.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'unit_price') {
          updated.total_price = updated.quantity * updated.unit_price;
        }
        return updated;
      }
      return item;
    }));
  };

  const calculateSubtotal = () => {
    return lineItems.reduce((sum, item) => sum + item.total_price, 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * (taxRate / 100);
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  useEffect(() => {
    fetchCustomersAndSubscribers();
    fetchTemplates();
  }, []);

  const fetchCustomersAndSubscribers = async () => {
    const [customersResult, subscribersResult] = await Promise.all([
      supabase.from('customers').select('id, name, email, phone, address').order('name'),
      supabase.from('email_subscribers').select('id, email').eq('confirmed', true).order('email')
    ]);

    if (customersResult.data) {
      setCustomers(customersResult.data);
    }

    if (subscribersResult.data) {
      setEmailSubscribers(subscribersResult.data);
    }
  };

  const fetchTemplates = async () => {
    const { data, error } = await supabase
      .from('contract_templates')
      .select('id, name, content')
      .eq('is_active', true)
      .order('is_default', { ascending: false });

    if (data) {
      setTemplates(data);
      if (data.length > 0) {
        setSelectedTemplateId(data[0].id);
        setTermsConditions(data[0].content);
      }
    }
  };

  const handleCustomerSelect = (customerId: string) => {
    setSelectedCustomerId(customerId);

    if (customerId === 'manual') {
      setUseManualEntry(true);
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setCustomerAddress('');
      return;
    }

    setUseManualEntry(false);

    if (customerId.startsWith('subscriber_')) {
      const subscriberId = customerId.replace('subscriber_', '');
      const subscriber = emailSubscribers.find(s => s.id === subscriberId);
      if (subscriber) {
        setCustomerEmail(subscriber.email);
        setCustomerName('');
        setCustomerPhone('');
        setCustomerAddress('');
      }
    } else {
      const customer = customers.find(c => c.id === customerId);
      if (customer) {
        setCustomerName(customer.name || '');
        setCustomerEmail(customer.email || '');
        setCustomerPhone(customer.phone || '');
        setCustomerAddress(customer.address || '');
      }
    }
  };

  const saveContract = async (status: 'draft' | 'sent') => {
    setError('');
    setLoading(true);

    if (!customerName || !customerEmail || !customerPhone || !customerAddress || !jobDescription) {
      setError('Please fill in all required customer information fields');
      setLoading(false);
      return;
    }

    const subtotal = calculateSubtotal();
    const taxAmount = calculateTax();
    const totalAmount = calculateTotal();

    try {
      const { data: contract, error: contractError } = await supabase
        .from('contracts')
        .insert({
          status,
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          customer_address: customerAddress,
          service_type: serviceType,
          job_description: jobDescription,
          job_date: jobDate || null,
          job_time: jobTime || null,
          subtotal,
          tax_rate: taxRate,
          tax_amount: taxAmount,
          total_amount: totalAmount,
          deposit_amount: depositAmount,
          terms_conditions: termsConditions,
          admin_notes: adminNotes,
          template_id: selectedTemplateId || null,
          created_by: user?.id,
          sent_at: status === 'sent' ? new Date().toISOString() : null
        })
        .select()
        .single();

      if (contractError) throw contractError;

      const lineItemsData = lineItems
        .filter(item => item.description.trim())
        .map((item, index) => ({
          contract_id: contract.id,
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total_price: item.total_price,
          sort_order: index
        }));

      if (lineItemsData.length > 0) {
        const { error: lineItemsError } = await supabase
          .from('contract_line_items')
          .insert(lineItemsData);

        if (lineItemsError) throw lineItemsError;
      }

      navigate(`/admin/contracts/${contract.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create contract');
      setLoading(false);
    }
  };

  return (
    <AdminLayout>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Contract</h1>
          <p className="text-gray-600">Fill in the details to generate a contract for your customer</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-md p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Customer Information</h2>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Customer or Add Manually
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => handleCustomerSelect(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="">-- Select a customer --</option>
              <option value="manual">Add New Customer Manually</option>

              {customers.length > 0 && (
                <optgroup label="Existing Customers">
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} ({customer.email})
                    </option>
                  ))}
                </optgroup>
              )}

              {emailSubscribers.length > 0 && (
                <optgroup label="Email Subscribers">
                  {emailSubscribers.map(subscriber => (
                    <option key={subscriber.id} value={`subscriber_${subscriber.id}`}>
                      {subscriber.email}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customer Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                disabled={!useManualEntry && selectedCustomerId && !selectedCustomerId.startsWith('subscriber_')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="John Smith"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                disabled={!useManualEntry && selectedCustomerId}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                disabled={!useManualEntry && selectedCustomerId && !selectedCustomerId.startsWith('subscriber_')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="(682) 555-0123"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Service Type
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="estate_cleanout">Estate Cleanout</option>
                <option value="construction">Construction Debris</option>
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Service Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              disabled={!useManualEntry && selectedCustomerId && !selectedCustomerId.startsWith('subscriber_')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="123 Main St, Weatherford, TX 76086"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Describe the junk removal job in detail..."
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Scheduled Job Date
              </label>
              <input
                type="date"
                value={jobDate}
                onChange={(e) => setJobDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Scheduled Time
              </label>
              <input
                type="time"
                value={jobTime}
                onChange={(e) => setJobTime(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Line Items</h2>
            <button
              onClick={addLineItem}
              className="flex items-center gap-2 text-orange-500 hover:text-orange-600 font-semibold"
            >
              <Plus className="w-5 h-5" />
              Add Item
            </button>
          </div>

          <div className="space-y-4">
            {lineItems.map((item, index) => (
              <div key={item.id} className="grid grid-cols-12 gap-4 items-start">
                <div className="col-span-12 md:col-span-5">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateLineItem(item.id, 'description', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Item description"
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateLineItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Qty"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <input
                    type="number"
                    value={item.unit_price}
                    onChange={(e) => updateLineItem(item.id, 'unit_price', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Price"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="col-span-3 md:col-span-2">
                  <div className="px-4 py-2 bg-gray-50 rounded-lg font-semibold text-gray-900">
                    ${item.total_price.toFixed(2)}
                  </div>
                </div>
                <div className="col-span-1">
                  <button
                    onClick={() => removeLineItem(item.id)}
                    disabled={lineItems.length === 1}
                    className="p-2 text-red-500 hover:text-red-600 disabled:text-gray-300 disabled:cursor-not-allowed"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-gray-200 pt-6">
            <div className="max-w-md ml-auto space-y-3">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal:</span>
                <span className="font-semibold">${calculateSubtotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-gray-700">
                <div className="flex items-center gap-2">
                  <span>Tax Rate:</span>
                  <input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    min="0"
                    max="100"
                    step="0.01"
                  />
                  <span>%</span>
                </div>
                <span className="font-semibold">${calculateTax().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-gray-900 border-t border-gray-200 pt-3">
                <span>Total:</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-gray-700">
                <span>Deposit Amount:</span>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(parseFloat(e.target.value) || 0)}
                  className="w-32 px-3 py-1 border border-gray-300 rounded-lg"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Terms & Conditions</h2>

          {templates.length > 0 && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Contract Template
              </label>
              <select
                value={selectedTemplateId}
                onChange={(e) => {
                  setSelectedTemplateId(e.target.value);
                  const template = templates.find(t => t.id === e.target.value);
                  if (template) {
                    setTermsConditions(template.content);
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {templates.map(template => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <textarea
            value={termsConditions}
            onChange={(e) => setTermsConditions(e.target.value)}
            rows={12}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono text-sm"
            placeholder="Contract terms and conditions..."
          />
          <p className="text-sm text-gray-500 mt-2">
            Placeholders like {'{customer_name}'}, {'{total_amount}'}, {'{contract_number}'} will be replaced automatically
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Admin Notes (Internal Only)</h2>
          <textarea
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            placeholder="Internal notes about this contract..."
          />
        </div>

        <div className="flex gap-4 justify-end">
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => saveContract('draft')}
            disabled={loading}
            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            Save as Draft
          </button>
          <button
            onClick={() => saveContract('sent')}
            disabled={loading}
            className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Send className="w-5 h-5" />
            Save & Mark as Sent
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
