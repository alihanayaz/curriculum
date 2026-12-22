import { Card, Cards } from "fumadocs-ui/components/card";
import { Heading } from "fumadocs-ui/components/heading";
import { type Field, getSubfieldsHeading } from "@/lib/fields";
import { resourceByline } from "@/lib/resources";
import { docsRoute } from "@/lib/shared";
import { ResourceCard } from "./resource-card";

export function ResourceList({ field }: { field: Field }) {
  if (field.subfields.length === 0 && field.topics.length === 0) {
    return <p className="text-fd-muted-foreground">No resources yet.</p>;
  }

  const subfieldsHeading = getSubfieldsHeading(field);

  return (
    <>
      {field.subfields.length > 0 && (
        <section>
          <Heading as="h2" id={subfieldsHeading.id}>
            {subfieldsHeading.title}
          </Heading>
          <Cards>
            {field.subfields.map((subfield) => (
              <Card
                key={subfield.id}
                href={`${docsRoute}/${subfield.id}`}
                title={subfield.title}
                description={subfield.description}
              />
            ))}
          </Cards>
        </section>
      )}
      {field.topics.map((topic) => (
        <section key={topic.id}>
          <Heading as="h2" id={topic.id}>
            {topic.title}
          </Heading>
          {topic.description && <p>{topic.description}</p>}
          <div className="not-prose flex flex-col gap-3">
            {topic.resources.map((resource) => (
              <ResourceCard
                key={`${resource.title} · ${resourceByline(resource)}`}
                resource={resource}
              />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
