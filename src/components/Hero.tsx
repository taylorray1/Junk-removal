import { Phone, Mail, MessageSquare } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative bg-gradient-to-b from-gray-900 to-gray-800 text-white overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')]"></div>
      </div>

      <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
        <div className="flex flex-col items-center text-center">
          <img
            src="/Junk Logo Final.png"
            alt="Parker County Junk Pros"
            className="w-64 h-64 md:w-80 md:h-80 mb-8 drop-shadow-2xl"
          />

          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            <span className="text-red-600">Junk Removal</span> Parker County, TX
          </h1>

          <p className="text-xl md:text-2xl mb-6 text-gray-300 max-w-3xl">
            Professional Junk Removal Services Across Parker County - Same-Day Service, Free Quotes! Locally Owned & Eco-Friendly.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 mb-8 text-sm md:text-base">
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
              <span className="text-2xl">⭐</span>
              <span className="font-semibold">5-Star Rated</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
              <span className="text-2xl">✓</span>
              <span className="font-semibold">Locally Owned</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
              <span className="text-2xl">🚛</span>
              <span className="font-semibold">Same-Day Available</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
              <span className="text-2xl">♻️</span>
              <span className="font-semibold">Eco-Friendly</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <a
              href="tel:6823937838"
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-xl flex items-center gap-2 justify-center"
            >
              <Phone className="w-6 h-6" />
              Call (682) 393-7838
            </a>

            <a
              href="#quote"
              className="bg-white hover:bg-gray-100 text-gray-900 font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-xl flex items-center gap-2 justify-center"
            >
              <MessageSquare className="w-6 h-6" />
              Text for Free Quote
            </a>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 text-gray-300">
            <a href="tel:6823937838" className="flex items-center gap-2 hover:text-red-600 transition-colors">
              <Phone className="w-5 h-5" />
              <span>(682) 393-7838</span>
            </a>
            <a href="mailto:junk@parkercountyjunkpros.co" className="flex items-center gap-2 hover:text-red-600 transition-colors">
              <Mail className="w-5 h-5" />
              <span>junk@parkercountyjunkpros.co</span>
            </a>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
        </svg>
      </div>
    </section>
  );
}
