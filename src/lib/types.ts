export type Project = {
  name: string;
  pages: Record<string, string>; // key = page name, value = HTML
  createdAt: number;
  updatedAt: number;
};
