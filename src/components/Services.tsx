import { Trash2, Home, Building2, Leaf, Sofa, Wrench } from 'lucide-react';

const services = [
  {
    icon: Home,
    title: 'Residential Junk Removal',
    description: 'Clean out your Weatherford home, garage, attic, or basement. We haul away furniture, appliances, and more with same-day service available.'
  },
  {
    icon: Building2,
    title: 'Commercial Cleanouts',
    description: 'Office furniture, equipment, and commercial waste removal for businesses of all sizes.'
  },
  {
    icon: Sofa,
    title: 'Furniture Removal Weatherford',
    description: 'Couch removal, mattress disposal, table hauling - we remove all types of furniture quickly and affordably.'
  },
  {
    icon: Wrench,
    title: 'Appliance Disposal & Removal',
    description: 'Refrigerator, washer, dryer, stove removal. We handle heavy appliances with eco-friendly disposal methods.'
  },
  {
    icon: Leaf,
    title: 'Yard Waste & Brush Removal',
    description: 'Brush, branches, leaves, tree limbs, and yard debris hauling services for Weatherford properties.'
  },
  {
    icon: Trash2,
    title: 'Estate & Property Cleanouts',
    description: 'Full estate cleanouts, foreclosure cleanups, and hoarding removal services with compassionate care.'
  }
];

export default function Services() {
  return (
    <section id="services" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Junk Removal <span className="text-red-600">Services</span> in Weatherford, TX
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            From single-item pickups to full property cleanouts in Parker County, we handle residential and commercial junk removal with professionalism and care.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div
              key={index}
              className="bg-white rounded-lg p-8 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-2 border-t-4 border-red-600"
            >
              <div className="bg-red-600 w-16 h-16 rounded-lg flex items-center justify-center mb-6">
                <service.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {service.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
