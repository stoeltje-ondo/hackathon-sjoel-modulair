import type { Participant } from "@pinio/shared";
import { buildParticipantFromMetadata } from "./participant-from-metadata";

export type CsvImportResult = {
  participants: Omit<Participant, "id">[];
  errors: string[];
};

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase();
}

function detectDelimiter(line: string): "," | ";" {
  const commas = (line.match(/,/g) ?? []).length;
  const semicolons = (line.match(/;/g) ?? []).length;
  return semicolons > commas ? ";" : ",";
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (char === '"') {
      if (inQuotes && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  result.push(current.trim());
  return result;
}

function mapHeadersToFields(
  csvHeaders: string[],
  metadataFields: string[],
): Map<number, string> {
  const fieldsByHeader = new Map(
    metadataFields.map((field) => [normalizeHeader(field), field]),
  );
  const mapping = new Map<number, string>();

  csvHeaders.forEach((header, index) => {
    const field = fieldsByHeader.get(normalizeHeader(header));
    if (field) {
      mapping.set(index, field);
    }
  });

  return mapping;
}

export function parseParticipantsCsv(
  csvText: string,
  metadataFields: string[],
  researchId: string,
  startPointId: string,
): CsvImportResult {
  const errors: string[] = [];
  const participants: Omit<Participant, "id">[] = [];

  if (metadataFields.length === 0) {
    return { participants, errors: ["Definieer eerst metadatavelden."] };
  }

  const lines = csvText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      participants,
      errors: ["Het CSV-bestand bevat geen datarijen."],
    };
  }

  const delimiter = detectDelimiter(lines[0]!);
  const headers = parseCsvLine(lines[0]!, delimiter);
  const columnMapping = mapHeadersToFields(headers, metadataFields);
  const mappedFields = new Set(columnMapping.values());

  const missingFields = metadataFields.filter((field) => !mappedFields.has(field));
  if (missingFields.length > 0) {
    return {
      participants,
      errors: [
        `Ontbrekende kolommen: ${missingFields.join(", ")}. De kopregel moet overeenkomen met de metadatavelden.`,
      ],
    };
  }

  for (let rowIndex = 1; rowIndex < lines.length; rowIndex += 1) {
    const cells = parseCsvLine(lines[rowIndex]!, delimiter);
    const values = Object.fromEntries(
      metadataFields.map((field) => {
        const columnIndex = [...columnMapping.entries()].find(([, mappedField]) => mappedField === field)?.[0];
        return [field, columnIndex === undefined ? "" : (cells[columnIndex] ?? "")];
      }),
    );

    const hasAllValues = metadataFields.every((field) => values[field]?.trim());
    if (!hasAllValues) {
      errors.push(`Rij ${rowIndex + 1}: niet alle velden zijn ingevuld.`);
      continue;
    }

    const participant = buildParticipantFromMetadata(
      metadataFields,
      values,
      researchId,
      startPointId,
    );

    if (!participant.email && metadataFields.includes("email")) {
      errors.push(`Rij ${rowIndex + 1}: e-mailadres ontbreekt.`);
      continue;
    }

    participants.push(participant);
  }

  if (participants.length === 0 && errors.length === 0) {
    errors.push("Geen geldige deelnemers gevonden in het CSV-bestand.");
  }

  return { participants, errors };
}
