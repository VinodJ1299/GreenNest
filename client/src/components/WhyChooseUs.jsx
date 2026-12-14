import { Sprout, ShieldCheck, ShoppingBag, Recycle } from 'lucide-react';

const BENEFITS = [
  {
    icon: Sprout,
    title: 'Quality Plants',
    description:
      'Nursery-raised foliage and flowering plants acclimatized for healthy home growth.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Gardeners',
    description:
      'Trained horticulturalists and garden maintenance specialists you can trust at home.',
  },
  {
    icon: ShoppingBag,
    title: 'Convenient Online Shopping',
    description:
      'Plants, planters, seeds, and care tools organized together in one simple storefront.',
  },
  {
    icon: Recycle,
    title: 'Sustainable Living',
    description:
      'Thoughtful potting mixes, reusable terracotta, and organic-first care practices.',
  },
];

function WhyChooseUs() {
  return (
    <section className="py-16 sm:py-20 bg-cream border-y border-sage/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
            The GreenNest Standard
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold text-forest mt-1.5">
            Why Choose GreenNest?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 bg-white border border-sage/35 rounded-xl"
              >
                <div className="w-11 h-11 rounded-lg bg-cream border border-sage/40 text-forest flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-leaf" />
                </div>
                <h3 className="text-lg font-semibold text-forest">
                  {item.title}
                </h3>
                <p className="text-sm text-ink/75 mt-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;

