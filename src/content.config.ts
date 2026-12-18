import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// ==========================================
// SHARED CATEGORIES
// ==========================================

export const categories = [
  "Automation",
  "Troubleshooting",
  "Tutorials",
  "Networking",
  "Infrastructure",
  "Security",
  "Self-Hosting",
  "Cloud & Services",
] as const;

// New multi-category field
const categoriesSchema = z
  .array(z.enum(categories))
  .default([]);

// Legacy single-category field
// Retained temporarily for existing articles
const legacyCategorySchema = z.string().optional();

// Shared fields for all collections
const categoryFields = {
  category: legacyCategorySchema,
  categories: categoriesSchema,
};

// ==========================================
// TECHNICAL NOTES
// ==========================================

const notes = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/notes",
  }),
  
  schema: z.object({
  title: z.string(),
  description: z.string(),
  pubDate: z.coerce.date(),
  ...categoryFields,
  tags: z.array(z.string()).default([]),
  coverImage: z.string().optional(),
  draft: z.boolean().default(false),
}),
});

// ==========================================
// POWERSHELL MODULES
// ==========================================

const tools = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/tools",
  }),

  schema: z.object({
    title: z.string(),
    description: z.string(),
    version: z.string(),

    status: z.enum([
      "Development",
      "Testing",
      "Released",
      "Deprecated",
    ]),

    ...categoryFields,

    risk: z.enum([
      "Low",
      "Moderate",
      "High",
    ]),
requirements: z.array(z.string()).default([]),
downloadUrl: z.string().url().optional(),
sourceUrl: z.string().url().optional(),
coverImage: z.string().optional(),
  }),
});

// ==========================================
// PROJECTS
// ==========================================

const projects = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/projects",
  }),

  schema: z.object({
    title: z.string(),
    description: z.string(),

    ...categoryFields,

    status: z.enum([
      "Planned",
      "In progress",
      "Ongoing",
      "Released",
      "Archived",
    ]),

    technologies: z.array(z.string()).default([]),

    featured: z.boolean().default(false),
    draft: z.boolean().default(true),

    githubUrl: z.string().url().optional(),
    downloadUrl: z.string().url().optional(),

    coverImage: z.string().optional(),
  }),
});

// ==========================================
// HOME LAB
// ==========================================

const homelab = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/homelab",
  }),

  schema: z.object({
    title: z.string(),
    description: z.string(),

    ...categoryFields,

    status: z.enum([
      "Planned",
      "In progress",
      "Working",
      "Archived",
    ]),

    technologies: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),

    featured: z.boolean().default(false),
    draft: z.boolean().default(true),

    coverImage: z.string().optional(),
    githubUrl: z.string().url().optional(),
  }),
});

// ==========================================
// EXPORT COLLECTIONS
// ==========================================

export const collections = {
  notes,
  tools,
  projects,
  homelab,
};
