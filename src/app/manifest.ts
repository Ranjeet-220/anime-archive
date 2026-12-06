import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Anime Archive",
    short_name: "Anime Archive",
    description:
      "A digital museum and historical encyclopedia of Japanese animation — from the first animated shorts of 1917 to the streaming era.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    lang: "en",
    dir: "ltr",
    theme_color: "#0a0a0c",
    background_color: "#050607",
    categories: ["entertainment", "education", "reference"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "3D Museum",
        short_name: "Museum",
        description: "Walk through the 3D Anime History Museum",
        url: "/museum",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Anime Catalog",
        short_name: "Catalog",
        description: "Browse documented anime works",
        url: "/anime",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Timeline",
        short_name: "Timeline",
        description: "Explore anime eras from 1917 to present",
        url: "/timeline",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Search Archive",
        short_name: "Search",
        description: "Search anime, studios, and creators",
        url: "/search",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
