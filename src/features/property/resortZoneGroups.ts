interface ZoneLocation {
  zoneId?: string | null;
  zoneName?: string | null;
}

export function groupByResortZone<T extends ZoneLocation>(entries: readonly T[]) {
  const groups = new Map<string, { zoneId: string; zoneName: string; entries: T[] }>();

  for (const entry of entries) {
    const zoneId = entry.zoneId ?? '';
    const existing = groups.get(zoneId);
    if (existing) {
      existing.entries.push(entry);
    } else {
      groups.set(zoneId, {
        zoneId,
        zoneName: entry.zoneName ?? 'Chưa xác định phân khu',
        entries: [entry],
      });
    }
  }

  return [...groups.values()].sort((a, b) => a.zoneName.localeCompare(b.zoneName, 'vi'));
}
