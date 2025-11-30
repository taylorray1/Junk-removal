import { Shield, Clock, DollarSign, ThumbsUp, Recycle, Users } from 'lucide-react';

const benefits = [
  {
    icon: Clock,
    title: 'Same-Day Service',
    description: 'Need it gone today? We offer same-day junk removal service in Weatherford and Parker County.'
  },
  {
    icon: DollarSign,
    title: 'Upfront Pricing',
    description: 'No hidden fees or surprises. Text us photos for an instant, accurate quote before we arrive.'
  },
  {
    icon: ThumbsUp,
    title: 'Licensed & Insured',
    description: 'Fully licensed and insured professionals you can trust with your property and belongings.'
  },
  {
    icon: Recycle,
    title: 'Eco-Friendly',
    description: 'We donate and recycle whenever possible, keeping items out of landfills and helping our community.'
  },
  {
    icon: Users,
    title: 'Locally Owned',
    description: 'Parker County locals serving Parker County families and businesses with pride and integrity.'
  },
  {
    icon: Shield,
    title: 'No Heavy Lifting',
    description: 'We do all the work! Just point to what needs to go and our team handles the rest.'
  }
];

export default function WhyChooseUs() {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Why Choose <span className="text-red-600">Parker County Junk Pros?</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We're not just another junk removal company. We're your neighbors committed to exceptional service.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="flex gap-4 p-6 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex-shrink-0">
                <div className="w-14 h-14 bg-red-600 rounded-lg flex items-center justify-center">
                  <benefit.icon className="w-7 h-7 text-white" />
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {benefit.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-gradient-to-r from-red-600 to-red-700 rounded-2xl p-8 md:p-12 text-white text-center max-w-4xl mx-auto shadow-2xl">
          <h3 className="text-3xl md:text-4xl font-bold mb-4">
            Over 10+ Years of Experience
          </h3>
          <p className="text-xl md:text-2xl mb-6 text-red-100">
            Serving Weatherford and Parker County with Professional, Reliable Junk Removal
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <div className="text-center">
              <div className="text-4xl font-bold">1000+</div>
              <div className="text-red-100">Happy Customers</div>
            </div>
            <div className="hidden sm:block w-px h-12 bg-red-400"></div>
            <div className="text-center">
              <div className="text-4xl font-bold">Same Day</div>
              <div className="text-red-100">Service Available</div>
            </div>
            <div className="hidden sm:block w-px h-12 bg-red-400"></div>
            <div className="text-center">
              <div className="text-4xl font-bold">100%</div>
              <div className="text-red-100">Satisfaction Guaranteed</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
