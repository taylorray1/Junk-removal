import { Check, Truck, Home, Building2 } from 'lucide-react';

const pricingTiers = [
  {
    icon: Truck,
    name: 'Single Item',
    price: '$75-$150',
    description: 'Perfect for one or two items',
    features: [
      'One large item or 2-3 small items',
      'Quick pickup available',
      'No hidden fees',
      'Professional service'
    ]
  },
  {
    icon: Home,
    name: 'Quarter Load',
    price: '$175-$250',
    description: 'Small cleanout projects',
    features: [
      'Fills 1/4 of our truck',
      'Multiple items removed',
      'Same or next-day service',
      'Labor included',
      'Proper disposal'
    ],
    popular: true
  },
  {
    icon: Truck,
    name: 'Half Load',
    price: '$300-$400',
    description: 'Medium-sized projects',
    features: [
      'Fills 1/2 of our truck',
      'Garage or room cleanout',
      'Full crew service',
      'Same or next-day service',
      'Eco-friendly disposal'
    ]
  },
  {
    icon: Building2,
    name: 'Full Load',
    price: '$500-$700',
    description: 'Large cleanout projects',
    features: [
      'Entire truck load',
      'Full estate cleanouts',
      'Multiple rooms',
      'Complete removal service',
      'Donation & recycling options'
    ]
  }
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Transparent <span className="text-red-600">Pricing</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            No hidden fees. No surprises. Just honest pricing for quality service.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto mb-12">
          {pricingTiers.map((tier, index) => (
            <div
              key={index}
              className={`bg-white rounded-xl p-8 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 relative ${
                tier.popular ? 'border-4 border-red-600' : 'border border-gray-200'
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-red-600 text-white px-4 py-1 rounded-full text-sm font-bold">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <div className={`inline-flex p-4 rounded-lg mb-4 ${
                  tier.popular ? 'bg-red-600' : 'bg-gray-900'
                }`}>
                  <tier.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {tier.name}
                </h3>
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {tier.price}
                </div>
                <p className="text-gray-600">
                  {tier.description}
                </p>
              </div>

              <ul className="space-y-3 mb-8">
                {tier.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <a
                href="sms:6823937838"
                className={`block text-center py-3 px-6 rounded-lg font-bold transition-all ${
                  tier.popular
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                }`}
              >
                Get Quote
              </a>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl p-8 max-w-4xl mx-auto shadow-lg">
          <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">
            Additional Services & Information
          </h3>
          <div className="grid md:grid-cols-2 gap-6 text-gray-700">
            <div>
              <h4 className="font-bold text-lg mb-2 text-red-600">Volume-Based Pricing</h4>
              <p>Our pricing is based on how much space your items take up in our truck. The more we haul, the better the value!</p>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-2 text-red-600">Labor Included</h4>
              <p>All prices include loading and hauling. You point, we load. No extra charges for heavy lifting!</p>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-2 text-red-600">Same-Day Service</h4>
              <p>Need it gone today? We offer same-day service based on availability. Call for urgent pickups!</p>
            </div>
            <div>
              <h4 className="font-bold text-lg mb-2 text-red-600">Eco-Friendly Disposal</h4>
              <p>We donate and recycle whenever possible, keeping items out of landfills and helping our community.</p>
            </div>
          </div>
        </div>

        <div className="text-center mt-12">
          <p className="text-gray-600 text-lg mb-4">
            Prices may vary based on item type, weight, and disposal requirements.
          </p>
          <a
            href="sms:6823937838"
            className="inline-block bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-10 rounded-lg text-xl transition-all transform hover:scale-105 shadow-xl"
          >
            Text Photos for Exact Quote
          </a>
        </div>
      </div>
    </section>
  );
}
