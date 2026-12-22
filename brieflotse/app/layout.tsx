import type { Metadata, Viewport } from "next";
import ServiceWorker from "@/components/ServiceWorker";
import "./globals.css";

export const metadata: Metadata = {
  title: "BriefLotse: Behördenpost einfach verstehen",
  description: "Foto vom Brief machen und in einfachen Sätzen lesen, was drinsteht. Mit Frist und Antwortschreiben.",
  applicationName: "BriefLotse",
  appleWebApp: { capable: true, title: "BriefLotse", statusBarStyle: "default" },
  formatDetection: { telephone: false, date: false },
};

export const viewport: Viewport = { themeColor: "#1c4f82" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="min-h-dvh antialiased">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
