import { ExternalLink } from "lucide-react";
import { resourceByline } from "@/lib/resources";
import type { Resource } from "@/lib/schema";
import { resourceTypeIcons } from "./resource-icons";

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border px-1.5 py-0.5 text-xs font-medium text-fd-muted-foreground">
      {children}
    </span>
  );
}

export function ResourceCard({ resource }: { resource: Resource }) {
  const Icon = resourceTypeIcons[resource.type];

  return (
    <article className="flex gap-3 rounded-xl border bg-fd-card p-4 text-fd-card-foreground">
      <div className="h-fit shrink-0 rounded-lg border bg-fd-muted p-1.5 shadow-md text-fd-muted-foreground">
        <Icon className="size-4" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-medium">
          {resource.url ? (
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              {resource.title}
              <ExternalLink
                className="ms-1 inline size-3.5 align-baseline text-fd-muted-foreground"
                aria-hidden
              />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            resource.title
          )}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-fd-muted-foreground">
          <span>{resourceByline(resource)}</span>
          {resource.language !== "en" && (
            <Badge>{resource.language.toUpperCase()}</Badge>
          )}
          {resource.free && <Badge>Free</Badge>}
        </div>
        {resource.note && <p className="mt-2 text-sm">{resource.note}</p>}
      </div>
    </article>
  );
}
