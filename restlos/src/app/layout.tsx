import type { Metadata, Viewport } from "next";
import "@fontsource-variable/familjen-grotesk/index.css";
import "@fontsource-variable/shantell-sans/index.css";
import "./globals.css";
import { ServiceWorker } from "@/components/ServiceWorker";

export const metadata: Metadata = {
  title: "Restlos: Kochen mit dem, was da ist",
  description: "Foto vom Kühlschrank machen und sofort 3 Rezepte bekommen, ohne einkaufen zu gehen.",
  applicationName: "Restlos",
  appleWebApp: { capable: true, title: "Restlos", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#a9bd9d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className="antialiased">
      <body className="font-sans">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
