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

export function getFields(): Field[] {
  return getField([])?.subfields ?? [];
}

export function getField(slugs: string[]): Field | undefined {
  const dir = path.join("content/docs", ...slugs);
  const page = path.join(dir, "index.mdx");
  const resources = path.join(dir, "resources.yaml");

  if (!existsSync(page)) {
    if (existsSync(resources)) {
      throw new Error(`${resources} needs an index.mdx beside it`);
    }
    return undefined;
  }

  return {
    id: slugs.join("/"),
    ...readFile(page, (text) => frontmatter(text).data, frontmatterSchema),
    topics: existsSync(resources)
      ? readFile(resources, parse, resourcesFileSchema).topics
      : [],
    subfields: readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => getField([...slugs, entry.name]))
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

export function getSubfieldsHeading(field: Field) {
  return field.id === ""
    ? { id: "fields", title: "Fields" }
    : { id: "subfields", title: "Subfields" };
}

export function getFieldToc(field: Field): TOCItemType[] {
  const headings = [
    ...(field.subfields.length > 0 ? [getSubfieldsHeading(field)] : []),
    ...field.topics,
  ];
  return headings.map(({ id, title }) => ({ title, url: `#${id}`, depth: 2 }));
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
