import { z } from "zod";

const dateStringSchema = z
  .string()
  .min(1)
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Fecha inválida.",
  });

export const precipitationCreateSchema = z.object({
  precipitationDate: dateStringSchema,
  notes: z.string().trim().min(1, "Las notas son obligatorias.").max(500),
});

export const precipitationUpdateSchema = z.object({
  precipitationDate: dateStringSchema.optional(),
  notes: z.string().trim().min(1, "Las notas son obligatorias.").max(500),
});

export const precipitationQuerySchema = z.object({
  from: dateStringSchema.optional(),
  to: dateStringSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().min(1),
});
