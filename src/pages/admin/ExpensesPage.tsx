import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import { Plus, Search, Filter, DollarSign, Calendar, Tag, Edit, Trash2 } from 'lucide-react';

interface Expense {
  id: string;
  amount: number;
  expense_date: string;
  description: string;
  category: string;
  status: string;
  payment_method: string;
  vendor: string | null;
  created_at: string;
}

interface ExpenseStats {
  totalExpenses: number;
  pendingReimbursement: number;
  reimbursed: number;
  paid: number;
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([]);
  const [stats, setStats] = useState<ExpenseStats>({
    totalExpenses: 0,
    pendingReimbursement: 0,
    reimbursed: 0,
    paid: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchExpenses();
  }, []);

  useEffect(() => {
    filterExpenses();
  }, [searchTerm, statusFilter, categoryFilter, expenses]);

  const fetchExpenses = async () => {
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .order('expense_date', { ascending: false });

    if (!error && data) {
      setExpenses(data);
      calculateStats(data);
    }
    setLoading(false);
  };

  const calculateStats = (expensesData: Expense[]) => {
    const totalExpenses = expensesData.reduce((sum, exp) => sum + Number(exp.amount), 0);
    const pendingReimbursement = expensesData
      .filter(exp => exp.status === 'pending_reimbursement')
      .reduce((sum, exp) => sum + Number(exp.amount), 0);
    const reimbursed = expensesData
      .filter(exp => exp.status === 'reimbursed')
      .reduce((sum, exp) => sum + Number(exp.amount), 0);
    const paid = expensesData
      .filter(exp => exp.status === 'paid')
      .reduce((sum, exp) => sum + Number(exp.amount), 0);

    setStats({ totalExpenses, pendingReimbursement, reimbursed, paid });
  };

  const filterExpenses = () => {
    let filtered = expenses;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(exp => exp.status === statusFilter);
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(exp => exp.category === categoryFilter);
    }

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        exp =>
          exp.description.toLowerCase().includes(search) ||
          exp.vendor?.toLowerCase().includes(search) ||
          exp.category.toLowerCase().includes(search)
      );
    }

    setFilteredExpenses(filtered);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this expense?')) return;

    const { error } = await supabase.from('expenses').delete().eq('id', id);

    if (!error) {
      fetchExpenses();
    } else {
      alert('Failed to delete expense');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending_reimbursement': return 'bg-yellow-100 text-yellow-700';
      case 'reimbursed': return 'bg-green-100 text-green-700';
      case 'paid': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending_reimbursement': return 'Pending';
      case 'reimbursed': return 'Reimbursed';
      case 'paid': return 'Paid';
      default: return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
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
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Expense Tracking</h1>
          <p className="text-gray-600">Track and manage business expenses</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-gray-500">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-gray-500" />
              <span className="text-2xl font-bold text-gray-900">${stats.totalExpenses.toFixed(2)}</span>
            </div>
            <p className="text-gray-600 font-medium">Total Expenses</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-yellow-500" />
              <span className="text-2xl font-bold text-gray-900">${stats.pendingReimbursement.toFixed(2)}</span>
            </div>
            <p className="text-gray-600 font-medium">Pending</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-green-500" />
              <span className="text-2xl font-bold text-gray-900">${stats.reimbursed.toFixed(2)}</span>
            </div>
            <p className="text-gray-600 font-medium">Reimbursed</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-blue-500" />
              <span className="text-2xl font-bold text-gray-900">${stats.paid.toFixed(2)}</span>
            </div>
            <p className="text-gray-600 font-medium">Paid</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search expenses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div className="relative">
              <Filter className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="all">All Status</option>
                <option value="pending_reimbursement">Pending</option>
                <option value="reimbursed">Reimbursed</option>
                <option value="paid">Paid</option>
              </select>
            </div>

            <div className="relative">
              <Tag className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="all">All Categories</option>
                <option value="fuel">Fuel</option>
                <option value="equipment">Equipment</option>
                <option value="supplies">Supplies</option>
                <option value="maintenance">Maintenance</option>
                <option value="fees">Fees/Permits</option>
                <option value="advertising">Advertising</option>
                <option value="office">Office</option>
                <option value="meals">Meals</option>
                <option value="other">Other</option>
              </select>
            </div>

            <Link
              to="/admin/expenses/new"
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2 rounded-lg flex items-center gap-2 transition-colors justify-center whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              Add Expense
            </Link>
          </div>

          {filteredExpenses.length === 0 ? (
            <div className="text-center py-12">
              <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No expenses found</p>
              <Link
                to="/admin/expenses/new"
                className="text-orange-500 hover:text-orange-600 font-semibold mt-2 inline-block"
              >
                Add your first expense
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Vendor</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Amount</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((expense) => (
                    <tr key={expense.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm">{formatDate(expense.expense_date)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-semibold text-gray-900">{expense.description}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600 capitalize">{expense.category}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">{expense.vendor || '-'}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-bold text-gray-900">${Number(expense.amount).toFixed(2)}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(expense.status)}`}>
                          {getStatusLabel(expense.status)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/expenses/${expense.id}/edit`}
                            className="text-orange-500 hover:text-orange-600 p-2 rounded-lg hover:bg-orange-50 transition-colors"
                            title="Edit Expense"
                          >
                            <Edit className="w-5 h-5" />
                          </Link>
                          <button
                            onClick={() => handleDelete(expense.id)}
                            className="text-red-500 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                            title="Delete Expense"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
