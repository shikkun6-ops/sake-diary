import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://sake-diary-five.vercel.app";

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/ja`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/ja/events`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/ja/search`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/ja/learn`,
      lastModified: new Date(),
    },
  ];
}