import { useParams, Link, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Phone, MessageSquare, MapPin, Check, Star, Home, Building2, Sofa, Wrench, Leaf, Trash2 } from 'lucide-react';
import { cities } from '../data/cities';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import SEOHead from '../components/SEOHead';

export default function CityPage() {
  const { citySlug } = useParams<{ citySlug: string }>();
  const city = cities.find(c => c.slug === citySlug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [citySlug]);

  if (!city) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <SEOHead city={city} />
      <section className="bg-gradient-to-b from-gray-900 to-gray-800 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Junk Removal in <span className="text-red-600">{city.name}, TX</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-gray-300">
              Professional, Same-Day Junk Hauling Services in {city.name}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <a
                href="tel:6823937838"
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-xl flex items-center gap-2 justify-center"
              >
                <Phone className="w-6 h-6" />
                Call (682) 393-7838
              </a>
              <a
                href="sms:6823937838"
                className="bg-white hover:bg-gray-100 text-gray-900 font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-xl flex items-center gap-2 justify-center"
              >
                <MessageSquare className="w-6 h-6" />
                Text for Free Quote
              </a>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
                <Star className="w-5 h-5 text-yellow-400" />
                <span className="font-semibold">5-Star Rated</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
                <Check className="w-5 h-5" />
                <span className="font-semibold">Licensed & Insured</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
                <span className="font-semibold">Same-Day Service</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              About Our {city.name} Junk Removal Services
            </h2>
            <p className="text-lg text-gray-700 leading-relaxed mb-6">
              {city.description}
            </p>
            <div className="grid md:grid-cols-2 gap-6 my-8">
              {city.population && (
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="font-bold text-xl text-gray-900 mb-2">Population Served</h3>
                  <p className="text-gray-700">{city.population} residents</p>
                </div>
              )}
              {city.zipCodes && (
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="font-bold text-xl text-gray-900 mb-2">ZIP Codes Served</h3>
                  <p className="text-gray-700">{city.zipCodes.join(', ')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 text-center">
              What We Offer in {city.name}
            </h2>
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              {city.features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3 bg-white p-4 rounded-lg shadow-md">
                  <Check className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                  <span className="text-gray-800 font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 text-center">
              Junk Removal Services in {city.name}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: Home, title: 'Residential', desc: 'Home cleanouts and removals' },
                { icon: Building2, title: 'Commercial', desc: 'Office and business junk' },
                { icon: Sofa, title: 'Furniture', desc: 'Couches, beds, and more' },
                { icon: Wrench, title: 'Appliances', desc: 'Fridges, washers, dryers' },
                { icon: Leaf, title: 'Yard Waste', desc: 'Brush, branches, debris' },
                { icon: Trash2, title: 'Estate Cleanouts', desc: 'Complete property cleanouts' }
              ].map((service, index) => (
                <div key={index} className="bg-gray-50 p-6 rounded-lg text-center hover:shadow-lg transition-shadow">
                  <div className="bg-red-600 w-14 h-14 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <service.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 mb-2">{service.title}</h3>
                  <p className="text-gray-600 text-sm">{service.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-r from-red-600 to-red-700 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Why Choose Parker County Junk Pros in {city.name}?
            </h2>
            <div className="grid md:grid-cols-3 gap-8 my-12">
              <div>
                <div className="text-5xl font-bold mb-2">10+</div>
                <div className="text-red-100">Years Experience</div>
              </div>
              <div>
                <div className="text-5xl font-bold mb-2">1000+</div>
                <div className="text-red-100">Happy Customers</div>
              </div>
              <div>
                <div className="text-5xl font-bold mb-2">100%</div>
                <div className="text-red-100">Satisfaction</div>
              </div>
            </div>
            <p className="text-xl mb-8">
              Local, licensed, and insured. We're your neighbors in Parker County!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="tel:6823937838"
                className="bg-white text-red-600 hover:bg-gray-100 font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-xl flex items-center justify-center gap-2"
              >
                <Phone className="w-6 h-6" />
                Call Now
              </a>
              <a
                href="sms:6823937838"
                className="bg-gray-900 hover:bg-black text-white font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-xl flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-6 h-6" />
                Text Photos for Quote
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 text-center">
              We Also Serve Areas Near {city.name}
            </h2>
            <div className="flex flex-wrap justify-center gap-4">
              {city.nearbyAreas.map((nearbyCity, index) => {
                const nearbyCityData = cities.find(c => c.name === nearbyCity);
                return nearbyCityData ? (
                  <Link
                    key={index}
                    to={`/${nearbyCityData.slug}`}
                    className="bg-white hover:bg-gray-100 px-6 py-3 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-2 font-semibold text-gray-900"
                  >
                    <MapPin className="w-5 h-5 text-red-600" />
                    {nearbyCity}
                  </Link>
                ) : (
                  <div
                    key={index}
                    className="bg-white px-6 py-3 rounded-lg shadow-md flex items-center gap-2 font-semibold text-gray-900"
                  >
                    <MapPin className="w-5 h-5 text-red-600" />
                    {nearbyCity}
                  </div>
                );
              })}
            </div>
            <div className="text-center mt-8">
              <Link
                to="/"
                className="inline-block text-red-600 hover:text-red-700 font-semibold text-lg hover:underline"
              >
                View All Service Areas
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8">
              Frequently Asked Questions - {city.name} Junk Removal
            </h2>
            <div className="space-y-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-bold text-xl text-gray-900 mb-3">
                  How much does junk removal cost in {city.name}?
                </h3>
                <p className="text-gray-700">
                  Our junk removal pricing in {city.name} starts at $75 for single items and ranges from $175-$700 depending on volume. Text us photos to (682) 393-7838 for an instant quote!
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-bold text-xl text-gray-900 mb-3">
                  Do you offer same-day service in {city.name}?
                </h3>
                <p className="text-gray-700">
                  Yes! We offer same-day junk removal service in {city.name} based on availability. Call us at (682) 393-7838 as early as possible to schedule.
                </p>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-bold text-xl text-gray-900 mb-3">
                  What can you remove from my {city.name} property?
                </h3>
                <p className="text-gray-700">
                  We remove furniture, appliances, electronics, mattresses, yard waste, construction debris, and more from {city.name} homes and businesses. Text us photos if you're unsure!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
