import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"] });
const biroScript = localFont({
  src: "../../public/biro-script-plus.woff2",
  variable: "--font-handwriting",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ztris - Financial Modeling Platform",
  description: "Build, simulate, and analyze financial models",
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${biroScript.variable}`}>
        <Providers>
          {children}
          <Toaster richColors position="top-right" />
        </Providers>
      </body>
    </html>
  );
}
