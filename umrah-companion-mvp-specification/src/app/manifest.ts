import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rihlah — Umrah Companion",
    short_name: "Rihlah",
    description: "Worship, permits, prayer, and transport in one Umrah companion.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3ecdf",
    theme_color: "#0e4c3a",
    lang: "en",
    icons: [
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
