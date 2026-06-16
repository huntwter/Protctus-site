import { Link } from "wouter";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet-async";

export default function Refund() {
  return (
    <div className="min-h-screen bg-[#1C1919] text-foreground flex flex-col font-light tracking-wide">
      <Helmet>
        <title>Refund Policy | Protctus</title>
        <meta name="description" content="Information regarding Protctus subscription cancellations and refund policies." />
        <meta property="og:site_name" content="Protctus" />
        <meta property="og:title" content="Refund Policy | Protctus" />
        <meta property="og:description" content="Information regarding Protctus subscription cancellations and refund policies." />
        <meta property="og:type" content="website" />
      </Helmet>
      <div className="flex-grow max-w-4xl mx-auto px-8 py-24">
        <Link href="/" className="text-primary/70 uppercase tracking-widest text-sm hover:text-primary transition-colors mb-12 inline-block cursor-pointer">
          &larr; Back to Home
        </Link>
        <h1 className="text-3xl md:text-4xl uppercase tracking-[0.2em] font-light mb-16 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">Refund & Cancellation</h1>
        
        <div className="space-y-8 text-foreground/80 leading-relaxed">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
          
          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">1. Cancellation Policy</h2>
            <p>You may cancel your Protctus subscription at any time. Cancellation will take effect at the end of the current paid billing cycle. You will retain access to premium features until that cycle concludes.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">2. Refund Policy</h2>
            <p>Due to the digital nature of our on-device cybersecurity software and instant activation of premium cloud features, <strong>all subscription sales are final and non-refundable</strong>.</p>
            <p>We clearly outline our pricing (e.g., ₹349/Year for Premium) and features before purchase to ensure you know exactly what you are paying for.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">3. Exceptions</h2>
            <p>In the rare event of duplicate charges due to a technical error on our payment gateway partner (Razorpay), please contact our support team immediately. Verified duplicate charges will be refunded to the original payment method within 5-7 business days.</p>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
