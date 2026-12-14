import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { GARDENING_SERVICES } from '../data/services';
import ServiceCard from './ServiceCard';

function GardeningServices() {
  return (
    <section className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
              Professional Care
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-forest mt-1.5">
              Gardening Services
            </h2>
            <p className="text-sm sm:text-base text-ink/75 mt-2 max-w-2xl">
              From balcony makeovers to routine lawn upkeep, explore our
              on-demand gardening services tailored for home spaces.
            </p>
          </div>

          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-leaf transition-colors shrink-0"
          >
            <span>All services</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {GARDENING_SERVICES.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default GardeningServices;

