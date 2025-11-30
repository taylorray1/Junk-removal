import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black text-gray-300 py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <p className="font-bold text-white text-lg mb-1">Parker County Junk Pros</p>
            <p className="text-sm">Professional Junk Removal Services</p>
          </div>

          <div className="text-center">
            <p className="text-sm">
              &copy; {currentYear} Parker County Junk Pros. All rights reserved.
            </p>
          </div>

          <div className="text-center md:text-right">
            <p className="text-sm">
              Serving Weatherford & Parker County, TX
            </p>
          </div>
        </div>

        <div className="text-center mt-6 pt-6 border-t border-gray-800">
          <Link
            to="/admin/login"
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
