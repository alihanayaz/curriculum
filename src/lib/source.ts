import { llms, loader } from "fumadocs-core/source";
import { pageSchema } from "fumadocs-core/source/schema";
import { defineCollections } from "fumadocs-mdx/macro";
import { getFieldForPage, getFields } from "./fields";
import { fieldMarkdown, joinBlocks } from "./markdown";
import { appDescription, appName, docsRoute } from "./shared";

const docs = defineCollections({
  type: "doc",
  dir: "content/docs",
  files: ["**/*.mdx"],
  schema: pageSchema,
});

const { files } = docs.toFumadocsSource();

files.push({
  type: "meta",
  path: "meta.json",
  data: { title: appName, description: appDescription },
});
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
  renderPage: async (page) => {
    const field = getFieldForPage(page.slugs);
    return joinBlocks([
      `# ${page.data.title} (${page.url})`,
      page.data.description,
      await page.data.getText("processed"),
      field && fieldMarkdown(field, ({ id }) => `${docsRoute}/${id}`),
    ]);
  },
  // link to the files under `/llms.mdx`
  renderUrl: (item) =>
    /^\/.*\.(md|txt)$/.test(item.url) ? `/llms.mdx${item.url}` : item.url,
});
