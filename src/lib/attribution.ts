import { z } from "zod";
import raw from "../../public/data/attribution-2026-12-12.json";

const text = z.string().trim().min(1);
const url = z.url({ protocol: /^https$/ });

const attributionSchema = z.strictObject({
  source: text,
  locator: text,
  url,
  excerpt: text.optional(),
  context: text.optional(),
  corroboration: z.strictObject({ label: text, url }).optional(),
});

export type Attribution = z.infer<typeof attributionSchema>;

const supplement = z
  .strictObject({
    checkedAt: z.iso.date(),
    scope: text,
    editionNotes: text,
    records: z.record(z.string().regex(/^K\d{3}$/), attributionSchema),
  })
  .parse(raw);

const records = new Map(Object.entries(supplement.records));

/** A separate passage citation leaves the scored paraphrase and its history intact. */
export function attributionFor(id: string): Attribution | undefined {
  return records.get(id);
}

export const attributionInfo = {
  checkedAt: supplement.checkedAt,
  scope: supplement.scope,
  editionNotes: supplement.editionNotes,
};

export const attributionStats = {
  records: records.size,
  excerpts: [...records.values()].filter((record) => record.excerpt).length,
};
