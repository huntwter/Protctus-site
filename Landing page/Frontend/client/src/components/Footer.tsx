import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="w-full bg-[#1C1919] border-t border-white/5 py-12 px-8 z-20 relative text-foreground/80">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8">

        <div className="flex flex-col space-y-4 max-w-sm">
          <p className="text-primary/80 text-sm uppercase tracking-[0.2em] font-bold">The Protctus Project</p>
          <p className="text-sm font-light tracking-wide text-foreground/70 leading-relaxed">
            A remote-first cybersecurity initiative dedicated to building zero-trust, on-device mobile defense systems.
          </p>
          <p className="text-sm font-light tracking-wider text-foreground/80 pt-2">
            Email: <a href="mailto:support@protctus.com" className="hover:text-white transition-colors">support@protctus.com</a>
          </p>
        </div>

        {/* Legal Links */}
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 flex-wrap">
          <Link href="/terms" className="text-sm uppercase tracking-widest font-light hover:text-white transition-colors cursor-pointer">
            Terms & Conditions
          </Link>
          <Link href="/privacy" className="text-sm uppercase tracking-widest font-light hover:text-white transition-colors cursor-pointer">
            Privacy Policy
          </Link>
          <Link href="/refund" className="text-sm uppercase tracking-widest font-light hover:text-white transition-colors cursor-pointer">
            Refund & Cancellation
          </Link>
          <Link href="/contact" className="text-sm uppercase tracking-widest font-light hover:text-white transition-colors cursor-pointer">
            Contact Us
          </Link>
          <Link href="/blogs" className="text-sm uppercase tracking-widest font-light hover:text-white transition-colors cursor-pointer">
            Blogs
          </Link>
          <Link href="/about" className="text-sm uppercase tracking-widest font-light hover:text-white transition-colors cursor-pointer">
            About Us
          </Link>
          <Link href="/cybermap" className="text-sm uppercase tracking-widest font-light hover:text-white transition-colors cursor-pointer">
            CyberMap
          </Link>
          <Link href="/feed" className="text-sm uppercase tracking-widest font-light hover:text-white transition-colors cursor-pointer">
            Protctus Feed
          </Link>
        </div>
      </div>
    </footer>
  );
}
