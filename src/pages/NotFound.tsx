import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const { pathname } = useLocation();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div
        className="max-w-xl w-full text-center space-y-6 border-4 border-hot-pink bg-card/80 p-10 rotate-broken"
        style={{ boxShadow: "8px 8px 0px rgba(0,0,0,0.8)" }}
      >
        <p className="text-8xl glitch" aria-hidden="true">
          💀
        </p>
        <h1 className="text-6xl md:text-8xl font-black text-primary chaos-text impact">404</h1>
        <p className="text-xl md:text-2xl text-foreground font-black comic-sans">
          <code className="break-all text-warning-orange">{pathname}</code> doesn&apos;t exist.
          Just like your unit tests.
        </p>
        <Button
          asChild
          size="lg"
          className="bg-hot-pink text-black hover:bg-hot-pink/80 font-black comic-sans text-xl border-4 border-hot-pink hover-shake"
          style={{ boxShadow: "6px 6px 0px rgba(0,0,0,0.8)" }}
        >
          <Link to="/">💩 Crawl back home</Link>
        </Button>
      </div>
    </main>
  );
};

export default NotFound;
