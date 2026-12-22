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

export const resourceTypeDescriptions: Record<ResourceType, string> = {
  article: "An essay, a blog post or a single encyclopedia entry.",
  book: "A book, in print, as an e-book or as an audiobook.",
  course: "A structured course, from a single class to a multi-course program.",
  documentary: "A documentary film or series.",
  paper: "An academic paper.",
  playlist: "A series of videos, such as a lecture series.",
  podcast: "A podcast, or a single episode of one.",
  reference:
    "Something to look things up in rather than read through: a dictionary, an encyclopedia, an atlas or documentation.",
  video: "A single video: a lecture, a talk or an explainer.",
  website:
    "A site to explore: a reading list, an interactive tutorial, a blog or an archive.",
};

export const resourcePropertyDescriptions: Record<keyof Resource, string> = {
  type: "One of the types above.",
  title: "The resource's own title.",
  url: "Where to find it online.",
  by: "Who made it: an author, teacher, institution, channel, director or host. One name or a list.",
  via: "Where it is published, if not by its maker: a platform, a broadcaster, a publisher or a journal. For a podcast episode, the show.",
  year: "The year it was published.",
  language:
    "The two-letter ISO 639-1 code of the language it is in, such as `tr`. Leave it out for English, the default. If it is offered in several languages, give the original one and mention the others in `note`.",
  free: "`true` if it can be used for free, free audits included. Leave it out if it is paid or unknown.",
  note: "Why it is on the list, in a sentence or two.",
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
