import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { profile } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: "Rohit Dahal | Digital Marketing Strategist & Entrepreneur", template: "%s | Rohit Dahal" },
  description:
    "Rohit Dahal is a digital marketing strategist, SEO specialist, web developer, and technology entrepreneur, helping businesses grow through digital innovation.",
  keywords: [
    "Rohit Dahal", "Digital Marketing Strategist Nepal", "SEO Specialist Nepal",
    "Digital Marketing Expert Nepal", "Technology Entrepreneur Nepal", "AEO", "GEO",
  ],
  openGraph: { title: "Rohit Dahal", description: profile.tagline, url: profile.siteUrl, type: "profile" },
};

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "Founder & CEO",
  url: profile.siteUrl,
  worksFor: { "@type": "Organization", name: "Youth IT" },
  address: { "@type": "PostalAddress", addressLocality: "Itahari", addressCountry: "NP" },
  knowsAbout: ["SEO", "Answer Engine Optimization", "Generative Engine Optimization", "Digital Marketing", "Web Development"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
        {children}
      </body>
    </html>
  );
}
