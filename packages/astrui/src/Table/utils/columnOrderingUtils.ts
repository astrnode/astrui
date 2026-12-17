export function reorderColumns(
  order: string[],
  fromId: string,
  toId: string,
): string[] {
  const newOrder = [...order];
  const fromIndex = newOrder.indexOf(fromId);
  const toIndex = newOrder.indexOf(toId);

  if (fromIndex === -1 || toIndex === -1) return order;

  newOrder.splice(fromIndex, 1);
  newOrder.splice(toIndex, 0, fromId);

  return newOrder;
}
