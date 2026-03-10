import { readFileSync, readdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface DocMetadata {
  id: string;
  title: string;
  tags: string[];
  summary: string;
}

export interface Document extends DocMetadata {
  content: string;
}

function parseFrontmatter(raw: string): { meta: Record<string, unknown>; content: string } {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { meta: {}, content: raw };

  const yamlBlock = match[1];
  const content = match[2].trim();
  const meta: Record<string, unknown> = {};

  for (const line of yamlBlock.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    let value: unknown = line.slice(colonIdx + 1).trim();

    if (typeof value === 'string' && value.startsWith('[') && value.endsWith(']')) {
      value = value.slice(1, -1).split(',').map((s) => s.trim());
    }
    meta[key] = value;
  }

  return { meta, content };
}

export class KnowledgeBase {
  private documents = new Map<string, Document>();

  constructor(dir?: string) {
    const kbDir = dir ?? join(fileURLToPath(import.meta.url), '..');
    const files = readdirSync(kbDir).filter((f) => f.endsWith('.md'));

    for (const file of files) {
      const raw = readFileSync(join(kbDir, file), 'utf-8');
      const { meta, content } = parseFrontmatter(raw);
      const id = basename(file, '.md');
      this.documents.set(id, {
        id,
        title: (meta.title as string) ?? id,
        tags: (meta.tags as string[]) ?? [],
        summary: (meta.summary as string) ?? '',
        content,
      });
    }
  }

  search(query: string, maxResults = 5): Document[] {
    if (!query) return [];
    const q = query.toLowerCase();
    const results: Document[] = [];

    for (const doc of this.documents.values()) {
      if (
        doc.title.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q) ||
        doc.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        results.push(doc);
      }
      if (results.length >= maxResults) break;
    }

    return results;
  }

  getDocument(id: string): Document | undefined {
    return this.documents.get(id);
  }

  listDocuments(): DocMetadata[] {
    return Array.from(this.documents.values()).map(({ id, title, tags, summary }) => ({
      id,
      title,
      tags,
      summary,
    }));
  }
}
