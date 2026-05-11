import React, { useState, useEffect, useRef } from 'react';
import { 
    PackageSearch, Boxes, BarChart3, ShieldCheck, Zap, ChevronDown, Hexagon 
} from 'lucide-react';

// --- REUSABLE FADE-IN COMPONENT ---
const FadeInSection = ({ children }) => {
    const [isVisible, setVisible] = useState(false);
    const domRef = useRef();

    useEffect(() => {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.unobserve(domRef.current);
                }
            });
        }, { threshold: 0.1 }); // Starts animation when 10% of element is visible

        observer.observe(domRef.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={domRef}
            className={`transition-all duration-1000 ease-out transform ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
            }`}
        >
            {children}
        </div>
    );
};

function LandingPage() {
    const [openFaq, setOpenFaq] = useState(null);

    const navigateTo = (path) => {
        window.location.href = path;
    };

    const features = [
        { title: "Real-time Tracking", desc: "Monitor stock levels instantly across multiple locations.", icon: <Zap className="w-6 h-6 text-amber-500" /> },
        { title: "Smart Analytics", desc: "Visualize sales trends and inventory value in one click.", icon: <BarChart3 className="w-6 h-6 text-blue-500" /> },
        { title: "Secure Access", desc: "Role-based permissions for Admins, Managers, and Staff.", icon: <ShieldCheck className="w-6 h-6 text-green-500" /> },
        { title: "PDF Reports", desc: "Generate professional business reports for your meetings.", icon: <PackageSearch className="w-6 h-6 text-violet-500" /> }
    ];

    const faqs = [
        { q: "Is the system mobile-friendly?", a: "Yes, our dashboard is fully responsive and works on any device." },
        { q: "How do I manage low stock?", a: "The system provides an automated alert dashboard for items below threshold." },
        { q: "Can I export my data?", a: "Absolutely! You can download professional PDF reports anytime." },
        { q: "Is there a limit on products?", a: "The current version supports unlimited product entries and tracking." }
    ];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 scroll-smooth overflow-x-hidden">
            {/* --- 1. NAVIGATION BAR (Static) --- */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <nav className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <PackageSearch className="w-6 h-6 md:w-8 md:h-8 text-violet-600" />
                        <span className="text-lg md:text-2xl font-bold tracking-tight text-slate-950">
                            Stock<span className="text-violet-600">FLOW</span>
                        </span>
                    </div>
                    <div className="flex items-center gap-2 md:gap-3">
                        <button onClick={() => navigateTo('/login')} className="px-3 py-2 text-sm md:text-base text-violet-700 font-semibold hover:bg-violet-50 rounded-lg transition-colors">
                            Login
                        </button>
                        <button onClick={() => navigateTo('/register')} className="bg-violet-600 text-white px-4 py-2 md:px-5 md:py-2.5 rounded-full text-xs md:text-sm font-semibold hover:bg-violet-700 transition-colors shadow-lg shadow-violet-500/30">
                            Get Started
                        </button>
                    </div>
                </nav>
            </header>

            {/* --- 2. HERO SECTION (Fade-in on Load) --- */}
            <FadeInSection>
                <main className="relative max-w-7xl mx-auto px-6 pt-32 pb-16 md:pt-48 md:pb-24 min-h-[85vh] flex flex-col md:flex-row items-center">
                    <div className="relative z-10 w-full md:w-1/2 space-y-6 md:space-y-8 text-center md:text-left">
                        <div className="inline-block p-3 bg-violet-100 rounded-2xl shadow-sm">
                            <Boxes className="w-8 h-8 md:w-10 md:h-10 text-violet-600" />
                        </div>
                        
                        <h1 className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight leading-[1.1] text-slate-900">
                            Smart <span className="text-violet-600">Inventory</span><br />
                            Management.
                        </h1>
                        
                        <p className="text-lg md:text-xl text-slate-600 max-w-md mx-auto md:mx-0 leading-relaxed font-medium">
                            Control your entire supply chain, smarter. Track assets in real-time and get predictive insights on one secure platform.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 md:gap-6 pt-4">
                            <button onClick={() => navigateTo('/register')} className="w-full sm:w-auto bg-violet-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-violet-700 transition-all shadow-xl shadow-violet-200">
                                Start for Free
                            </button>
                            <button onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })} className="group text-slate-900 font-bold text-lg flex items-center gap-2">
                                Learn More <span className="group-hover:translate-x-1 transition-transform">→</span>
                            </button>
                        </div>
                    </div>

                    <div className="mt-12 md:mt-0 md:absolute md:right-0 md:top-1/2 md:-translate-y-1/2 w-full md:w-[55%] h-[300px] md:h-[80%] z-0">
                        <img 
                            src="/src/assets/hero-illustration.png" 
                            alt="Inventory Illustration" 
                            className="w-full h-full object-contain opacity-95"
                        />
                        <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-slate-50 via-slate-50/20 to-transparent" />
                    </div>
                </main>
            </FadeInSection>

            {/* --- 3. THE VISUAL BRIDGE --- */}
            <div className="relative h-16 md:h-24 bg-gradient-to-b from-slate-50 to-white overflow-hidden">
                <div className="absolute inset-0 max-w-7xl mx-auto px-6 grid grid-cols-4 gap-8 opacity-40">
                    <Hexagon className="w-10 h-10 md:w-12 md:h-12 text-violet-200 mt-6" />
                    <Hexagon className="w-14 h-14 md:w-16 md:h-16 text-violet-100 -mt-2 ml-10" />
                    <Hexagon className="w-8 h-8 md:w-10 md:h-10 text-violet-200 mt-10 ml-20" />
                    <Hexagon className="w-12 h-12 md:w-14 md:h-14 text-violet-100 -mt-6 ml-10" />
                </div>
            </div>

            {/* --- 4. FEATURES GRID (Fade-in on Scroll) --- */}
            <section id="features" className="py-20 md:py-24 bg-white border-t border-slate-100">
                <FadeInSection>
                    <div className="max-w-7xl mx-auto px-6 text-center">
                        <div className="mb-16 md:mb-20">
                            <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight mb-4">
                                Powerful Features
                            </h2>
                            <p className="text-slate-500 text-base md:text-lg max-w-2xl mx-auto">
                                Everything you need to manage your warehouse and stock levels efficiently.
                            </p>
                            <div className="mt-6 w-20 md:w-24 h-1.5 bg-violet-600 mx-auto rounded-full" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                            {features.map((f, i) => (
                                <div key={i} className="group p-8 bg-slate-50 rounded-3xl border border-slate-200 transition-all hover:bg-white hover:shadow-2xl hover:-translate-y-2">
                                    <div className="mb-4 inline-block p-4 bg-white rounded-2xl shadow-sm group-hover:bg-violet-50 transition-colors">
                                        {f.icon}
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-2">{f.title}</h3>
                                    <p className="text-slate-600 leading-relaxed text-sm md:text-base">{f.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </FadeInSection>
            </section>

            {/* --- 5. FAQ SECTION (Fade-in on Scroll) --- */}
            <section className="py-20 md:py-24 bg-slate-50">
                <FadeInSection>
                    <div className="max-w-3xl mx-auto px-6">
                        <h2 className="text-3xl md:text-4xl font-black text-center text-slate-950 mb-10 md:mb-12 tracking-tight">
                            Frequently Asked Questions
                        </h2>
                        <div className="space-y-4">
                            {faqs.map((faq, index) => (
                                <div key={index} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm transition-all hover:border-violet-300">
                                    <button onClick={() => setOpenFaq(openFaq === index ? null : index)} className="w-full p-5 md:p-6 text-left flex justify-between items-center group">
                                        <span className="font-bold text-slate-800 text-base md:text-lg group-hover:text-violet-600 transition-colors">
                                            {faq.q}
                                        </span>
                                        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${openFaq === index ? 'rotate-180 text-violet-600' : ''}`} />
                                    </button>
                                    <div className={`px-5 md:px-6 overflow-hidden transition-all duration-300 ease-in-out ${openFaq === index ? 'pb-6 max-h-40' : 'max-h-0'}`}>
                                        <p className="text-slate-600 text-sm md:text-base leading-relaxed border-t border-slate-50 pt-4">
                                            {faq.a}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </FadeInSection>
            </section>

            {/* --- 6. FOOTER (Static) --- */}
            <footer className="py-10 md:py-12 border-t border-slate-200 bg-white text-center">
                <div className="flex justify-center items-center gap-2 mb-4">
                    <PackageSearch className="w-6 h-6 text-violet-600" />
                    <span className="text-lg md:text-xl font-bold text-slate-900">StockFlow</span>
                </div>
                <p className="text-slate-400 text-sm md:text-base font-medium px-6">
                    © 2026 StockFlow. "Precision in Every Pixel. Efficiency in Every Order."
                </p>
            </footer>
        </div>
    );
}

export default LandingPage;