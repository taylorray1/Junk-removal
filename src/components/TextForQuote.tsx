import { MessageSquare, Camera, DollarSign, Truck } from 'lucide-react';

export default function TextForQuote() {
  return (
    <section id="quote" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Get Your <span className="text-red-600">Free Quote</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Text us photos of your junk and get a fast, accurate quote. It's that simple!
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          <div className="space-y-8">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-red-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  1
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Camera className="w-6 h-6 text-red-600" />
                  Take Photos
                </h3>
                <p className="text-gray-600 text-lg">
                  Snap a few pictures of the items you need removed. Show us what you've got!
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-red-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  2
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <MessageSquare className="w-6 h-6 text-red-600" />
                  Text Us
                </h3>
                <p className="text-gray-600 text-lg">
                  Send your photos to <a href="sms:6823937838" className="text-red-600 font-bold hover:underline">(682) 393-7838</a> with your address and any details.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-red-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  3
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <DollarSign className="w-6 h-6 text-red-600" />
                  Get Your Quote
                </h3>
                <p className="text-gray-600 text-lg">
                  Receive your free, no-obligation quote within minutes. No surprises!
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-red-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                  4
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Truck className="w-6 h-6 text-red-600" />
                  We Haul It Away
                </h3>
                <p className="text-gray-600 text-lg">
                  Schedule your pickup and we'll handle the heavy lifting. You relax!
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-2xl p-12 text-white shadow-2xl transform hover:scale-105 transition-all">
            <div className="text-center">
              <MessageSquare className="w-20 h-20 mx-auto mb-6" />
              <h3 className="text-3xl font-bold mb-4">
                Ready to Get Started?
              </h3>
              <p className="text-xl mb-8 text-red-100">
                Text your photos now for an instant quote!
              </p>
              <a
                href="sms:6823937838"
                className="inline-block bg-white text-red-600 font-bold py-4 px-10 rounded-lg text-xl hover:bg-gray-100 transition-all transform hover:scale-105 shadow-xl"
              >
                Text (682) 393-7838
              </a>
              <p className="mt-6 text-red-100 text-sm">
                Or call us directly for immediate assistance
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
