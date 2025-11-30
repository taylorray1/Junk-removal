import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Component, ReactNode } from 'react';
import HomePage from './pages/HomePage';
import CityPage from './pages/CityPage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import ContractViewPage from './pages/ContractViewPage';
import QuoteViewPage from './pages/QuoteViewPage';
import InvoiceViewPage from './pages/InvoiceViewPage';
import LoginPage from './pages/admin/LoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import ContractsPage from './pages/admin/ContractsPage';
import CreateContractPage from './pages/admin/CreateContractPage';
import ContractDetailPage from './pages/admin/ContractDetailPage';
import QuotesPage from './pages/admin/QuotesPage';
import CreateQuotePage from './pages/admin/CreateQuotePage';
import QuoteDetailPage from './pages/admin/QuoteDetailPage';
import InvoicesPage from './pages/admin/InvoicesPage';
import InvoiceDetailPage from './pages/admin/InvoiceDetailPage';
import EditInvoicePage from './pages/admin/EditInvoicePage';
import ExpensesPage from './pages/admin/ExpensesPage';
import ExpenseFormPage from './pages/admin/ExpenseFormPage';
import CustomersPage from './pages/admin/CustomersPage';
import EmailMarketingPage from './pages/admin/EmailMarketingPage';
import QuoteFollowUpsPage from './pages/admin/QuoteFollowUpsPage';
import JobsPage from './pages/admin/JobsPage';
import CreateJobPage from './pages/admin/CreateJobPage';
import JobDetailPage from './pages/admin/JobDetailPage';
import JobsCalendarPage from './pages/admin/JobsCalendarPage';
import TeamMembersPage from './pages/admin/TeamMembersPage';
import WebsiteSettingsPage from './pages/admin/WebsiteSettingsPage';
import ContractTemplatesPage from './pages/admin/ContractTemplatesPage';
import ProtectedRoute from './components/admin/ProtectedRoute';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl p-8 max-w-2xl">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h1>
            <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
              {this.state.error?.toString()}
            </pre>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 bg-orange-500 text-white px-6 py-2 rounded-lg"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/contract/:token" element={<ContractViewPage />} />
          <Route path="/quote/:token" element={<QuoteViewPage />} />
          <Route path="/invoice/:token" element={<InvoiceViewPage />} />
          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="/admin/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/admin/contracts" element={<ProtectedRoute><ContractsPage /></ProtectedRoute>} />
          <Route path="/admin/contracts/new" element={<ProtectedRoute><CreateContractPage /></ProtectedRoute>} />
          <Route path="/admin/contracts/:id" element={<ProtectedRoute><ContractDetailPage /></ProtectedRoute>} />
          <Route path="/admin/quotes" element={<ProtectedRoute><QuotesPage /></ProtectedRoute>} />
          <Route path="/admin/quotes/new" element={<ProtectedRoute><CreateQuotePage /></ProtectedRoute>} />
          <Route path="/admin/quotes/:id" element={<ProtectedRoute><QuoteDetailPage /></ProtectedRoute>} />
          <Route path="/admin/invoices" element={<ProtectedRoute><InvoicesPage /></ProtectedRoute>} />
          <Route path="/admin/invoices/:id" element={<ProtectedRoute><InvoiceDetailPage /></ProtectedRoute>} />
          <Route path="/admin/invoices/:id/edit" element={<ProtectedRoute><EditInvoicePage /></ProtectedRoute>} />
          <Route path="/admin/expenses" element={<ProtectedRoute><ExpensesPage /></ProtectedRoute>} />
          <Route path="/admin/expenses/new" element={<ProtectedRoute><ExpenseFormPage /></ProtectedRoute>} />
          <Route path="/admin/expenses/:id/edit" element={<ProtectedRoute><ExpenseFormPage /></ProtectedRoute>} />
          <Route path="/admin/customers" element={<ProtectedRoute><CustomersPage /></ProtectedRoute>} />
          <Route path="/admin/email-marketing" element={<ProtectedRoute><EmailMarketingPage /></ProtectedRoute>} />
          <Route path="/admin/quote-followups" element={<ProtectedRoute><QuoteFollowUpsPage /></ProtectedRoute>} />
          <Route path="/admin/jobs" element={<ProtectedRoute><JobsPage /></ProtectedRoute>} />
          <Route path="/admin/jobs/new" element={<ProtectedRoute><CreateJobPage /></ProtectedRoute>} />
          <Route path="/admin/jobs/calendar" element={<ProtectedRoute><JobsCalendarPage /></ProtectedRoute>} />
          <Route path="/admin/jobs/:id" element={<ProtectedRoute><JobDetailPage /></ProtectedRoute>} />
          <Route path="/admin/team-members" element={<ProtectedRoute><TeamMembersPage /></ProtectedRoute>} />
          <Route path="/admin/website" element={<ProtectedRoute><WebsiteSettingsPage /></ProtectedRoute>} />
          <Route path="/admin/contract-templates" element={<ProtectedRoute><ContractTemplatesPage /></ProtectedRoute>} />
          <Route path="/:citySlug" element={<CityPage />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
