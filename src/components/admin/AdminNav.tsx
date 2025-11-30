import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, LogOut, Home, DollarSign, Receipt, Users, Mail, Calendar, Briefcase, Globe } from 'lucide-react';

export default function AdminNav() {
  const location = useLocation();
  const { signOut } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link to="/admin/dashboard" className="flex items-center gap-2">
              <img src="/Junk Logo Final.png" alt="Logo" className="h-10 w-10" />
              <span className="font-bold text-xl text-gray-900">Admin Portal</span>
            </Link>

            <div className="hidden md:flex items-center gap-4">
              <Link
                to="/admin/jobs"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                  location.pathname.startsWith('/admin/job') || location.pathname.startsWith('/admin/team')
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Calendar className="w-5 h-5" />
                Jobs
              </Link>

              <Link
                to="/admin/quotes"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                  location.pathname.startsWith('/admin/quote')
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <DollarSign className="w-5 h-5" />
                Quotes
              </Link>

              <Link
                to="/admin/dashboard"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                  location.pathname.startsWith('/admin/contract') || isActive('/admin/dashboard')
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <FileText className="w-5 h-5" />
                Contracts
              </Link>

              <Link
                to="/admin/invoices"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                  location.pathname.startsWith('/admin/invoice')
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Receipt className="w-5 h-5" />
                Invoices
              </Link>

              <Link
                to="/admin/customers"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                  isActive('/admin/customers')
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Users className="w-5 h-5" />
                Customers
              </Link>

              <Link
                to="/admin/email-marketing"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                  location.pathname.startsWith('/admin/email') || location.pathname.startsWith('/admin/quote-followups')
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Mail className="w-5 h-5" />
                Marketing
              </Link>

              <Link
                to="/admin/website"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
                  isActive('/admin/website')
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Globe className="w-5 h-5" />
                Website
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-gray-700 hover:text-orange-500 font-semibold flex items-center gap-2 transition-colors"
            >
              <Home className="w-5 h-5" />
              <span className="hidden sm:inline">Website</span>
            </Link>

            <button
              onClick={() => signOut()}
              className="text-gray-700 hover:text-red-600 font-semibold flex items-center gap-2 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
