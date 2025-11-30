import { Phone, Mail, MapPin, Clock } from 'lucide-react';

export default function Contact() {
  return (
    <section id="contact" className="py-20 bg-gray-900 text-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Get In <span className="text-red-600">Touch</span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Ready to reclaim your space? Contact us today for fast, professional junk removal service.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
          <div className="text-center">
            <div className="bg-red-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">Call Us</h3>
            <a
              href="tel:6823937838"
              className="text-gray-300 hover:text-red-600 transition-colors text-lg"
            >
              (682) 393-7838
            </a>
          </div>

          <div className="text-center">
            <div className="bg-red-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">Email Us</h3>
            <a
              href="mailto:junk@parkercountyjunkpros.co"
              className="text-gray-300 hover:text-red-600 transition-colors break-all"
            >
              junk@parkercountyjunkpros.co
            </a>
          </div>

          <div className="text-center">
            <div className="bg-red-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">Service Area</h3>
            <p className="text-gray-300">
              Weatherford & Parker County
            </p>
          </div>

          <div className="text-center">
            <div className="bg-red-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">Hours</h3>
            <p className="text-gray-300">
              Mon-Sat: 7am-7pm<br />
              Sunday: By Appointment
            </p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:6823937838"
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-xl inline-flex items-center justify-center gap-2"
            >
              <Phone className="w-6 h-6" />
              Call Now
            </a>
            <a
              href="sms:6823937838"
              className="bg-white hover:bg-gray-100 text-gray-900 font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-xl inline-flex items-center justify-center gap-2"
            >
              <Mail className="w-6 h-6" />
              Text for Quote
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
