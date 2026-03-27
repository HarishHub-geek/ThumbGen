import SEO from '../components/SEO';
import HeroSection from '../sections/HeroSection';
import FeaturesSection from '../sections/FeaturesSection';
import TestimonialSection from '../sections/TestimonialSection';
import PricingSection from '../sections/PricingSection';
import ContactSection from '../sections/ContactSection';
import CTASection from '../sections/CTASection';

export default function HomePage() {
    return (
        <>
            <SEO 
                title="ThumbGen - Free AI YouTube Thumbnail Generator" 
                description="Create stunning, high-converting YouTube thumbnails instantly using AI. Maximize your click-through rate with beautiful, free thumbnails in seconds." 
                keywords="thumbnail generator, AI thumbnail maker, free thumbnail maker, custom thumbnails" 
            />
            <HeroSection />
            <FeaturesSection />
            <TestimonialSection />
            <PricingSection />
            <ContactSection />
            <CTASection />
        </>
    );
}
