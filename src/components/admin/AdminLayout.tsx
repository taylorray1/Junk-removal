import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, LogOut, Home, DollarSign, Receipt, Users, Mail, LayoutDashboard, Wallet, Calendar, Globe, UserCog, ChevronDown, ChevronRight } from 'lucide-react';

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const { signOut } = useAuth();
  const [marketingExpanded, setMarketingExpanded] = useState(
    location.pathname === '/admin/email-marketing' || location.pathname === '/admin/website'
  );

  const isActive = (path: string) => location.pathname === path;
  const isPathActive = (pathStart: string) => location.pathname.startsWith(pathStart);

  const menuItems = [
    {
      path: '/admin/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      isActive: isActive('/admin/dashboard'),
    },
    {
      path: '/admin/jobs',
      label: 'Jobs',
      icon: Calendar,
      isActive: isPathActive('/admin/job'),
    },
    {
      path: '/admin/contracts',
      label: 'Contracts',
      icon: FileText,
      isActive: isPathActive('/admin/contract'),
    },
    {
      path: '/admin/quotes',
      label: 'Quotes',
      icon: DollarSign,
      isActive: isPathActive('/admin/quote'),
    },
    {
      path: '/admin/invoices',
      label: 'Invoices',
      icon: Receipt,
      isActive: isPathActive('/admin/invoice'),
    },
    {
      path: '/admin/expenses',
      label: 'Expenses',
      icon: Wallet,
      isActive: isPathActive('/admin/expense'),
    },
    {
      path: '/admin/customers',
      label: 'Customers',
      icon: Users,
      isActive: isActive('/admin/customers'),
    },
    {
      path: '/admin/team-members',
      label: 'Team Members',
      icon: UserCog,
      isActive: isActive('/admin/team-members'),
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white shadow-lg flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <Link to="/admin/dashboard" className="flex items-center gap-3">
            <img src="/Junk Logo Final.png" alt="Logo" className="h-10 w-10" />
            <div>
              <div className="font-bold text-lg text-gray-900">Admin Portal</div>
              <div className="text-xs text-gray-500">Parker County Junk</div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                  item.isActive
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* Marketing with Submenu */}
          <div>
            <button
              onClick={() => setMarketingExpanded(!marketingExpanded)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg font-medium transition-all ${
                isActive('/admin/email-marketing') || isActive('/admin/website')
                  ? 'bg-red-600 text-white shadow-lg'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5" />
                <span>Marketing</span>
              </div>
              {marketingExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>

            {marketingExpanded && (
              <div className="ml-4 mt-1 space-y-1">
                <Link
                  to="/admin/email-marketing"
                  className={`flex items-center gap-3 px-4 py-2 rounded-lg font-medium transition-all ${
                    isActive('/admin/email-marketing')
                      ? 'bg-red-500 text-white'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  <span>Email Campaigns</span>
                </Link>
                <Link
                  to="/admin/website"
                  className={`flex items-center gap-3 px-4 py-2 rounded-lg font-medium transition-all ${
                    isActive('/admin/website')
                      ? 'bg-red-500 text-white'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <span>Website Settings</span>
                </Link>
              </div>
            )}
          </div>
        </nav>

        <div className="p-4 border-t border-gray-200 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 font-medium transition-colors"
          >
            <Home className="w-5 h-5" />
            <span>View Website</span>
          </Link>
          <button
            onClick={() => signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 font-medium transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
