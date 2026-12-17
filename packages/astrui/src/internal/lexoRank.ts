import { LexoRank } from "lexorank";

export const lexoRank = {
  init: () => LexoRank.middle().toString(),
  sort: <T extends object, K extends keyof T>(
    items: T[],
    { orderField }: { orderField: K },
  ) =>
    items.sort((a, b) => {
      const aValue = String(a[orderField] ?? "");
      const bValue = String(b[orderField] ?? "");
      const byRank =
        aValue && bValue
          ? LexoRank.parse(aValue).compareTo(LexoRank.parse(bValue))
          : Number(!aValue) - Number(!bValue);
      if (byRank) return byRank;

      const aId = String((a as { id?: string }).id ?? "");
      const bId = String((b as { id?: string }).id ?? "");
      return aId < bId ? -1 : aId > bId ? 1 : 0;
    }),
  previous: (rank: string) =>
    LexoRank.parse(rank).between(LexoRank.min()).toString(),
  between: (previous: string, next: string) =>
    LexoRank.parse(previous).between(LexoRank.parse(next)).toString(),
  next: (rank: string) =>
    LexoRank.parse(rank).between(LexoRank.max()).toString(),
};
