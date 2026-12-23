import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Navigation from "@/components/layout/Navigation";
import Providers from "@/components/layout/Providers";
import { profile } from "@/data/profile";
import "./globals.css";

const display = localFont({
  src: "./fonts/Anton.woff2",
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const body = localFont({
  src: "./fonts/SpaceGrotesk.woff2",
  weight: "300 700",
  variable: "--font-body",
  display: "swap",
});

const title = `${profile.name}, ${profile.role}`;
const description = `${profile.intro} ${profile.experienceNote}. ${profile.badge}.`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: profile.name, locale: "en_IN", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#0d0c0a", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Providers>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Navigation />
          {children}
          <footer className="site-footer">
            <span>
              © {new Date().getFullYear()} {profile.name}
            </span>
            <span>Built with Next.js and GSAP</span>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
