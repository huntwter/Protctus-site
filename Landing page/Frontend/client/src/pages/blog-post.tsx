import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import Footer from "@/components/Footer";
import { Loader2 } from "lucide-react";
import { Helmet } from "react-helmet-async";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function BlogPost() {
  const { slug } = useParams();
  const [blog, setBlog] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBlog() {
      if (!slug) return;
      try {
        const workerUrl = import.meta.env.VITE_WORKER_URL ? `${import.meta.env.VITE_WORKER_URL}/api/blogs/${slug}` : `https://protctus-api-worker.jatinsharmashivpuri02122008.workers.dev/api/blogs/${slug}`;
        const response = await fetch(workerUrl);
        if (response.ok) {
          const data = await response.json();
          setBlog(data);
        }
      } catch (err) {
        console.error("Error fetching blog:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchBlog();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1C1919] flex justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary/70" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-[#1C1919] text-foreground flex flex-col font-light tracking-wide">
        <main className="flex-grow flex flex-col items-center justify-center px-8">
          <h1 className="text-3xl uppercase tracking-[0.2em] text-white/90 mb-4">Report Not Found</h1>
          <p className="text-muted-foreground text-sm tracking-widest uppercase mb-8">The requested intelligence file does not exist.</p>
          <Link href="/blogs" className="text-primary/70 hover:text-primary transition-colors text-sm uppercase tracking-widest">
            &larr; Return to Directory
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1C1919] text-foreground flex flex-col font-light tracking-wide">
      <Helmet>
        <title>{blog.title} | Protctus Intelligence</title>
        <meta name="description" content={blog.excerpt || `Read the full report on ${blog.title}`} />
        <meta property="og:site_name" content="Protctus" />
        <meta property="og:title" content={`${blog.title} | Protctus Intelligence`} />
        <meta property="og:description" content={blog.excerpt || `Read the full report on ${blog.title}`} />
        <meta property="og:type" content="article" />
      </Helmet>

      <main className="flex-grow max-w-3xl mx-auto px-8 pt-24 pb-24 w-full">
        <Link href="/blogs" className="text-primary/70 uppercase tracking-widest text-sm hover:text-primary transition-colors mb-12 inline-block cursor-pointer">
          &larr; Back to Directory
        </Link>

        <header className="mb-16 border-b border-white/10 pb-8">
          <div className="text-xs text-primary/70 font-light tracking-widest uppercase mb-6">
            {blog.updatedAt ? new Date(blog.updatedAt).toLocaleDateString() : 'Just now'}
          </div>
          <h1 className="text-3xl md:text-5xl uppercase tracking-wide font-light text-white/90 leading-tight mb-8 drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            {blog.title}
          </h1>
          {blog.excerpt && (
            <p className="text-lg text-white/60 leading-relaxed font-light">
              {blog.excerpt}
            </p>
          )}
        </header>

        {blog.image && (
          <div className="w-full h-auto rounded-lg overflow-hidden mb-16 border border-white/5 opacity-90">
            <img src={blog.image} alt={blog.title} className="w-full h-full object-cover grayscale" />
          </div>
        )}

        <article className="prose prose-invert max-w-none 
          prose-headings:font-light prose-headings:tracking-widest prose-headings:uppercase
          prose-h1:text-white/90 prose-h2:text-white/80 prose-h3:text-white/70
          prose-p:text-white/70 prose-p:leading-loose prose-p:tracking-wide prose-p:font-light
          prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          prose-strong:text-white/90 prose-strong:font-normal
          prose-code:text-primary prose-code:bg-[#2A2626] prose-code:px-2 prose-code:py-1 prose-code:rounded-sm prose-code:text-sm prose-code:font-mono
          prose-pre:bg-[#111] prose-pre:border prose-pre:border-white/10 prose-pre:rounded-lg
          prose-blockquote:border-l-primary/50 prose-blockquote:bg-[#2A2626]/30 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:not-italic
          prose-img:rounded-lg prose-img:border prose-img:border-white/10 prose-img:grayscale prose-img:opacity-80">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {blog.content}
          </ReactMarkdown>
        </article>
      </main>

      <Footer />
    </div>
  );
}
