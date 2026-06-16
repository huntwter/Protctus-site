import { Link } from "wouter";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet-async";

export default function About() {
  return (
    <div className="min-h-screen bg-[#1C1919] text-foreground flex flex-col font-light tracking-wide">
      <Helmet>
        <title>About | Protctus</title>
        <meta name="description" content="Learn about Protctus, our mission to democratize cybersecurity, and our commitment to privacy and zero-trust architecture." />
        <meta property="og:site_name" content="Protctus" />
        <meta property="og:title" content="About | Protctus" />
        <meta property="og:description" content="Learn about Protctus, our mission to democratize cybersecurity, and our commitment to privacy and zero-trust architecture." />
        <meta property="og:type" content="website" />
      </Helmet>
      <div className="flex-grow max-w-4xl mx-auto px-8 py-24">
        <Link href="/" className="text-primary/70 uppercase tracking-widest text-sm hover:text-primary transition-colors mb-12 inline-block cursor-pointer">
          &larr; Back to Home
        </Link>
        
        <h1 className="text-3xl md:text-4xl uppercase tracking-[0.2em] font-light mb-16 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
          About Protctus
        </h1>
        
        <div className="space-y-12 text-foreground/80 leading-relaxed">
          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">Our Mission</h2>
            <p className="text-lg">
              At Protctus, we believe that privacy is a fundamental human right. Our mission is to democratize enterprise-grade cybersecurity, delivering uncompromising, zero-trust mobile defense directly to the consumer. 
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">Who We Are</h2>
            <p>
              We are a remote-first initiative composed of security researchers, privacy advocates, and engineers. We saw a gap in the mobile security market: traditional antiviruses rely on outdated signatures and cloud-based analysis that compromises privacy. We set out to change that by building an on-device, intelligence-driven platform.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl uppercase tracking-[0.15em] font-medium text-white/90">Our Philosophy</h2>
            <p>
              <strong>Zero-Trust Architecture:</strong> We don't trust any app, process, or network by default. Everything is verified locally on your device.
            </p>
            <p>
              <strong>Privacy by Design:</strong> What happens on your device stays on your device. We do not offload your personal data or files to the cloud for analysis.
            </p>
            <p>
              <strong>Matte Realism:</strong> Security doesn't have to be complicated. We wrap our powerful engines in a minimalist, distraction-free interface that puts you in control.
            </p>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
