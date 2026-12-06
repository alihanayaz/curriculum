import { z } from "zod";

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be lowercase kebab-case");

const language = z
  .string()
  .regex(/^[a-z]{2}$/, "must be a two-letter ISO 639-1 code")
  .default("en");

const year = z.int().min(0).max(new Date().getFullYear());

const credit = z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]);

const shared = {
  title: z.string().min(1),
  url: z.url().optional(),
  by: credit.optional(),
  via: z.string().min(1).optional(),
  year: year.optional(),
  language,
  free: z.boolean().optional(),
  note: z.string().min(1).optional(),
};

const linked = { url: z.url() };
const credited = { by: credit };

function resourceType<T extends string, Required extends z.ZodRawShape>(
  type: T,
  required: Required,
) {
  const fields = { ...shared, ...required } as Omit<
    typeof shared,
    keyof Required
  > &
    Required;
  return z.strictObject({ type: z.literal(type), ...fields });
}

export const resourceSchema = z.discriminatedUnion("type", [
  resourceType("article", linked),
  resourceType("book", credited),
  resourceType("course", { ...linked, ...credited }),
  resourceType("documentary", {}),
  resourceType("paper", credited),
  resourceType("playlist", { ...linked, ...credited }),
  resourceType("podcast", { ...linked, ...credited }),
  resourceType("reference", {}),
  resourceType("video", { ...linked, ...credited }),
  resourceType("website", linked),
]);

export const topicSchema = z.strictObject({
  id: slug,
  title: z.string().min(1),
  description: z.string().min(1).optional(),
  resources: z.array(resourceSchema).min(1),
});

export const fieldSchema = z
  .strictObject({
    topics: z.array(topicSchema).min(1),
  })
  .superRefine((field, ctx) => {
    const seen = new Set<string>();
    field.topics.forEach((topic, index) => {
      if (seen.has(topic.id)) {
        ctx.addIssue({
          code: "custom",
          message: `duplicate topic id "${topic.id}"`,
          path: ["topics", index, "id"],
        });
      }
      seen.add(topic.id);
    });
  });

export type Resource = z.infer<typeof resourceSchema>;
export type ResourceType = Resource["type"];
export type Topic = z.infer<typeof topicSchema>;
export type Field = z.infer<typeof fieldSchema>;

export const resourceTypes = resourceSchema.options.map(
  (option) => option.shape.type.value,
) as ResourceType[];
