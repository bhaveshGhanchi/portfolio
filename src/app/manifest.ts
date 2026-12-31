import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bhavesh Ghanchi",
    short_name: "Bhavesh",
    start_url: "/",
    display: "browser",
    background_color: "#f6f5f2",
    theme_color: "#f6f5f2",
    icons: [64, 192, 512].map((n) => ({ src: `/icons/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" })),
  };
}
