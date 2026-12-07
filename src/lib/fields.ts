import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { StructuredData } from "fumadocs-core/mdx-plugins/remark-structure";
import type { TOCItemType } from "fumadocs-core/toc";
import { parse } from "yaml";
import { z } from "zod";
import { resourceByline } from "./resources";
import { fieldSchema, type Topic } from "./schema";

const contentDir = path.join(process.cwd(), "content/docs");

export const subfieldsId = "subfields";

export type FieldNode = {
  id: string;
  slugs: string[];
  title: string;
  description?: string;
  topics: Topic[];
  subfields: FieldNode[];
};

const frontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1).optional(),
});

function fail(file: string, issues: string[]): never {
  const relative = path.relative(process.cwd(), file);
  throw new Error(
    `Invalid ${relative}:\n${issues.map((i) => `  - ${i}`).join("\n")}`,
  );
}

function readFrontmatter(file: string) {
  const match = readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const result = frontmatterSchema.safeParse(match ? parse(match[1]) : {});
  if (!result.success) fail(file, ["frontmatter needs a title"]);
  return result.data;
}

function readTopics(file: string): Topic[] {
  if (!existsSync(file)) return [];
  const result = fieldSchema.safeParse(parse(readFileSync(file, "utf8")));
  if (!result.success) {
    fail(
      file,
      result.error.issues.map(
        (issue) => `${issue.path.join(".")}: ${issue.message}`,
      ),
    );
  }
  return result.data.topics;
}

function loadField(slugs: string[]): FieldNode | undefined {
  const dir = path.join(contentDir, ...slugs);
  const page = path.join(dir, "index.mdx");
  const resources = path.join(dir, "resources.yaml");
  if (!existsSync(page)) {
    if (existsSync(resources))
      fail(resources, ["needs an index.mdx beside it"]);
    return undefined;
  }

  const topics = readTopics(resources);
  const subfields = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => loadField([...slugs, entry.name]))
    .filter((field) => field !== undefined)
    .sort((a, b) => a.id.localeCompare(b.id));
  if (subfields.length > 0 && topics.some((t) => t.id === subfieldsId)) {
    fail(resources, [`topic id "${subfieldsId}" is used by the subfield list`]);
  }

  return {
    id: slugs.join("/"),
    slugs,
    ...readFrontmatter(page),
    topics,
    subfields,
  };
}

export function getFields(): FieldNode[] {
  return loadField([])?.subfields ?? [];
}

export function getFieldForPage(slugs: string[]): FieldNode | undefined {
  return slugs.length > 0 ? loadField(slugs) : undefined;
}

export function countResources(field: FieldNode): number {
  return field.subfields.reduce(
    (count, subfield) => count + countResources(subfield),
    field.topics.reduce((count, topic) => count + topic.resources.length, 0),
  );
}

export function getFieldToc(field: FieldNode): TOCItemType[] {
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

export function getFieldStructuredData(field: FieldNode): StructuredData {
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
