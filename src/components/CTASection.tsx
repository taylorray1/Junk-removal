import { Phone, MessageSquare, Clock } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="py-20 bg-gradient-to-br from-red-600 to-red-700 text-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')]"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <Clock className="w-16 h-16 mx-auto mb-6" />
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Reclaim Your Space?
          </h2>
          <p className="text-xl md:text-2xl mb-8 text-red-100">
            Don't let junk take over your home or business. Get it removed today!
          </p>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 mb-10">
            <h3 className="text-2xl font-bold mb-4">Special Offer: Same-Day Service Available!</h3>
            <p className="text-lg text-red-100 mb-6">
              Call before 12pm and we can often provide same-day junk removal in Weatherford and Parker County
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:6823937838"
              className="bg-white text-red-600 hover:bg-gray-100 font-bold py-5 px-10 rounded-lg text-xl transition-all transform hover:scale-105 shadow-2xl flex items-center justify-center gap-3"
            >
              <Phone className="w-7 h-7" />
              Call (682) 393-7838
            </a>
            <a
              href="sms:6823937838"
              className="bg-gray-900 hover:bg-black text-white font-bold py-5 px-10 rounded-lg text-xl transition-all transform hover:scale-105 shadow-2xl flex items-center justify-center gap-3"
            >
              <MessageSquare className="w-7 h-7" />
              Text for Quote
            </a>
          </div>

          <p className="mt-8 text-red-100 text-lg">
            Average response time: Under 5 minutes during business hours
          </p>
        </div>
      </div>
    </section>
  );
}
