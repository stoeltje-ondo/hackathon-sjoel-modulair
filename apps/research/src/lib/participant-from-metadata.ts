import type { Participant } from "@pinio/shared";

export function buildParticipantFromMetadata(
  metadataFields: string[],
  values: Record<string, string>,
  researchId: string,
  startPointId: string,
): Omit<Participant, "id"> {
  const metadata = Object.fromEntries(
    metadataFields.map((field) => [field, values[field]?.trim() ?? ""]),
  );

  return {
    researchId,
    startPointId,
    name: metadata.naam?.trim() || metadata.name?.trim() || "Onbekend",
    email: metadata.email?.trim() || "",
    status: "uitgenodigd",
    metadata,
  };
}
