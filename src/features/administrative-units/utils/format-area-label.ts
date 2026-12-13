export const formatAreaLabel = (ward?: string | null, province?: string | null): string =>
  [ward?.trim(), province?.trim()].filter(Boolean).join(', ');
