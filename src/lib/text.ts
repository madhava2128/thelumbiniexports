/**
 * Strips inline `**...**` emphasis markers for plain-text contexts such as JSON-LD.
 */
export function stripStrongMarkers(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1");
}
