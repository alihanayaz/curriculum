import { llms, loader } from "fumadocs-core/source";
import { pageSchema } from "fumadocs-core/source/schema";
import { defineCollections } from "fumadocs-mdx/macro";
import { getFields } from "./fields";
import { docsRoute } from "./shared";

const docs = defineCollections({
  type: "doc",
  dir: "content/docs",
  files: ["**/*.mdx"],
  schema: pageSchema,
});

const { files } = docs.toFumadocsSource();

for (const { id, title, description } of getFields()) {
  files.push({
    type: "meta",
    path: `${id}/meta.json`,
    data: { title, description, root: true },
  });
}

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({ files }, { baseUrl: docsRoute });

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText("processed")}`,
  // link to the files under `/llms.mdx`
  renderUrl: (item) =>
    /^\/.*\.(md|txt)$/.test(item.url) ? `/llms.mdx${item.url}` : item.url,
});
