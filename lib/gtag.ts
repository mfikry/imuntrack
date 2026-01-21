export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void; // ✅ pakai unknown, bukan any
  }
}

export const pageview = (url: string) => {
  if (typeof window.gtag !== "undefined" && GA_ID) {
    window.gtag("config", GA_ID, {
      page_path: url,
    });
  }
};

export const event = ({
  action,
  params,
}: {
  action: string;
  params: Record<string, unknown>; // ✅ lebih ketat dari any
}) => {
  if (typeof window.gtag !== "undefined") {
    window.gtag("event", action, params);
  }
};
