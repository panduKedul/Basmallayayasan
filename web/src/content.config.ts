import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const materi = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/materi' }),
  schema: z.object({
    judul: z.string(),
    tingkat: z.number().int().min(1).max(4),
    urutan: z.number().int(),
    ringkas: z.string(),
    menit: z.number().int(),
    ayat: z.array(z.string()).default([]),
    sumber: z.array(z.object({ judul: z.string(), url: z.string().url().optional() })).default([]),
    status: z.enum(['draf', 'ditinjau']).default('draf'),
  }),
});

export const collections = { materi };
