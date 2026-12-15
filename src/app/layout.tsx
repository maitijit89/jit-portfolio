import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import { Providers } from "@/components/Providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fafaf9",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://jitmaiti.com"),
  title: {
    default: "Jit Maiti — Full-Stack Developer & Systems Engineer",
    template: "%s — Jit Maiti",
  },
  description:
    "Full-stack software engineer building resilient Node.js/TypeScript backends, Next.js web applications, 120Hz Flutter apps, and autonomous AI systems.",
  verification: {
    google: "googled40f15c3438c8fb9",
  },
  other: {
    "google-adsense-account": "ca-pub-3278575768698604",
  },
  openGraph: {
    title: "Jit Maiti — Full-Stack Developer & Engineering Publications",
    description:
      "Full-stack developer portfolio and technical engineering insights across web, mobile, distributed systems, and AI agent architectures.",
    type: "website",
    locale: "en_US",
    url: "https://jitmaiti.com",
  },
  twitter: {
    card: "summary_large_image",
    title: "Jit Maiti — Full-Stack Developer & Engineering Publications",
    description:
      "Full-stack software engineer building resilient backends, fast web/mobile interfaces, and autonomous AI systems.",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://jitmaiti.com/#person",
      name: "Jit Maiti",
      jobTitle: "Full-Stack Developer & Software Engineer",
      url: "https://jitmaiti.com",
      sameAs: [
        "https://github.com/maitijit89",
        "https://www.linkedin.com/in/debjit-maiti-307269347",
        "https://www.instagram.com/jit.kumar.207",
      ],
      knowsAbout: [
        "Next.js",
        "Node.js",
        "TypeScript",
        "Flutter",
        "Distributed Systems",
        "Autonomous AI Agents",
        "Cloud Computing",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://jitmaiti.com/#website",
      url: "https://jitmaiti.com",
      name: "Jit Maiti — Full-Stack Developer Portfolio & Engineering Publications",
      publisher: {
        "@id": "https://jitmaiti.com/#person",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} light`}
    >
      <body>
        <link
          rel="preconnect"
          href="https://api.fontshare.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=clash-display@500,600,700&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <Providers>{children}</Providers>
        <Script
          id="google-adsense"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3278575768698604"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
