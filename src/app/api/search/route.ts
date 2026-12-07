import { createFromSource } from "fumadocs-core/search/server";
import { getFieldForPage, getFieldStructuredData } from "@/lib/fields";
import { source } from "@/lib/source";

export const revalidate = false;

export const { staticGET: GET } = createFromSource(source, {
  // https://docs.orama.com/docs/orama-js/supported-languages
  language: "english",
  async buildIndex(page) {
    const structuredData = await page.data.structuredData();
    const field = getFieldForPage(page.slugs);
    const fieldData = field && getFieldStructuredData(field);

    return {
      id: page.url,
      url: page.url,
      title: page.data.title,
      description: page.data.description,
      structuredData: fieldData
        ? {
            headings: [...structuredData.headings, ...fieldData.headings],
            contents: [...structuredData.contents, ...fieldData.contents],
          }
        : structuredData,
    };
  },
});
