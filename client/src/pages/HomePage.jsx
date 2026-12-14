import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import CategorySection from '../components/CategorySection';
import FeaturedProducts from '../components/FeaturedProducts';
import GardeningServices from '../components/GardeningServices';
import WhyChooseUs from '../components/WhyChooseUs';
import Testimonials from '../components/Testimonials';
import Newsletter from '../components/Newsletter';
import Footer from '../components/Footer';

function HomePage({ cartCount, onAddToCart, apiStatus }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <Navbar cartCount={cartCount} />
      <main className="flex-1">
        <Hero />
        <CategorySection />
        <FeaturedProducts onAddToCart={onAddToCart} />
        <GardeningServices />
        <WhyChooseUs />
        <Testimonials />
        <Newsletter />
      </main>
      <Footer apiStatus={apiStatus} />
    </div>
  );
}

export default HomePage;
