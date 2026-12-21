import { BYTES_PER_KILOBYTE, BYTES_PER_MEGABYTE, SIZE_LOCALE, SIZE_UNITS } from "./constants";

function formatUnits(value: number, unit: string) {
  const formatter = new Intl.NumberFormat(SIZE_LOCALE, { maximumFractionDigits: 1 });
  const amount = formatter.format(value);
  return `${amount} ${unit}`;
}

export function formatFileSize(bytes: number) {
  if (bytes < BYTES_PER_KILOBYTE) return formatUnits(bytes, SIZE_UNITS.bytes);

  if (bytes < BYTES_PER_MEGABYTE) {
    const kilobytes = bytes / BYTES_PER_KILOBYTE;
    return formatUnits(kilobytes, SIZE_UNITS.kilobytes);
  }

  const megabytes = bytes / BYTES_PER_MEGABYTE;
  return formatUnits(megabytes, SIZE_UNITS.megabytes);
}
