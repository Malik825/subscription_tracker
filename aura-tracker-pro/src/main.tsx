import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

import { store } from "./store";
import App from "./App.tsx";
import "./index.css";
import { ThemeProvider } from "./theme/theme-provider.tsx";

const CHUNK_RELOAD_KEY = "vite_chunk_reload";

// Recover once when a cached tab attempts to load a deleted chunk after a new deployment
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  try {
    if (!window.sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
      window.sessionStorage.setItem(CHUNK_RELOAD_KEY, "1");
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

window.addEventListener("load", () => {
  try {
    window.sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  } catch {
    // Ignore storage access errors
  }
});

// Create Query Client once
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      retry: 1,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <Provider store={store}>
      <ThemeProvider defaultTheme="dark" storageKey="subtrack-theme">
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <App />
        </TooltipProvider>
      </ThemeProvider>
    </Provider>
  </QueryClientProvider>
);
