import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BRAND } from "@/lib/brand";
import QueryProviders from "@/providers/QueryProvider";
import ThemeProvider from "@/providers/ThemeProvider";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Bengali } from "next/font/google";
import { LOCALE_TAG } from "@/i18n/config";
import { I18nProvider } from "@/i18n/I18nProvider";
import { getLocale, getT } from "@/i18n/server";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Geist has no Bangla letters; this font is used for them (and only loaded where they appear).
const notoBengali = Noto_Sans_Bengali({
  variable: "--font-bengali",
  subsets: ["bengali"],
  // Only English visitors would pay for preloading it; the browser still fetches it as soon as Bangla text appears.
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
  title: { default: `${BRAND.name} — ${t.common.tagline}`, template: `%s · ${BRAND.name}` },
  description: t.shell.footer.blurb,
  // Installed on an iPhone home screen, open full-screen like an app (needed for push on iOS).
  appleWebApp: { capable: true, title: BRAND.name, statusBarStyle: "default" },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, t] = await Promise.all([getLocale(), getT()]);
  return (
    // next-themes sets the theme class on <html> before React hydrates.
    <html lang={LOCALE_TAG[locale]} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoBengali.variable} antialiased`}
      >
        {/* First thing keyboard users reach: jump past the navigation. Pages without #main-content ignore it. */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg"
        >
          {t.common.skipToContent}
        </a>
        <I18nProvider locale={locale}>
        <ThemeProvider>
          <QueryProviders>
            {/* One provider for the whole app, so any page can use <Tooltip>. */}
            <TooltipProvider>{children}</TooltipProvider>
            <Toaster position="top-right" richColors containerAriaLabel={t.common.toasts} />
          </QueryProviders>
        </ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
