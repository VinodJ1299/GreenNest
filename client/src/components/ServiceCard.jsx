import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';

function ServiceCard({ service }) {
  return (
    <article className="group flex flex-col bg-white border border-sage/35 rounded-xl overflow-hidden hover:border-leaf/60 transition-colors">
      <div className="aspect-[16/10] w-full overflow-hidden bg-cream">
        <img
          src={service.image}
          alt={service.alt}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-forest">{service.title}</h3>
          <p className="text-sm text-ink/75 mt-2 leading-relaxed">
            {service.description}
          </p>
        </div>

        <div className="pt-3 border-t border-sage/25 flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-ink/55 font-medium">
              Starting at
            </span>
            <span className="text-lg font-bold text-forest">
              &#8377;{service.startingPrice.toLocaleString('en-IN')}
            </span>
          </div>

          <Link
            to={`/services?service=${service.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors"
          >
            <Calendar className="w-4 h-4" />
            <span>Book Now</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ServiceCard;

