import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  FileText,
  DollarSign,
  CheckCircle,
  Clock,
  TrendingUp,
  Users,
  Receipt,
  Mail,
  Plus,
  ArrowUpRight,
  Calendar,
  Globe,
  Settings
} from 'lucide-react';

interface DashboardStats {
  totalContracts: number;
  pendingContracts: number;
  signedContracts: number;
  contractRevenue: number;
  totalQuotes: number;
  pendingQuotes: number;
  totalInvoices: number;
  paidInvoices: number;
  invoiceRevenue: number;
  totalCustomers: number;
  marketingSubscribers: number;
  totalExpenses30Days: number;
  totalExpenses60Days: number;
  totalExpenses90Days: number;
  revenue30Days: number;
  revenue60Days: number;
  revenue90Days: number;
  totalJobs: number;
  scheduledJobs: number;
  inProgressJobs: number;
  completedJobs: number;
  todaysJobs: number;
}

interface RecentActivity {
  id: string;
  type: 'contract' | 'quote' | 'invoice';
  title: string;
  subtitle: string;
  amount: number;
  status: string;
  date: string;
  link: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalContracts: 0,
    pendingContracts: 0,
    signedContracts: 0,
    contractRevenue: 0,
    totalQuotes: 0,
    pendingQuotes: 0,
    totalInvoices: 0,
    paidInvoices: 0,
    invoiceRevenue: 0,
    totalCustomers: 0,
    marketingSubscribers: 0,
    totalExpenses30Days: 0,
    totalExpenses60Days: 0,
    totalExpenses90Days: 0,
    revenue30Days: 0,
    revenue60Days: 0,
    revenue90Days: 0,
    totalJobs: 0,
    scheduledJobs: 0,
    inProgressJobs: 0,
    completedJobs: 0,
    todaysJobs: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
      const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

      const [contractsData, quotesData, invoicesData, customersData, subscribersData, expensesData, jobsData] = await Promise.all([
        supabase.from('contracts').select('*'),
        supabase.from('quotes').select('*'),
        supabase.from('invoices').select('*'),
        supabase.from('customers').select('id'),
        supabase.from('email_subscribers').select('id'),
        supabase.from('expenses').select('*'),
        supabase.from('jobs').select('*'),
      ]);

