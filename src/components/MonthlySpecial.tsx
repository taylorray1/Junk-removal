import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Sparkles, Phone, MessageSquare } from 'lucide-react';

interface MonthlySpecial {
  id: string;
  title: string;
  subtitle: string;
  discount_text: string;
  discount_subtext: string;
  valid_dates: string;
  description: string;
  terms: string;
  background_color: string;
}

export default function MonthlySpecial() {
  const [special, setSpecial] = useState<MonthlySpecial | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActiveSpecial();
  }, []);

  const fetchActiveSpecial = async () => {
    try {
      const { data, error } = await supabase
        .from('monthly_specials')
        .select('*')
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;
      setSpecial(data);
    } catch (error) {
      console.error('Error fetching special:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return null;
  }

  if (!special) {
    return null;
  }

  const backgroundColor = special.background_color || '#dc2626';
  const lighterColor = backgroundColor + 'dd';
  const darkerColor = backgroundColor;

  return (
    <section
      className="relative text-white overflow-hidden"
      style={{
        background: `linear-gradient(to right, ${darkerColor}, ${lighterColor}, ${darkerColor})`
      }}
    >
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')]"></div>
      </div>

      <div className="container mx-auto px-4 py-12 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            {special.subtitle && (
              <div className="inline-flex items-center gap-2 bg-yellow-400 text-gray-900 font-bold px-6 py-2 rounded-full mb-4 shadow-lg animate-pulse">
                <Sparkles className="w-5 h-5" />
                <span className="text-sm uppercase tracking-wider">{special.subtitle}</span>
                <Sparkles className="w-5 h-5" />
              </div>
            )}

            <h2 className="text-4xl md:text-6xl font-bold mb-4">
              {special.title}
            </h2>

            <div
              className="inline-block px-8 py-4 rounded-2xl shadow-2xl transform hover:scale-105 transition-transform"
              style={{ backgroundColor: 'white', color: backgroundColor }}
            >
              <p className="text-5xl md:text-7xl font-black">{special.discount_text}</p>
              {special.discount_subtext && (
                <p className="text-xl md:text-2xl font-bold mt-2">{special.discount_subtext}</p>
              )}
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border-2 border-white/30">
            <p className="text-2xl md:text-3xl font-bold text-center mb-6">
              {special.valid_dates}
            </p>

            {special.description && (
              <p className="text-lg md:text-xl text-center mb-8 text-white/90">
                {special.description}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="tel:6823937838"
                className="bg-white font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-xl flex items-center gap-2 justify-center hover:bg-gray-100"
                style={{ color: backgroundColor }}
              >
                <Phone className="w-6 h-6" />
                Call Now & Save!
              </a>
              <a
                href={`sms:6823937838?body=I'd like to get a quote for the ${special.subtitle || 'special'}!`}
                className="bg-gray-900 hover:bg-black text-white font-bold py-4 px-8 rounded-lg text-lg transition-all transform hover:scale-105 shadow-xl flex items-center gap-2 justify-center"
              >
                <MessageSquare className="w-6 h-6" />
                Text for Quote
              </a>
            </div>

            {special.terms && (
              <p className="text-center text-sm mt-6 text-white/80">
                {special.terms}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
