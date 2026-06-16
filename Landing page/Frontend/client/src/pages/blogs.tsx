import { useEffect, useState } from "react";
import { Link } from "wouter";
import Footer from "@/components/Footer";
import { Helmet } from "react-helmet-async";
import { Search, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function BlogsIndex() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBlogs() {
      try {
        const workerUrl = import.meta.env.VITE_WORKER_URL ? `${import.meta.env.VITE_WORKER_URL}/api/blogs` : 'https://protctus-api-worker.jatinsharmashivpuri02122008.workers.dev/api/blogs';
        const response = await fetch(workerUrl);
        if (response.ok) {
          const data = await response.json();
          setBlogs(data);
        } else {
          // Fallback to empty if DB not ready
          setBlogs([]);
        }
      } catch (err) {
        console.error("Error fetching blogs:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchBlogs();
  }, []);

  const filteredBlogs = blogs.filter(blog => 
    blog.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (blog.excerpt && blog.excerpt.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-[#1C1919] text-foreground flex flex-col font-light tracking-wide">
      <Helmet>
        <title>Protctus | Security Intelligence</title>
        <meta name="description" content="Technical deep dives, malware analysis reports, and zero-trust mobile security strategies." />
        <meta property="og:site_name" content="Protctus" />
        <meta property="og:title" content="Protctus | Security Intelligence" />
        <meta property="og:description" content="Technical deep dives, malware analysis reports, and zero-trust mobile security strategies." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main className="flex-grow max-w-5xl mx-auto px-8 pt-24 pb-24 w-full">
        <Link href="/" className="text-primary/70 uppercase tracking-widest text-sm hover:text-primary transition-colors mb-12 inline-block cursor-pointer">
          &larr; Back to Home
        </Link>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl uppercase tracking-[0.2em] font-light mb-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
              Intelligence
            </h1>
            <p className="text-sm tracking-wider text-muted-foreground max-w-xl leading-relaxed">
              Technical deep dives, malware analysis reports, and zero-trust mobile security strategies from the Protctus engineering team.
            </p>
          </div>
          
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <Input 
              type="text"
              placeholder="SEARCH REPORTS..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#2A2626] border-white/10 text-white pl-10 placeholder:text-white/30 focus-visible:ring-primary/50 focus-visible:border-primary/50 font-light text-xs uppercase tracking-widest"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary/70" />
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {filteredBlogs.map((blog) => (
              <Link key={blog.slug} href={`/blogs/${blog.slug}`}>
                <a className="group block bg-[#2A2626]/40 border border-white/5 hover:border-primary/30 transition-all rounded-lg p-6 md:p-8 hover:bg-[#2A2626]/80">
                  <div className="flex flex-col md:flex-row gap-6 md:gap-10 items-start">
                    {blog.image && (
                      <div className="w-full md:w-48 h-32 shrink-0 overflow-hidden rounded bg-[#1C1919]">
                        <img src={blog.image} alt={blog.title} className="w-full h-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500" />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 text-xs tracking-widest uppercase text-primary/70 mb-3">
                        <span>{blog.updatedAt ? new Date(blog.updatedAt).toLocaleDateString() : 'Just now'}</span>
                      </div>
                      <h2 className="text-xl md:text-2xl font-light text-white/90 mb-4 group-hover:text-primary transition-colors tracking-wide leading-tight">
                        {blog.title}
                      </h2>
                      <p className="text-white/60 text-sm leading-relaxed max-w-3xl">
                        {blog.excerpt}
                      </p>
                    </div>
                  </div>
                </a>
              </Link>
            ))}
            
            {filteredBlogs.length === 0 && (
              <div className="py-20 text-center text-white/40 uppercase tracking-widest text-sm font-light">
                {searchQuery ? "No reports found matching your search." : "No intelligence reports published yet."}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
