import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Restlos: Kochen mit dem, was da ist",
    short_name: "Restlos",
    description: "Foto vom Kühlschrank machen und sofort 3 Rezepte bekommen.",
    lang: "de",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf8ee",
    theme_color: "#a9bd9d",
    categories: ["food", "lifestyle"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
