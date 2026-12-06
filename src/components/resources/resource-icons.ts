import {
  BookOpen,
  CirclePlay,
  Clapperboard,
  FileText,
  Globe,
  GraduationCap,
  Library,
  ListVideo,
  type LucideIcon,
  Newspaper,
  Podcast,
} from "lucide-react";
import type { ResourceType } from "@/lib/schema";

export const resourceTypeIcons: Record<ResourceType, LucideIcon> = {
  article: Newspaper,
  book: BookOpen,
  course: GraduationCap,
  documentary: Clapperboard,
  paper: FileText,
  playlist: ListVideo,
  podcast: Podcast,
  reference: Library,
  video: CirclePlay,
  website: Globe,
};
