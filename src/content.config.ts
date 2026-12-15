import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const notes = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/notes"
  }),

  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false)
  })
});

const tools = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/tools"
  }),

  schema: z.object({
    title: z.string(),
    description: z.string(),
    version: z.string(),
    status: z.enum([
      "Development",
      "Testing",
      "Released",
      "Deprecated"
    ]),
    category: z.string(),
    risk: z.enum([
      "Low",
      "Moderate",
      "High"
    ]),
    requirements: z.array(z.string()).default([]),
    downloadUrl: z.string().url().optional(),
    sourceUrl: z.string().url().optional()
  })
});
const projects = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/projects"
  }),

  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string(),

    status: z.enum([
      "Planned",
      "In progress",
      "Ongoing",
      "Released",
      "Archived"
    ]),

    technologies: z.array(z.string()).default([]),

    featured: z.boolean().default(false),
    draft: z.boolean().default(true),

    githubUrl: z.string().url().optional(),
    downloadUrl: z.string().url().optional(),
    coverImage: z.string().optional()
  })
});
const homelab = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./src/content/homelab"
  }),

  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string(),

    status: z.enum([
      "Planned",
      "In progress",
      "Working",
      "Archived"
    ]),

    technologies: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),

    featured: z.boolean().default(false),
    draft: z.boolean().default(true),

    coverImage: z.string().optional(),
    githubUrl: z.string().url().optional()
  })
});
export const collections = {
  notes,
  tools,
  projects,
  homelab
};
