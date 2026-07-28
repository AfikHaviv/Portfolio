// Tiny classnames helper — avoids adding the `clsx` dependency for a
// handful of conditional class merges.
export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}
