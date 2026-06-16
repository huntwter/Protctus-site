import { useEffect } from "react";
import Features3D from "@/components/Features3D";
import { Link } from "wouter";
import { Helmet } from "react-helmet-async";

export default function Features() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-[#0C0C0C] text-[#E8E8E8] font-sans relative selection:bg-white/10 selection:text-white">
      <Helmet>
        <title>Features | Protctus</title>
        <meta name="description" content="Explore the cutting-edge capabilities and features of Protctus. Our platform offers advanced intelligence and state-of-the-art protections for your network." />
        <meta property="og:site_name" content="Protctus" />
        <meta property="og:title" content="Features | Protctus" />
        <meta property="og:description" content="Explore the cutting-edge capabilities and features of Protctus. Our platform offers advanced intelligence and state-of-the-art protections for your network." />
        <meta property="og:type" content="website" />
      </Helmet>
      {/* 3D Background - Fixed. This canvas holds ALL content and text. */}
      <div className="fixed inset-0 z-0">
        <Features3D />
      </div>

      {/* Navigation overlay */}
      <nav className="fixed top-0 left-0 w-full p-8 flex justify-between items-center z-50 pointer-events-auto">
        <Link href="/" className="text-xl uppercase tracking-[0.2em] font-light text-[#E8E8E8] drop-shadow-md cursor-pointer hover:text-white transition-colors">
          Protctus
        </Link>
        <Link href="/" className="text-sm uppercase tracking-widest font-light text-[#A3A3A3] hover:text-white transition-colors cursor-pointer border border-[#A3A3A3]/20 px-6 py-2 hover:bg-[#A3A3A3]/10">
          Back to Home
        </Link>
      </nav>

      {/* Foreground Scrolling Container - Blank divs to drive the scrollbar */}
      <div className="relative z-10 pointer-events-none">
        {/* We need 8 deep scenes worth of scrolling space. Let's make it 1600vh total */}
        <section id="scene-container" className="h-[1600vh] w-full" />
      </div>
    </div>
  );
}
