/**
 * Generates a Fisher-Yates shuffled permutation of indices [0, 1, ..., length - 1].
 */
export function createShuffledIndices(length: number): number[] {
  const arr = Array.from({ length }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates one shuffled option-index permutation per question key.
 */
export function buildOptionOrders(
  items: { key: string; optionCount: number }[]
): Record<string, number[]> {
  const orders: Record<string, number[]> = {};
  for (const item of items) {
    orders[item.key] = createShuffledIndices(item.optionCount);
  }
  return orders;
}
