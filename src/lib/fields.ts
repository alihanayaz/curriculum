import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { frontmatter } from "fumadocs-core/content/md/frontmatter";
import type { StructuredData } from "fumadocs-core/mdx-plugins/remark-structure";
import type { TOCItemType } from "fumadocs-core/toc";
import { parse } from "yaml";
import { z } from "zod";
import { resourceByline } from "./resources";
import { frontmatterSchema, resourcesFileSchema, type Topic } from "./schema";

export type Field = {
  id: string;
  title: string;
  description: string;
  topics: Topic[];
  subfields: Field[];
};

export const subfieldsId = "subfields";

export function getFields(): Field[] {
  return loadField("")?.subfields ?? [];
}

export function getFieldForPage(slugs: string[]): Field | undefined {
  return slugs.length > 0 ? loadField(slugs.join("/")) : undefined;
}

function loadField(id: string): Field | undefined {
  const dir = path.join("content/docs", id);
  const page = path.join(dir, "index.mdx");
  const resources = path.join(dir, "resources.yaml");

  if (!existsSync(page)) {
    if (existsSync(resources)) {
      throw new Error(`${resources} needs an index.mdx beside it`);
    }
    return undefined;
  }

  return {
    id,
    ...readFile(page, (text) => frontmatter(text).data, frontmatterSchema),
    topics: existsSync(resources)
      ? readFile(resources, parse, resourcesFileSchema).topics
      : [],
    subfields: readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => loadField(path.posix.join(id, entry.name)))
      .filter((field) => field !== undefined)
      .sort((a, b) => a.id.localeCompare(b.id)),
  };
}

function readFile<T>(
  file: string,
  parseText: (text: string) => unknown,
  schema: z.ZodType<T>,
): T {
  try {
    return schema.parse(parseText(readFileSync(file, "utf8")));
  } catch (error) {
    const reason = error instanceof z.ZodError ? z.prettifyError(error) : error;
    throw new Error(`Invalid ${file}:\n${reason}`);
  }
}

export function countResources(field: Field): number {
  return field.subfields.reduce(
    (count, subfield) => count + countResources(subfield),
    field.topics.flatMap((topic) => topic.resources).length,
  );
}

export function getFieldToc(field: Field): TOCItemType[] {
  return [
    ...(field.subfields.length > 0
      ? [{ title: "Subfields", url: `#${subfieldsId}`, depth: 2 }]
      : []),
    ...field.topics.map((topic) => ({
      title: topic.title,
      url: `#${topic.id}`,
      depth: 2,
    })),
  ];
}

export function getFieldStructuredData(field: Field): StructuredData {
  return {
    headings: field.topics.map((topic) => ({
      id: topic.id,
      content: topic.title,
    })),
    contents: field.topics.flatMap((topic) => [
      ...(topic.description
        ? [{ heading: topic.id, content: topic.description }]
        : []),
      ...topic.resources.map((resource) => ({
        heading: topic.id,
        content: [resource.title, resourceByline(resource), resource.note]
          .filter(Boolean)
          .join(" · "),
      })),
    ]),
  };
}
