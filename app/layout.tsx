import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Xitter", template: "%s / Xitter" },
  description: "See what’s happening. Join the conversation on Xitter.",
  applicationName: "Xitter",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { colorScheme: "dark light", themeColor: "#000000", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="theme" strategy="beforeInteractive">{`try{document.documentElement.dataset.theme=localStorage.getItem('xitter-theme')||'dark'}catch(e){}`}</Script>
        {children}
      </body>
    </html>
  );
}
