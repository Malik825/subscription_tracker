import { ReactNode, useEffect } from "react";
import { useLocation } from "react-router-dom";

interface PageTransitionProps {
  children: ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname, hash]);

  return (
    <>
      {/* Top route progress bar */}
      <div
        key={`bar-${pathname}`}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-[100] h-[2.5px] bg-gradient-to-r from-primary via-sky-400 to-primary animate-route-bar"
      />

      {/* Smooth page enter wrapper */}
      <div key={pathname} className="animate-page-enter">
        {children}
      </div>
    </>
  );
}
