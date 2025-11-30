import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Phone } from 'lucide-react';

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const scrollToSection = (id: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setIsOpen(false);
  };

  const goHome = () => {
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
    setIsOpen(false);
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/Junk Logo Final.png"
              alt="Parker County Junk Pros"
              className="h-14 w-14"
            />
            <div className="hidden sm:block">
              <div className="font-bold text-gray-900 text-lg leading-tight">
                Parker County<br />Junk Pros
              </div>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <button
              onClick={goHome}
              className="text-gray-700 hover:text-red-600 font-semibold transition-colors"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('services')}
              className="text-gray-700 hover:text-red-600 font-semibold transition-colors"
            >
              Services
            </button>
            <button
              onClick={() => scrollToSection('pricing')}
              className="text-gray-700 hover:text-red-600 font-semibold transition-colors"
            >
              Pricing
            </button>
            <Link
              to="/blog"
              className="text-gray-700 hover:text-red-600 font-semibold transition-colors"
              onClick={() => setIsOpen(false)}
            >
              Blog
            </Link>
            <button
              onClick={() => scrollToSection('quote')}
              className="text-gray-700 hover:text-red-600 font-semibold transition-colors"
            >
              Get Quote
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="text-gray-700 hover:text-red-600 font-semibold transition-colors"
            >
              Contact
            </button>
            <a
              href="tel:6823937838"
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition-colors flex items-center gap-2"
            >
              <Phone className="w-5 h-5" />
              (682) 393-7838
            </a>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-gray-700 hover:text-red-600 transition-colors"
          >
            {isOpen ? <X className="w-8 h-8" /> : <Menu className="w-8 h-8" />}
          </button>
        </div>

        {isOpen && (
          <div className="md:hidden pb-4">
            <div className="flex flex-col gap-4">
              <button
                onClick={goHome}
                className="text-gray-700 hover:text-red-600 font-semibold transition-colors text-left"
              >
                Home
              </button>
              <button
                onClick={() => scrollToSection('services')}
                className="text-gray-700 hover:text-red-600 font-semibold transition-colors text-left"
              >
                Services
              </button>
              <button
                onClick={() => scrollToSection('pricing')}
                className="text-gray-700 hover:text-red-600 font-semibold transition-colors text-left"
              >
                Pricing
              </button>
              <Link
                to="/blog"
                className="text-gray-700 hover:text-red-600 font-semibold transition-colors text-left"
                onClick={() => setIsOpen(false)}
              >
                Blog
              </Link>
              <button
                onClick={() => scrollToSection('quote')}
                className="text-gray-700 hover:text-red-600 font-semibold transition-colors text-left"
              >
                Get Quote
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="text-gray-700 hover:text-red-600 font-semibold transition-colors text-left"
              >
                Contact
              </button>
              <a
                href="tel:6823937838"
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Phone className="w-5 h-5" />
                (682) 393-7838
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
