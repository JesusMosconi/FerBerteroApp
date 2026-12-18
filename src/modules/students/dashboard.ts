export function clientInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return words.length === 1 ? words[0].slice(0, 2).toLocaleUpperCase("es") : `${words[0][0]}${words.at(-1)![0]}`.toLocaleUpperCase("es");
}

export function pageClients<T extends { name: string }>(clients: T[], query: string, requestedPage: number, pageSize = 8) {
  const normalized = query.trim().toLocaleLowerCase("es");
  const filtered = clients.filter(client => client.name.toLocaleLowerCase("es").includes(normalized));
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Number.isFinite(requestedPage) ? Math.max(1, Math.min(Math.trunc(requestedPage), pages)) : 1;
  return { items: filtered.slice((page - 1) * pageSize, page * pageSize), page, pages, total: filtered.length };
}
