import { useState } from 'react';
import { Mail, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function EmailSignup() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const { error } = await supabase
        .from('email_subscribers')
        .insert({
          email,
          source_page: window.location.pathname,
          confirmed: true
        });

      if (error) {
        if (error.code === '23505') {
          setMessage("You're already subscribed!");
          setStatus('success');
        } else {
          throw error;
        }
      } else {
        setMessage('Thanks for subscribing! Stay tuned for special offers.');
        setStatus('success');
        setEmail('');
      }
    } catch (error) {
      console.error('Subscription error:', error);
      setMessage('Something went wrong. Please try again.');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-8 text-center">
        <CheckCircle className="w-16 h-16 text-white mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-white mb-2">You're In!</h3>
        <p className="text-green-50 text-lg">{message}</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-lg p-8 shadow-xl">
      <div className="text-center mb-6">
        <Mail className="w-12 h-12 text-white mx-auto mb-4" />
        <h3 className="text-3xl font-bold text-white mb-2">
          Get Exclusive Deals
        </h3>
        <p className="text-red-50 text-lg">
          Join our mailing list for special offers, seasonal discounts, and junk removal tips!
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="flex-1 px-6 py-4 rounded-lg text-gray-900 text-lg focus:outline-none focus:ring-4 focus:ring-white/50"
          />
          <button
            type="submit"
            disabled={status === 'loading'}
            className="bg-white text-red-600 font-bold px-8 py-4 rounded-lg text-lg hover:bg-gray-100 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
          </button>
        </div>
        {status === 'error' && (
          <p className="text-red-100 text-center">{message}</p>
        )}
        <p className="text-red-100 text-sm text-center">
          We respect your privacy. Unsubscribe anytime.
        </p>
      </form>
    </div>
  );
}
