import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HelmetProvider } from "react-helmet-async";
import { Analytics } from "@vercel/analytics/react";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";

import Terms from "@/pages/terms";
import Privacy from "@/pages/privacy";
import Refund from "@/pages/refund";
import Contact from "@/pages/contact";
import BlogsIndex from "@/pages/blogs";
import BlogPost from "@/pages/blog-post";
import About from "@/pages/about";

import Features from "@/pages/features";
import CyberMapPage from "@/pages/cybermap";
import FeedPage from "@/pages/feed";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/features" component={Features} />
      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/refund" component={Refund} />
      <Route path="/contact" component={Contact} />
      <Route path="/blogs" component={BlogsIndex} />
      <Route path="/blogs/:slug" component={BlogPost} />
      <Route path="/about" component={About} />
      <Route path="/cybermap" component={CyberMapPage} />
      <Route path="/feed" component={FeedPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
          <Analytics />
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
