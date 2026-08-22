import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "منصة حجز المواعيد",
    short_name: "حجز المواعيد",
    description: "احجز موعدك مع المعلم بسهولة — تحفيظ وتلاوة القرآن الكريم، القراءات، وعلوم القرآن.",
    start_url: "/ar",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#0E5C56",
    orientation: "portrait",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
