import { v4 as uuid, validate as isUuid } from "uuid";

export function resolveUuid(incomingUuid?: string | null): string {
  if (typeof incomingUuid === "string") {
    const trimmed = incomingUuid.trim();
    if (trimmed.length > 0 && isUuid(trimmed)) {
      return trimmed;
    }
  }
  return uuid();
}
