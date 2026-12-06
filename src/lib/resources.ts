import type { Resource, ResourceType } from "./schema";

export const resourceTypeLabels: Record<ResourceType, string> = {
  article: "Article",
  book: "Book",
  course: "Course",
  documentary: "Documentary",
  paper: "Paper",
  playlist: "Playlist",
  podcast: "Podcast",
  reference: "Reference",
  video: "Video",
  website: "Website",
};

export function resourceDetails(resource: Resource): string[] {
  const by = Array.isArray(resource.by) ? resource.by.join(", ") : resource.by;
  return [by, resource.via, resource.year]
    .filter((part) => part !== undefined)
    .map(String);
}

export function resourceByline(resource: Resource): string {
  return [resourceTypeLabels[resource.type], ...resourceDetails(resource)].join(
    " · ",
  );
}
