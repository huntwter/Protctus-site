import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface OfferPopupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function OfferPopupModal({ open, onOpenChange }: OfferPopupModalProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    
    try {
      const res = await fetch('/api/offer-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      
      const contentType = res.headers.get("content-type");
      let data;
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        throw new Error("Server error: Unexpected response format. Please try again.");
      }
      
      if (!res.ok) {
        throw new Error(data?.error || data?.message || 'Failed to claim offer');
      }
      
      setStatus('success');
      setMessage('Offer claimed! Your download will begin shortly.');
      setEmail('');
      
      // Trigger download
      setTimeout(() => {
        const link = document.createElement('a');
        link.href = '/Protctus-beta-1.0.0v.apk';
        link.download = 'Protctus-beta-1.0.0v.apk';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => onOpenChange(false), 2000);
      }, 1000);
      
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message);
    }
  };

  const handleClose = () => {
    setStatus('idle');
    setEmail('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-card/90 border-primary/20 backdrop-blur-3xl shadow-[0_0_50px_-10px_rgba(255,255,255,0.15)] transition-all duration-500">
        {status !== 'success' ? (
          <>
            <DialogHeader>
              <div className="mx-auto bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] uppercase tracking-widest border border-primary/30 mb-4 inline-flex items-center gap-1.5 w-fit">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sparkles"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></svg>
                Limited Time Offer
              </div>
              <DialogTitle className="text-xl md:text-2xl font-light uppercase tracking-[0.15em] text-foreground drop-shadow-[0_0_12px_rgba(255,255,255,0.2)] text-center">
                Free Elite Tier
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground font-light tracking-[0.1em] text-center mt-4">
                Available exclusively for the first <strong className="text-white">1,000 users</strong>. Enter your email to claim your lifetime Elite status and download the app.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleOfferSubmit} className="space-y-6 mt-4">
              <div className="space-y-2">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background/50 border-border/40 focus:border-primary/60 focus:bg-background/80 focus:shadow-[0_0_15px_rgba(255,255,255,0.05)] text-foreground placeholder:text-muted-foreground/50 font-light tracking-wide text-center"
                  disabled={status === 'loading'}
                  autoFocus
                />
              </div>
              
              {message && status === 'error' && (
                <p className="text-red-400 text-xs text-center tracking-wide">{message}</p>
              )}

              <div className="flex flex-col gap-3">
                <Button
                  type="submit"
                  variant="default"
                  disabled={status === 'loading' || !email}
                  className="w-full uppercase tracking-[0.2em] text-xs font-light bg-primary/90 hover:bg-primary shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 py-6"
                >
                  {status === 'loading' ? 'Claiming...' : 'Claim Offer & Download'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleClose}
                  disabled={status === 'loading'}
                  className="w-full uppercase tracking-[0.2em] text-[10px] font-extralight text-muted-foreground hover:text-white transition-colors"
                >
                  No thanks, I'll pay later
                </Button>
              </div>
            </form>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl font-light uppercase tracking-[0.2em] text-foreground text-center">
                Offer Claimed!
              </DialogTitle>
              <DialogDescription className="text-sm text-green-400 font-light tracking-[0.1em] text-center mt-4">
                {message}
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-center mt-6">
              <Button
                onClick={handleClose}
                variant="outline"
                className="uppercase tracking-[0.2em] text-xs font-light border-primary/40 hover:bg-primary/10 transition-all duration-300"
              >
                Close Window
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
