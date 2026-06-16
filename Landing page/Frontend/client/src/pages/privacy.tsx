import { Link } from "wouter";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet-async";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-[#1C1919] text-foreground flex flex-col font-light tracking-wide">
      <Helmet>
        <title>Privacy Policy | Protctus</title>
        <meta name="description" content="Protctus Privacy Policy detailing our on-device first approach to data and cybersecurity." />
        <meta property="og:site_name" content="Protctus" />
        <meta property="og:title" content="Privacy Policy | Protctus" />
        <meta property="og:description" content="Protctus Privacy Policy detailing our on-device first approach to data and cybersecurity." />
        <meta property="og:type" content="website" />
      </Helmet>
      <div className="flex-grow max-w-4xl mx-auto px-8 py-24">
        <Link href="/" className="text-primary/70 uppercase tracking-widest text-sm hover:text-primary transition-colors mb-12 inline-block cursor-pointer">
          &larr; Back to Home
        </Link>
        <h1 className="text-3xl md:text-4xl uppercase tracking-[0.2em] font-light mb-16 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">Privacy Policy</h1>
        
        <div className="space-y-8 text-foreground/80 leading-relaxed">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
          
          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">1. Information We Collect</h2>
            <p>At Protctus, we prioritize an "on-device first" approach. We collect minimal personal data required for account management and payment processing. Threat analysis happens locally on your device.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">2. How We Use Your Information</h2>
            <p>Your email and billing details are used strictly for authentication and subscription management. We do not sell your personal data to third parties.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">3. Dark Web Recon</h2>
            <p>When using Dark Web Recon, your data is securely hashed and verified against known breach databases without exposing your actual credentials.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">4. Security</h2>
            <p>We implement commercially reasonable security measures to protect your information, matching the standard of the protection our app provides to your device.</p>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
