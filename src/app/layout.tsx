import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/data/site";
import { HOME_DATA } from "@/data/home";

const vipnagorgialla = localFont({
  src: [
    {
      path: "../../public/fonts/Vipnagorgialla-Rg.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Vipnagorgialla-Rg-It.otf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../public/fonts/Vipnagorgialla-Bd.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../public/fonts/Vipnagorgialla-Bd-It.otf",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-vipnagorgialla",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#E86439",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: HOME_DATA.seo.title,
    template: "%s | Bray Electric LLC",
  },
  description: HOME_DATA.seo.description,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: HOME_DATA.seo.title,
    description: HOME_DATA.seo.description,
    images: [
      {
        url: SITE_CONFIG.logo.primary,
        width: 844,
        height: 295,
        alt: "Bray Electric LLC — Licensed Electrical Contractor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_DATA.seo.title,
    description: HOME_DATA.seo.description,
    images: [SITE_CONFIG.logo.primary],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${vipnagorgialla.variable} ${montserrat.variable}`}>
      <body className="flex min-h-screen flex-col bg-white font-sans text-[#231F20] antialiased">
        {children}
      </body>
    </html>
  );
}
