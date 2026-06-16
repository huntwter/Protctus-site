import { Link } from "wouter";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet-async";

export default function Terms() {
  return (
    <div className="min-h-screen bg-[#1C1919] text-foreground flex flex-col font-light tracking-wide">
      <Helmet>
        <title>Terms of Service | Protctus</title>
        <meta name="description" content="Terms of Service for using the Protctus cybersecurity platform and applications." />
        <meta property="og:site_name" content="Protctus" />
        <meta property="og:title" content="Terms of Service | Protctus" />
        <meta property="og:description" content="Terms of Service for using the Protctus cybersecurity platform and applications." />
        <meta property="og:type" content="website" />
      </Helmet>
      <div className="flex-grow max-w-4xl mx-auto px-8 py-24">
        <Link href="/" className="text-primary/70 uppercase tracking-widest text-sm hover:text-primary transition-colors mb-12 inline-block cursor-pointer">
          &larr; Back to Home
        </Link>
        <h1 className="text-3xl md:text-4xl uppercase tracking-[0.2em] font-light mb-16 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">Terms & Conditions</h1>
        
        <div className="space-y-8 text-foreground/80 leading-relaxed">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
          
          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">1. Agreement to Terms</h2>
            <p>These Terms and Conditions constitute a legally binding agreement made between you and Protctus, concerning your access to and use of the Protctus mobile application and associated services.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">2. Services and Subscriptions</h2>
            <p>Protctus provides cybersecurity tools for mobile devices. Premium features are available via subscription. By subscribing, you agree to pay the listed fees (e.g., Premium at ₹349/year, Elite at ₹799/year) as clearly outlined during the checkout process.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">3. User Responsibilities</h2>
            <p>You agree to use the application solely for lawful purposes. The app's tools (like Deep Scan, Dark Web Recon) are designed for your personal protection and not for malicious auditing of third parties.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">4. Modifications to Service</h2>
            <p>We reserve the right to modify, update, or discontinue the application (or any part or content thereof) without notice at any time.</p>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
