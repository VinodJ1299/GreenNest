import { useState } from 'react';
import { Mail, Info } from 'lucide-react';

function Newsletter() {
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNotice({
        type: 'error',
        text: 'Please enter a valid email address.',
      });
      return;
    }

    setNotice({
      type: 'info',
      text: 'Newsletter subscriptions are coming soon. Backend subscription is not yet connected.',
    });
  };

  return (
    <section className="py-16 sm:py-20 bg-cream border-t border-sage/30">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white border border-sage/40 text-forest mb-4">
          <Mail className="w-5 h-5 text-leaf" />
        </div>

        <h2 className="text-3xl sm:text-4xl font-semibold text-forest">
          Seasonal Care Tips &amp; Arrivals
        </h2>
        <p className="text-sm sm:text-base text-ink/75 mt-2.5 max-w-xl mx-auto">
          Stay updated on seasonal plant care guides, fresh nursery arrivals,
          and gardening service availability.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-7 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (notice) setNotice(null);
            }}
            placeholder="Enter your email address"
            aria-label="Email address for newsletter"
            className="flex-1 px-4 py-3 rounded-md bg-white border border-sage/60 text-sm text-ink placeholder:text-ink/50 focus:outline-none focus:border-forest"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf transition-colors shrink-0"
          >
            Subscribe
          </button>
        </form>

        {notice && (
          <div
            role="status"
            className={`mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm ${
              notice.type === 'error'
                ? 'bg-red-50 text-red-800 border border-red-200'
                : 'bg-white text-forest border border-sage/50'
            }`}
          >
            <Info className="w-4 h-4 shrink-0 text-leaf" />
            <span>{notice.text}</span>
          </div>
        )}
      </div>
    </section>
  );
}

export default Newsletter;

