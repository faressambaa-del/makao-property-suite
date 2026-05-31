import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { ArrowRight, Building2, ShieldCheck, Users, Smartphone, Droplets, Wallet } from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const heroImage = "https://storage.googleapis.com/dala-prod-public-storage/generated-images/383fb8fc-1ffa-4c6b-9ae6-c67bc2de5d93/hero-image-makao-40ad8e0c-1780207424572.webp";

  return (
    <div className="min-h-screen bg-[#f7f5f0] flex flex-col">
      {/* Navigation */}
      <nav className="h-20 px-6 md:px-12 flex items-center justify-between border-b border-black/5 bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center text-3xl font-serif">
          <span className="text-[#1a1a18] font-bold">Mak</span>
          <span className="text-[#c9a84c] font-bold">ao</span>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/login')}>Sign In</Button>
          <Button 
            className="bg-[#1a1a18] text-[#f7f5f0] hover:bg-[#1a1a18]/90"
            onClick={() => navigate('/login?signup=true')}
          >
            Create Account
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="flex-1 flex flex-col md:flex-row items-center px-6 md:px-12 py-12 md:py-24 gap-12 max-w-7xl mx-auto w-full">
        <div className="flex-1 space-y-8 text-center md:text-left">
          <div className="inline-block px-4 py-1.5 bg-[#c9a84c]/10 text-[#c9a84c] rounded-full text-sm font-semibold tracking-wide uppercase">
            Modern Property Management
          </div>
          <h1 className="text-5xl md:text-7xl font-serif text-[#1a1a18] leading-tight">
            Warm minimal living, <br />
            <span className="text-[#c9a84c] italic">managed simply.</span>
          </h1>
          <p className="text-xl text-black/60 font-body max-w-lg mx-auto md:mx-0 leading-relaxed">
            Elevate your rental experience with Makao. A unified platform for landlords, managers, caretakers, and tenants to thrive in modern spaces.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
            <Button 
              size="lg" 
              className="h-14 px-8 text-lg bg-[#1a1a18] text-white rounded-xl shadow-xl hover:translate-y-[-2px] transition-all"
              onClick={() => navigate('/login?signup=true')}
            >
              Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="h-14 px-8 text-lg border-2 border-black/10 rounded-xl hover:bg-black/5 transition-all"
              onClick={() => navigate('/login')}
            >
              Sign In
            </Button>
          </div>
          <div className="pt-8 flex items-center justify-center md:justify-start gap-8 opacity-40">
            <Building2 className="h-8 w-8" />
            <ShieldCheck className="h-8 w-8" />
            <Users className="h-8 w-8" />
            <Smartphone className="h-8 w-8" />
          </div>
        </div>
        <div className="flex-1 w-full max-w-xl">
          <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-700">
            <img 
              src={heroImage} 
              alt="Minimalist Living" 
              className="object-cover w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        </div>
      </header>

      {/* Features Grid */}
      <section className="bg-white py-24 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="space-y-4 p-8 rounded-3xl bg-[#f7f5f0] hover:bg-[#c9a84c]/5 transition-colors">
              <div className="h-12 w-12 bg-[#c9a84c] rounded-xl flex items-center justify-center text-white">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-serif">Role-Based Portals</h3>
              <p className="text-black/60">Dedicated experiences for landlords, managers, caretakers, and tenants.</p>
            </div>
            <div className="space-y-4 p-8 rounded-3xl bg-[#f7f5f0] hover:bg-[#c9a84c]/5 transition-colors">
              <div className="h-12 w-12 bg-[#c9a84c] rounded-xl flex items-center justify-center text-white">
                <Droplets className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-serif">Smart Utilities</h3>
              <p className="text-black/60">Easy water meter reading and automated billing with photo verification.</p>
            </div>
            <div className="space-y-4 p-8 rounded-3xl bg-[#f7f5f0] hover:bg-[#c9a84c]/5 transition-colors">
              <div className="h-12 w-12 bg-[#c9a84c] rounded-xl flex items-center justify-center text-white">
                <Wallet className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-serif">Financial Clarity</h3>
              <p className="text-black/60">Real-time P&L, rent collection tracking, and expense management.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-black/5 text-center text-sm text-black/40 uppercase tracking-widest">
        Makao &copy; 2025 &mdash; Elevated Living
      </footer>
    </div>
  );
};

export default LandingPage;