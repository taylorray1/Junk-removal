import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cities } from '../data/cities';

export default function ServiceAreas() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            <span className="text-red-600">Service Areas</span> in Parker County
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Proudly serving Weatherford and surrounding communities in Parker County and beyond
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
            {cities.map((city, index) => (
              <Link
                key={index}
                to={`/${city.slug}`}
                className="bg-white rounded-lg p-4 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-1 border-l-4 border-red-600"
              >
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <span className="font-semibold text-gray-900">{city.name}</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="bg-white rounded-xl p-8 shadow-lg text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Don't See Your Area?
            </h3>
            <p className="text-lg text-gray-600 mb-6">
              We service many areas throughout North Texas. Call us to check if we serve your location!
            </p>
            <a
              href="tel:6823937838"
              className="inline-block bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105"
            >
              Call (682) 393-7838
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
