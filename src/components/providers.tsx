"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { toast, Toaster } from "sonner";
import { ApiClientError } from "@/lib/api";
import { errorText } from "@/lib/i18n";

/** Every API failure is handled here, unless a query or mutation is marked silent. */
function report(error: unknown, meta?: Record<string, unknown>) {
  if (meta?.silent) return;
  if (error instanceof ApiClientError && error.status === 401) return window.location.assign("/sign-in");
  toast.error(errorText(error));
}

const createClient = () =>
  new QueryClient({
    queryCache: new QueryCache({ onError: (error, query) => report(error, query.meta) }),
    mutationCache: new MutationCache({ onError: (error, _input, _context, mutation) => report(error, mutation.meta) }),
    defaultOptions: {
      queries: {
        staleTime: 5_000,
        // retry server and network failures, not "not found" or "not allowed"
        retry: (count, error) => count < 2 && !(error instanceof ApiClientError && error.status >= 400 && error.status < 500),
      },
    },
  });

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(createClient);
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster position="bottom-center" />
    </QueryClientProvider>
  );
}
