import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SuggestionHub — MAKAUT Semester-Wise Exam Suggestions",
    short_name: "SuggestionHub",
    description:
      "Explore MAKAUT B.Tech semester-wise exam suggestions, subject previews, important topics and academic resources. Powered by SN Security.",
    start_url: "/",
    display: "standalone",
    background_color: "#03050a",
    theme_color: "#090d18",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/assets/branding/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/assets/branding/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
