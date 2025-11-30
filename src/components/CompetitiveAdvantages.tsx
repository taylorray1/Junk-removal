import { DollarSign, Truck, Heart, Award, Shield, Clock } from 'lucide-react';

export default function CompetitiveAdvantages() {
  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 to-white">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Weatherford Residents Choose Us
            </h2>
            <p className="text-lg text-gray-600">
              The best junk removal service near you with transparent pricing and exceptional customer service
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            <div className="text-center">
              <div className="bg-red-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Free Quotes - No Hidden Fees
              </h3>
              <p className="text-gray-700">
                Text photos for instant pricing. What we quote is what you pay. Starting at just $75 for single items.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-red-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Same-Day Junk Removal Available
              </h3>
              <p className="text-gray-700">
                Call before noon for same-day service. We work around your schedule, including weekends.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-red-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Locally Owned & Operated
              </h3>
              <p className="text-gray-700">
                Parker County locals serving our community. We live here, work here, and care about our neighbors.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-red-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                70% Diverted from Landfills
              </h3>
              <p className="text-gray-700">
                We recycle, donate, and repurpose up to 70% of items removed. Eco-friendly junk removal you can feel good about.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-red-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Licensed & Insured
              </h3>
              <p className="text-gray-700">
                Fully licensed and insured for your protection. Professional service you can trust.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-red-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                10+ Years Experience
              </h3>
              <p className="text-gray-700">
                Over a decade serving Weatherford. 1000+ satisfied customers and counting.
              </p>
            </div>
          </div>

          <div className="bg-red-600 rounded-xl p-8 text-white text-center">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              Ready to Experience the Difference?
            </h3>
            <p className="text-xl mb-6">
              Join hundreds of satisfied Weatherford customers who trust Parker County Junk Pros for their junk removal needs.
            </p>
            <a
              href="sms:6823937838"
              className="inline-block bg-white text-red-600 hover:bg-gray-100 font-bold py-4 px-10 rounded-lg text-lg transition-all transform hover:scale-105"
            >
              Text Photos for Instant Quote
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
