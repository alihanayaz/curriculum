import { type Field, getSubfieldsHeading } from "./fields";
import { resourceDetails, resourceTypeLabels } from "./resources";
import type { Resource } from "./schema";

export function joinBlocks(blocks: (string | undefined)[]): string {
  return blocks.filter(Boolean).join("\n\n");
}

export function table(header: string[], rows: string[][]): string {
  return [header, header.map(() => "---"), ...rows]
    .map((cells) => `| ${cells.map(escapeCell).join(" | ")} |`)
    .join("\n");
}

function escapeCell(text: string): string {
  return text.replaceAll("|", "\\|").replace(/\s*\n\s*/g, " ");
}

export function fieldMarkdown(
  field: Field,
  link: (subfield: Field) => string,
): string {
  if (field.subfields.length === 0 && field.topics.length === 0) {
    return "No resources yet.";
  }

  return joinBlocks([
    ...(field.subfields.length > 0
      ? [
          `## ${getSubfieldsHeading(field).title}`,
          fieldTable(field.subfields, link),
        ]
      : []),
    ...field.topics.flatMap((topic) => [
      `## ${topic.title}`,
      topic.description,
      table(
        ["Resource", "Type", "Details", "Note"],
        topic.resources.map(resourceRow),
      ),
    ]),
  ]);
}

export function fieldTable(
  fields: Field[],
  link: (field: Field) => string,
): string {
  return table(
    ["Field", "Description", "Resources"],
    fields.map((field) => [
      `[${field.title}](${link(field)})`,
      field.description,
      String(countResources(field)),
    ]),
  );
}

function countResources(field: Field): number {
  return field.subfields.reduce(
    (count, subfield) => count + countResources(subfield),
    field.topics.flatMap((topic) => topic.resources).length,
  );
}

function resourceRow(resource: Resource): string[] {
  const title = resource.title.replace(/[[\]]/g, "\\$&");
  const details = [
    ...resourceDetails(resource),
    ...(resource.language === "en" ? [] : [resource.language.toUpperCase()]),
    ...(resource.free ? ["Free"] : []),
  ];
  return [
    resource.url ? `[${title}](${resource.url})` : title,
    resourceTypeLabels[resource.type],
    details.join(" · "),
    resource.note ?? "",
  ];
}
