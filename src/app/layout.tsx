import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Khadija Marie Dione — Junior Business Analyst | MIAGE | Finance & IT",
  description:
    "Portfolio de Khadija Marie Dione, étudiante en 2e année de MIAGE au CESAG. Informatique & Gestion, Data Analysis, Finance et Business Intelligence.",
  keywords: [
    "Khadija Marie Dione",
    "Junior Business Analyst",
    "MIAGE",
    "Finance & IT",
    "Data Analysis",
    "Business Intelligence",
    "CESAG",
    "Portfolio",
  ],
  openGraph: {
    title: "Khadija Marie Dione — Portfolio | MIAGE · Finance & IT",
    description:
      "Étudiante en 2e année de MIAGE — Informatique & Gestion, Data Analysis, Finance et Business Intelligence.",
    type: "website",
    locale: "fr_FR",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('kmd-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
