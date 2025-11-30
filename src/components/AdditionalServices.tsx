import { Hammer, Package, Tv, Bed, Droplet, Recycle } from 'lucide-react';

const additionalServices = [
  {
    icon: Hammer,
    title: 'Construction Debris Removal',
    keywords: 'construction debris, demo cleanup, renovation waste'
  },
  {
    icon: Bed,
    title: 'Mattress Removal & Disposal',
    keywords: 'mattress pickup, bed disposal, box spring removal'
  },
  {
    icon: Tv,
    title: 'E-Waste & Electronics Recycling',
    keywords: 'TV disposal, computer recycling, electronics removal'
  },
  {
    icon: Package,
    title: 'Storage Unit Cleanouts',
    keywords: 'storage cleanout, abandoned unit cleanup'
  },
  {
    icon: Droplet,
    title: 'Hot Tub & Spa Removal',
    keywords: 'hot tub disposal, jacuzzi removal, spa hauling'
  },
  {
    icon: Recycle,
    title: 'Dumpster Alternative Service',
    keywords: 'no dumpster needed, full-service junk removal'
  }
];

export default function AdditionalServices() {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Additional <span className="text-red-600">Junk Removal Services</span>
            </h2>
            <p className="text-lg text-gray-600">
              We handle specialized junk removal projects throughout Weatherford and Parker County
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {additionalServices.map((service, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-lg p-6 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="bg-red-600 rounded-lg p-3 flex-shrink-0">
                    <service.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 mb-2">
                      {service.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {service.keywords}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-8 text-white text-center">
            <h3 className="text-2xl font-bold mb-4">
              Looking for Something Specific?
            </h3>
            <p className="text-lg mb-6 text-gray-300">
              From hoarding cleanup to light demolition services, we handle all types of junk removal projects in Weatherford, TX. Call or text us to discuss your specific needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="tel:6823937838"
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-all"
              >
                Call (682) 393-7838
              </a>
              <a
                href="sms:6823937838"
                className="bg-white hover:bg-gray-100 text-gray-900 font-bold py-3 px-8 rounded-lg transition-all"
              >
                Text for Quote
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
