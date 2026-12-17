// The name of an exported file: dated in the reader's own day, so each day's
// export is a new file next to the earlier ones.
export function exportFileName(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `dc-systems-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}
