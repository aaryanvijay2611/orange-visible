// Web app manifest for ORANGE so the app can be installed as a standalone PWA.
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ORANGE",
    short_name: "ORANGE",
    description:
      "Official college information and student hangout platform for verified campus members.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF9F3",
    theme_color: "#E7833D",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
