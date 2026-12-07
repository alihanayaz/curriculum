import { createGetUrl } from "fumadocs-core/source";

export const appName = "Curriculum";
export const appDescription =
  "A curated collection of learning resources across many fields.";
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const docsRoute = "/docs";
export const docsImageRoute = "/og/docs";

export const gitConfig = {
  user: "alihanayaz",
  repo: "curriculum",
  branch: "master",
};

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, "image.png"];

  return { segments, url: getImageUrl(segments, page.locale) };
}
