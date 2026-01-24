import React from 'react';
import { Star, Award, Users, TrendingUp } from 'lucide-react';

/**
 * Statistics Section Component
 * Displays key metrics and achievements
 */
export const StatsSection: React.FC = () => {
    const stats = [
        {
            value: '12+',
            label: 'Years Experience',
            icon: Award
        },
        {
            value: '5000+',
            label: 'Happy Clients',
            icon: Users
        },
        {
            value: '3',
            label: 'Master Barbers',
            icon: Users
        },
        {
            value: '4.9',
            label: 'Average Rating',
            icon: Star,
            showIcon: true
        }
    ];

    return (
        <section className="py-16 bg-surface-dark border-y border-white/5">
            <div className="container mx-auto px-6 md:px-12">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <div key={index} className="group">
                                <div className="flex items-center justify-center gap-2">
                                    <h3 className="text-4xl md:text-5xl font-display text-primary group-hover:scale-110 transition-transform duration-300 inline-block">
                                        {stat.value}
                                    </h3>
                                    {stat.showIcon && (
                                        <Icon size={20} className="text-primary fill-primary" />
                                    )}
                                </div>
                                <p className="text-zinc-400 text-xs md:text-sm uppercase mt-2 tracking-widest font-bold">
                                    {stat.label}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

/**
 * Instagram Feed Section Component
 */
export const InstagramFeed: React.FC = () => {
    const instagramImages = [
        'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=400',
        'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=400',
        'https://images.unsplash.com/photo-1583542225031-4884a04927ba?w=400',
        'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=400'
    ];

    return (
        <section className="py-24 bg-[#12110d]">
            <div className="container mx-auto px-6 md:px-12">
                <div className="text-center mb-12">
                    <h2 className="text-5xl font-display text-white mb-4">Follow Us</h2>
                    <a
                        href="https://instagram.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary text-sm uppercase tracking-widest hover:text-white transition-colors"
                    >
                        @vbarber_nyc
                    </a>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {instagramImages.map((image, index) => (
                        <div
                            key={index}
                            className="aspect-square overflow-hidden cursor-pointer group"
                        >
                            <img
                                src={image}
                                alt={`Instagram post ${index + 1}`}
                                loading="lazy"
                                className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-500"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

/**
 * Testimonials Section Component
 */
export const TestimonialsSection: React.FC = () => {
    const testimonials = [
        {
            name: 'Alex Thompson',
            role: 'Regular Client',
            text: 'Best barbershop in NYC! Marcus always knows exactly what I want. The atmosphere is professional yet relaxed.',
            rating: 5
        },
        {
            name: 'James Wilson',
            role: 'First Time Client',
            text: 'Sarah gave me the best haircut I\'ve ever had. The attention to detail is incredible. Will definitely be back!',
            rating: 5
        },
        {
            name: 'Michael Roberts',
            role: 'Monthly Visitor',
            text: 'Elias is a master at beard sculpting. The hot towel shave is an experience everyone should try at least once.',
            rating: 5
        }
    ];

    return (
        <section className="py-24 bg-surface-dark">
            <div className="container mx-auto px-6 md:px-12">
                <div className="text-center mb-16">
                    <span className="text-primary text-xs font-bold uppercase tracking-widest">Testimonials</span>
                    <h2 className="text-5xl font-display uppercase text-white mt-2">What Clients Say</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {testimonials.map((testimonial, index) => (
                        <div
                            key={index}
                            className="bg-[#12110d] border border-white/10 p-8 hover:border-primary/50 transition-colors"
                        >
                            <div className="flex gap-1 mb-4">
                                {[...Array(testimonial.rating)].map((_, i) => (
                                    <Star key={i} size={16} className="text-primary fill-primary" />
                                ))}
                            </div>
                            <p className="text-zinc-300 font-body text-sm leading-relaxed mb-6">
                                "{testimonial.text}"
                            </p>
                            <div className="border-t border-white/10 pt-4">
                                <p className="text-white font-display text-sm uppercase">{testimonial.name}</p>
                                <p className="text-zinc-500 text-xs uppercase tracking-wider mt-1">{testimonial.role}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

/**
 * Heritage & Tradition Section Component
 * Showcases the traditional barbershop atmosphere with vintage images
 */
export const HeritageSection: React.FC = () => {
    return (
        <section className="py-24 bg-[#12110d] overflow-hidden">
            <div className="container mx-auto px-6 md:px-12">
                <div className="text-center mb-16">
                    <span className="text-primary text-xs font-bold uppercase tracking-widest">Our Legacy</span>
                    <h2 className="text-5xl md:text-7xl font-display uppercase text-white mt-2">Heritage & Tradition</h2>
                    <p className="text-zinc-400 text-sm font-body mt-4 max-w-2xl mx-auto">
                        Since 2012, we've honored the timeless craft of traditional barbering while bringing modern excellence to every cut.
                    </p>
                </div>

                {/* Split Layout with Images */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

                    {/* Left: Vintage Portrait */}
                    <div className="order-2 lg:order-1">
                        <div className="relative group">
                            {/* Decorative Frame Effect */}
                            <div className="absolute inset-0 bg-primary/5 -rotate-1 group-hover:rotate-0 transition-transform duration-500"></div>
                            <div className="relative bg-surface-dark border-2 border-primary/20 p-8">
                                <img
                                    src="/images/heritage-portrait.jpg"
                                    alt="Heritage Portrait - Traditional Gentleman"
                                    className="w-full h-auto object-contain max-h-[500px] mx-auto group-hover:scale-105 transition-transform duration-700"
                                    loading="lazy"
                                />
                                <div className="mt-6 text-center">
                                    <div className="h-[2px] w-16 bg-primary mx-auto mb-4"></div>
                                    <p className="text-zinc-400 text-xs uppercase tracking-widest font-bold">
                                        Classic Gentlemen's Grooming
                                    </p>
                                    <p className="text-zinc-500 text-xs mt-2 italic">Est. 1986 Heritage</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Barbershop Interior */}
                    <div className="order-1 lg:order-2">
                        <div className="relative group overflow-hidden">
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10"></div>

                            <img
                                src="/images/barbershop-interior.jpg"
                                alt="Classic Barbershop Interior"
                                className="w-full h-[500px] md:h-[600px] object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                                loading="lazy"
                            />

                            {/* Text Overlay */}
                            <div className="absolute bottom-0 left-0 right-0 p-8 z-20">
                                <h3 className="text-white text-3xl md:text-4xl font-display uppercase mb-4">
                                    The Classic Experience
                                </h3>
                                <p className="text-zinc-300 text-sm font-body leading-relaxed max-w-lg">
                                    Step into our timeless atmosphere where traditional craftsmanship meets modern style.
                                    Every chair tells a story of excellence.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Timeline or Features */}
                <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                    <div className="group">
                        <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 border border-primary/30 flex items-center justify-center rotate-45 group-hover:rotate-0 transition-transform duration-300">
                            <span className="text-2xl font-display text-primary -rotate-45 group-hover:rotate-0 transition-transform duration-300">1</span>
                        </div>
                        <h4 className="text-white font-display uppercase text-lg mb-2">Master Craftsmen</h4>
                        <p className="text-zinc-400 text-sm font-body">
                            Our barbers train for years to perfect their art
                        </p>
                    </div>

                    <div className="group">
                        <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 border border-primary/30 flex items-center justify-center rotate-45 group-hover:rotate-0 transition-transform duration-300">
                            <span className="text-2xl font-display text-primary -rotate-45 group-hover:rotate-0 transition-transform duration-300">2</span>
                        </div>
                        <h4 className="text-white font-display uppercase text-lg mb-2">Premium Tools</h4>
                        <p className="text-zinc-400 text-sm font-body">
                            Only the finest scissors, razors, and products
                        </p>
                    </div>

                    <div className="group">
                        <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 border border-primary/30 flex items-center justify-center rotate-45 group-hover:rotate-0 transition-transform duration-300">
                            <span className="text-2xl font-display text-primary -rotate-45 group-hover:rotate-0 transition-transform duration-300">3</span>
                        </div>
                        <h4 className="text-white font-display uppercase text-lg mb-2">Timeless Service</h4>
                        <p className="text-zinc-400 text-sm font-body">
                            Experience grooming the way it was meant to be
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default { StatsSection, InstagramFeed, TestimonialsSection, HeritageSection };