      const contracts = contractsData.data || [];
      const quotes = quotesData.data || [];
      const invoices = invoicesData.data || [];
      const expenses = expensesData.data || [];
      const jobs = jobsData.data || [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const expenses30 = expenses
        .filter(e => new Date(e.expense_date) >= thirtyDaysAgo)
        .reduce((sum, e) => sum + Number(e.amount), 0);

      const expenses60 = expenses
        .filter(e => new Date(e.expense_date) >= sixtyDaysAgo)
        .reduce((sum, e) => sum + Number(e.amount), 0);

      const expenses90 = expenses
        .filter(e => new Date(e.expense_date) >= ninetyDaysAgo)
        .reduce((sum, e) => sum + Number(e.amount), 0);

      const paidInvoices30 = invoices
        .filter(i => i.status === 'paid' && i.paid_at && new Date(i.paid_at) >= thirtyDaysAgo)
        .reduce((sum, i) => sum + Number(i.total_amount), 0);

      const paidContracts30 = contracts
        .filter(c => c.status === 'paid' && c.updated_at && new Date(c.updated_at) >= thirtyDaysAgo)
        .reduce((sum, c) => sum + Number(c.total_amount), 0);

      const revenue30 = paidInvoices30 + paidContracts30;

      const paidInvoices60 = invoices
        .filter(i => i.status === 'paid' && i.paid_at && new Date(i.paid_at) >= sixtyDaysAgo)
        .reduce((sum, i) => sum + Number(i.total_amount), 0);

      const paidContracts60 = contracts
        .filter(c => c.status === 'paid' && c.updated_at && new Date(c.updated_at) >= sixtyDaysAgo)
        .reduce((sum, c) => sum + Number(c.total_amount), 0);

      const revenue60 = paidInvoices60 + paidContracts60;

      const paidInvoices90 = invoices
        .filter(i => i.status === 'paid' && i.paid_at && new Date(i.paid_at) >= ninetyDaysAgo)
        .reduce((sum, i) => sum + Number(i.total_amount), 0);

      const paidContracts90 = contracts
        .filter(c => c.status === 'paid' && c.updated_at && new Date(c.updated_at) >= ninetyDaysAgo)
        .reduce((sum, c) => sum + Number(c.total_amount), 0);

      const revenue90 = paidInvoices90 + paidContracts90;

      setStats({
        totalContracts: contracts.length,
        pendingContracts: contracts.filter(c => c.status === 'sent' || c.status === 'draft').length,
        signedContracts: contracts.filter(c => c.status === 'signed' || c.status === 'completed' || c.status === 'paid').length,
        contractRevenue: contracts
          .filter(c => c.status === 'paid')
          .reduce((sum, c) => sum + Number(c.total_amount), 0),
        totalQuotes: quotes.length,
        pendingQuotes: quotes.filter(q => q.status === 'sent' || q.status === 'draft').length,
        totalInvoices: invoices.length,
        paidInvoices: invoices.filter(i => i.status === 'paid').length,
        invoiceRevenue: invoices
          .filter(i => i.status === 'paid')
          .reduce((sum, i) => sum + Number(i.total_amount), 0),
        totalCustomers: customersData.data?.length || 0,
        marketingSubscribers: subscribersData.data?.length || 0,
        totalExpenses30Days: expenses30,
        totalExpenses60Days: expenses60,
        totalExpenses90Days: expenses90,
        revenue30Days: revenue30,
        revenue60Days: revenue60,
        revenue90Days: revenue90,
        totalJobs: jobs.length,
        scheduledJobs: jobs.filter(j => j.status === 'scheduled').length,
        inProgressJobs: jobs.filter(j => j.status === 'in_progress').length,
        completedJobs: jobs.filter(j => j.status === 'completed').length,
        todaysJobs: jobs.filter(j => {
          if (!j.scheduled_start) return false;
          const jobDate = new Date(j.scheduled_start);
          return jobDate >= today && jobDate < tomorrow;
        }).length,
      });

      const activities: RecentActivity[] = [
        ...contracts.slice(0, 5).map(c => ({
          id: c.id,
          type: 'contract' as const,
          title: `Contract ${c.contract_number}`,
          subtitle: c.customer_name,
          amount: Number(c.total_amount),
          status: c.status,
          date: c.created_at,
          link: `/admin/contracts/${c.id}`,
        })),
        ...quotes.slice(0, 5).map(q => ({
          id: q.id,
          type: 'quote' as const,
          title: `Quote ${q.quote_number}`,
          subtitle: q.customer_name,
          amount: Number(q.total_amount),
          status: q.status,
          date: q.created_at,
          link: `/admin/quotes/${q.id}`,
        })),
        ...invoices.slice(0, 5).map(i => ({
          id: i.id,
          type: 'invoice' as const,
          title: `Invoice ${i.invoice_number}`,
          subtitle: i.customer_name,
          amount: Number(i.total_amount),
          status: i.status,
          date: i.created_at,
          link: `/admin/invoices/${i.id}`,
        })),
      ];

      activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setRecentActivity(activities.slice(0, 10));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-700';
      case 'sent': return 'bg-blue-100 text-blue-700';
      case 'signed':
      case 'paid': return 'bg-green-100 text-green-700';
      case 'accepted': return 'bg-emerald-100 text-emerald-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      case 'in_progress': return 'bg-yellow-100 text-yellow-700';
      case 'completed': return 'bg-purple-100 text-purple-700';
      case 'overdue': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'contract': return FileText;
      case 'quote': return DollarSign;
      case 'invoice': return Receipt;
      default: return FileText;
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

  const totalRevenue = stats.contractRevenue + stats.invoiceRevenue;

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your business.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-8 h-8 text-green-500" />
              <span className="text-2xl font-bold text-gray-900">${totalRevenue.toFixed(2)}</span>
            </div>
            <p className="text-gray-600 font-medium">Total Revenue</p>
            <p className="text-xs text-gray-500 mt-1">Contracts + Invoices</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between mb-2">
              <FileText className="w-8 h-8 text-blue-500" />
              <span className="text-2xl font-bold text-gray-900">{stats.totalContracts}</span>
            </div>
            <p className="text-gray-600 font-medium">Total Contracts</p>
            <p className="text-xs text-gray-500 mt-1">{stats.signedContracts} signed</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="w-8 h-8 text-orange-500" />
              <span className="text-2xl font-bold text-gray-900">{stats.totalQuotes}</span>
            </div>
            <p className="text-gray-600 font-medium">Total Quotes</p>
            <p className="text-xs text-gray-500 mt-1">{stats.pendingQuotes} pending</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between mb-2">
              <Receipt className="w-8 h-8 text-purple-500" />
              <span className="text-2xl font-bold text-gray-900">{stats.totalInvoices}</span>
            </div>
            <p className="text-gray-600 font-medium">Total Invoices</p>
            <p className="text-xs text-gray-500 mt-1">{stats.paidInvoices} paid</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Profit Analysis (30 Day Periods)</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-700">Last 30 Days</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Revenue</span>
                  <span className="font-semibold text-green-600">${stats.revenue30Days.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Expenses</span>
                  <span className="font-semibold text-red-600">${stats.totalExpenses30Days.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="font-semibold text-gray-900">Profit</span>
                  <span className={`font-bold ${(stats.revenue30Days - stats.totalExpenses30Days) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${(stats.revenue30Days - stats.totalExpenses30Days).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Margin</span>
                  <span className={`font-medium ${stats.revenue30Days > 0 ? ((stats.revenue30Days - stats.totalExpenses30Days) / stats.revenue30Days * 100) >= 0 ? 'text-green-600' : 'text-red-600' : 'text-gray-500'}`}>
                    {stats.revenue30Days > 0 ? `${((stats.revenue30Days - stats.totalExpenses30Days) / stats.revenue30Days * 100).toFixed(1)}%` : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold text-gray-700">Last 60 Days</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Revenue</span>
                  <span className="font-semibold text-green-600">${stats.revenue60Days.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Expenses</span>
                  <span className="font-semibold text-red-600">${stats.totalExpenses60Days.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="font-semibold text-gray-900">Profit</span>
                  <span className={`font-bold ${(stats.revenue60Days - stats.totalExpenses60Days) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${(stats.revenue60Days - stats.totalExpenses60Days).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Margin</span>
                  <span className={`font-medium ${stats.revenue60Days > 0 ? ((stats.revenue60Days - stats.totalExpenses60Days) / stats.revenue60Days * 100) >= 0 ? 'text-green-600' : 'text-red-600' : 'text-gray-500'}`}>
                    {stats.revenue60Days > 0 ? `${((stats.revenue60Days - stats.totalExpenses60Days) / stats.revenue60Days * 100).toFixed(1)}%` : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold text-gray-700">Last 90 Days</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Revenue</span>
                  <span className="font-semibold text-green-600">${stats.revenue90Days.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Expenses</span>
                  <span className="font-semibold text-red-600">${stats.totalExpenses90Days.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="font-semibold text-gray-900">Profit</span>
                  <span className={`font-bold ${(stats.revenue90Days - stats.totalExpenses90Days) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${(stats.revenue90Days - stats.totalExpenses90Days).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Margin</span>
                  <span className={`font-medium ${stats.revenue90Days > 0 ? ((stats.revenue90Days - stats.totalExpenses90Days) / stats.revenue90Days * 100) >= 0 ? 'text-green-600' : 'text-red-600' : 'text-gray-500'}`}>
                    {stats.revenue90Days > 0 ? `${((stats.revenue90Days - stats.totalExpenses90Days) / stats.revenue90Days * 100).toFixed(1)}%` : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Contracts</h3>
              <Link
                to="/admin/contracts"
                className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1"
              >
                View All <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Pending Signature</span>
                <span className="font-semibold text-yellow-600">{stats.pendingContracts}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Signed</span>
                <span className="font-semibold text-green-600">{stats.signedContracts}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <span className="text-gray-600 font-medium">Revenue</span>
                <span className="font-bold text-gray-900">${stats.contractRevenue.toFixed(2)}</span>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Link
                to="/admin/contracts/new"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                New Contract
              </Link>
              <Link
                to="/admin/contract-templates"
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm"
              >
                <FileText className="w-4 h-4" />
                Manage Templates
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Quotes</h3>
              <Link
                to="/admin/quotes"
                className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1"
              >
                View All <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Pending</span>
                <span className="font-semibold text-blue-600">{stats.pendingQuotes}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total</span>
                <span className="font-semibold text-gray-900">{stats.totalQuotes}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-200 opacity-50">
                <span className="text-gray-600 font-medium">Conversion</span>
                <span className="font-bold text-gray-900">-</span>
              </div>
            </div>
            <Link
              to="/admin/quotes/new"
              className="mt-4 w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Quote
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Invoices</h3>
              <Link
                to="/admin/invoices"
                className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1"
              >
                View All <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Paid</span>
                <span className="font-semibold text-green-600">{stats.paidInvoices}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Outstanding</span>
                <span className="font-semibold text-red-600">{stats.totalInvoices - stats.paidInvoices}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <span className="text-gray-600 font-medium">Revenue</span>
                <span className="font-bold text-gray-900">${stats.invoiceRevenue.toFixed(2)}</span>
              </div>
            </div>
            <div className="mt-4 w-full bg-gray-100 text-gray-500 font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2 cursor-not-allowed">
              <Plus className="w-4 h-4" />
              Via Quote/Contract
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Jobs</h3>
              <Link
                to="/admin/jobs"
                className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1"
              >
                View All <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Today</span>
                <span className="font-semibold text-orange-600">{stats.todaysJobs}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Scheduled</span>
                <span className="font-semibold text-blue-600">{stats.scheduledJobs}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">In Progress</span>
                <span className="font-semibold text-yellow-600">{stats.inProgressJobs}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Completed</span>
                <span className="font-semibold text-green-600">{stats.completedJobs}</span>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <Link
                to="/admin/jobs/new"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                New Job
              </Link>
              <Link
                to="/admin/jobs/calendar"
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <Calendar className="w-4 h-4" />
                Calendar View
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Customers</h3>
              <Link
                to="/admin/customers"
                className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center gap-1"
              >
                View All <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex items-center gap-4 mb-6">
              <Users className="w-12 h-12 text-blue-500" />
              <div>
                <p className="text-3xl font-bold text-gray-900">{stats.totalCustomers}</p>
                <p className="text-sm text-gray-600">Total Customers</p>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-gray-900">Email Marketing</h4>
                  <Link
                    to="/admin/email-marketing"
                    className="text-orange-500 hover:text-orange-600 text-xs font-medium"
                  >
                    View
                  </Link>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-8 h-8 text-green-500" />
                  <div>
                    <p className="text-xl font-bold text-gray-900">{stats.marketingSubscribers}</p>
                    <p className="text-xs text-gray-600">Email Subscribers</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold text-gray-900">Website Settings</h4>
                  <Link
                    to="/admin/website"
                    className="text-orange-500 hover:text-orange-600 text-xs font-medium"
                  >
                    View
                  </Link>
                </div>
                <div className="flex items-center gap-3">
                  <Globe className="w-8 h-8 text-purple-500" />
                  <div>
                    <p className="text-sm text-gray-600">Content & Specials</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Contract Templates</h3>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <FileText className="w-12 h-12 text-indigo-500" />
              <div>
                <p className="text-sm text-gray-600">Create and manage contract templates</p>
              </div>
            </div>
            <Link
              to="/admin/contract-templates"
              className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <FileText className="w-4 h-4" />
              Manage Templates
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Team Members</h3>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <Users className="w-12 h-12 text-teal-500" />
              <div>
                <p className="text-sm text-gray-600">Manage your team and assignments</p>
              </div>
            </div>
            <Link
              to="/admin/team-members"
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Users className="w-4 h-4" />
              Team Members
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          {recentActivity.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No recent activity</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity) => {
                const Icon = getActivityIcon(activity.type);
                return (
                  <Link
                    key={activity.id}
                    to={activity.link}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className={`p-2 rounded-lg ${
                      activity.type === 'contract' ? 'bg-blue-100' :
                      activity.type === 'quote' ? 'bg-orange-100' :
                      'bg-purple-100'
                    }`}>
                      <Icon className={`w-5 h-5 ${
                        activity.type === 'contract' ? 'text-blue-500' :
                        activity.type === 'quote' ? 'text-orange-500' :
                        'text-purple-500'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900">{activity.title}</p>
                      <p className="text-sm text-gray-500 truncate">{activity.subtitle}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">${activity.amount.toFixed(2)}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(activity.status)}`}>
                        {getStatusLabel(activity.status)}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDate(activity.date)}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
