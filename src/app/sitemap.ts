import type { MetadataRoute } from "next";
import deployment from "../../config/public-site.json";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/predictions/", "/methodology/", "/sources/"].map((path) => ({
    url: `${deployment.origin}${deployment.basePath}${path}`,
  }));
}
