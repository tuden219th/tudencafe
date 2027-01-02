import Traffic from "@/components/Traffic";
import type { Metadata, Viewport } from "next";
import { Montserrat, Dancing_Script } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { schemas } from "@/lib/schema";

const montserrat = Montserrat({
  subsets: ["vietnamese"],
  variable: "--font-montserrat",
  weight: ["400", "500", "600", "700"],
});

const dancing = Dancing_Script({
  subsets: ["vietnamese"],
  variable: "--font-logo",
  weight: ["600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#F5EBDD",
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  metadataBase: new URL("https://tudencafe.com"),

  title: {
    default: "Từ Đến Coffee – Cà phê tại 219 Tô Hiệu, Nghĩa Đô, Hà Nội",
    template: "%s | Từ Đến Coffee",
  },

  description:
    "Xem menu, giá đồ uống và đường đến Từ Đến Coffee ở 219 Tô Hiệu, Nghĩa Đô, khu vực Cầu Giấy, Hà Nội. Quán mở cửa hằng ngày từ 7h đến 22h.",

  alternates: {
    canonical: "https://tudencafe.com/",
  },

  keywords: [
    "Từ Đến Coffee",
    "Từ Đến",
    "Tuden Cafe",
    "Coffee Hà Nội",
    "Cafe Hà Nội",
    "Cafe Nghĩa Đô",
    "Cafe Tô Hiệu",
    "Specialty Coffee",
  ],

  authors: [
    {
      name: "Từ Đến Coffee",
    },
  ],

  creator: "Từ Đến Coffee",

  openGraph: {
    title: "Từ Đến Coffee – Cà phê tại 219 Tô Hiệu, Nghĩa Đô, Hà Nội",

    description:
      "Xem menu, giá đồ uống và đường đến Từ Đến Coffee ở 219 Tô Hiệu, Nghĩa Đô, khu vực Cầu Giấy, Hà Nội. Quán mở cửa hằng ngày từ 7h đến 22h.",

    url: "https://tudencafe.com",

    siteName: "Từ Đến Coffee",

    locale: "vi_VN",

    type: "website",

    images: [
      {
        url: "https://tudencafe.com/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Từ Đến Coffee",
      },
    ],
  },

  twitter: { card: "summary_large_image" },

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  category: "Coffee shop",

  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body
        className={`
          ${montserrat.variable}
          ${dancing.variable}
        `}
      >
        {schemas.map((schema, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema),
            }}
          />
        ))}

        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>

        <Traffic />
        <Analytics />
      </body>
    </html>
  );
}
