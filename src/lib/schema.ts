import { z } from "zod";

const text = z.string().min(1);
const url = z.url();
const by = z.union(
  [text, z.array(text).min(1)],
  "must be a name or a list of names",
);

const properties = {
  title: text,
  url: url.optional(),
  by: by.optional(),
  via: text.optional(),
  year: z.int().min(0).max(new Date().getFullYear()).optional(),
  language: z
    .string()
    .regex(/^[a-z]{2}$/, "must be a two-letter ISO 639-1 code")
    .default("en"),
  free: z.boolean().optional(),
  note: text.optional(),
};

export const resourceSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("article"), ...properties, url }),
  z.strictObject({ type: z.literal("book"), ...properties, by }),
  z.strictObject({ type: z.literal("course"), ...properties, url, by }),
  z.strictObject({ type: z.literal("documentary"), ...properties }),
  z.strictObject({ type: z.literal("paper"), ...properties, by }),
  z.strictObject({ type: z.literal("playlist"), ...properties, url, by }),
  z.strictObject({ type: z.literal("podcast"), ...properties, url, by }),
  z.strictObject({ type: z.literal("reference"), ...properties }),
  z.strictObject({ type: z.literal("video"), ...properties, url, by }),
  z.strictObject({ type: z.literal("website"), ...properties, url }),
]);

const topicSchema = z.strictObject({
  id: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be lowercase kebab-case"),
  title: text,
  description: text.optional(),
  resources: z.array(resourceSchema).min(1),
});

export const frontmatterSchema = z.object({
  title: text,
  description: text,
});

export const resourcesFileSchema = z.strictObject({
  topics: z
    .array(topicSchema)
    .min(1)
    .refine(
      (topics) => new Set(topics.map(({ id }) => id)).size === topics.length,
      "topic ids must be unique",
    ),
});

export type Resource = z.infer<typeof resourceSchema>;
export type ResourceType = Resource["type"];
export type Topic = z.infer<typeof topicSchema>;
