import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContactSchema, type InsertContact } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import Footer from "@/components/Footer";
import { Link } from "wouter";
import { Helmet } from "react-helmet-async";

export default function Contact() {
  const { toast } = useToast();
  
  const form = useForm<InsertContact>({
    resolver: zodResolver(insertContactSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertContact) => {
      const workerUrl = import.meta.env.VITE_WORKER_URL ? `${import.meta.env.VITE_WORKER_URL}/api/contact` : 'https://protctus-api-worker.jatinsharmashivpuri02122008.workers.dev/api/contact';
      const res = await fetch(workerUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Message Received",
        description: "We have securely logged your inquiry and will respond shortly.",
      });
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <div className="min-h-screen bg-[#1C1919] text-foreground flex flex-col font-light tracking-wide">
      <div className="flex-grow max-w-4xl mx-auto px-8 py-24 w-full">
        <Link href="/" className="text-primary/70 uppercase tracking-widest text-sm hover:text-primary transition-colors mb-12 inline-block cursor-pointer">
          &larr; Back to Home
        </Link>
        <h1 className="text-3xl md:text-4xl uppercase tracking-[0.2em] font-light mb-8 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">Contact Us</h1>
        
        <div className="space-y-8 text-foreground/80 leading-relaxed">
          <p className="text-sm tracking-wider text-muted-foreground">
            Need priority support or have a security inquiry? Submit your message to the Protctus operations team.
          </p>

          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-6 mt-8 max-w-2xl">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm uppercase tracking-widest text-white/70">Full Name</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Commander Shepard" 
                        {...field} 
                        className="bg-[#2A2626] border-white/10 text-white placeholder:text-white/30 focus-visible:ring-primary/50 focus-visible:border-primary/50 font-light"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400 text-xs font-light" />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm uppercase tracking-widest text-white/70">Email Address</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="shepard@normandy.com" 
                        {...field} 
                        className="bg-[#2A2626] border-white/10 text-white placeholder:text-white/30 focus-visible:ring-primary/50 focus-visible:border-primary/50 font-light"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400 text-xs font-light" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm uppercase tracking-widest text-white/70">Message</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Initiate secure transmission..." 
                        {...field} 
                        className="min-h-[150px] bg-[#2A2626] border-white/10 text-white placeholder:text-white/30 focus-visible:ring-primary/50 focus-visible:border-primary/50 resize-none font-light"
                      />
                    </FormControl>
                    <FormMessage className="text-red-400 text-xs font-light" />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="bg-primary/90 hover:bg-primary text-primary-foreground font-medium tracking-widest uppercase transition-all"
                disabled={mutation.isPending}
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Transmitting...
                  </>
                ) : (
                  "Send Message"
                )}
              </Button>
            </form>
          </Form>
        </div>
      </div>
      <Footer />
    </div>
  );
}
