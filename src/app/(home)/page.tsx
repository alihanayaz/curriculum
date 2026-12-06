import Link from "next/link";
import { appDescription, appName } from "@/lib/shared";

export default function HomePage() {
  return (
    <div className="flex flex-col justify-center text-center flex-1 px-4">
      <h1 className="text-3xl font-bold mb-4">{appName}</h1>
      <p className="text-fd-muted-foreground mb-6">{appDescription}</p>
      <p>
        <Link href="/docs" className="font-medium underline">
          Browse the resources
        </Link>
      </p>
    </div>
  );
}
