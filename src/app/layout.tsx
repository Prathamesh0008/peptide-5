import type { Metadata } from "next";
import { Cormorant_Garamond, JetBrains_Mono, Work_Sans } from "next/font/google";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { StoreProviders } from "@/components/providers/StoreProviders";
import { NoticeGate } from "@/components/ui/NoticeGate";
import { siteConfig } from "@/config/site";
import { getCurrentUser } from "@/server/auth";
import "./globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-cormorant", display: "swap" });
const workSans = Work_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-work-sans", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-jetbrains-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.baseUrl),
  title: { default: `${siteConfig.name} — ${siteConfig.tagline}`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  robots: { index: false, follow: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${workSans.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen flex flex-col bg-paper text-indigo antialiased">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-indigo focus:text-paper focus:px-4 focus:py-2 focus:text-base">
          Skip to ledger
        </a>
        <StoreProviders initialUser={user}>
          <SiteHeader />
          <main id="main-content" className="flex-1">{children}</main>
          <SiteFooter />
          {siteConfig.noticeGate.enabled ? <NoticeGate /> : null}
        </StoreProviders>
      </body>
    </html>
  );
}
