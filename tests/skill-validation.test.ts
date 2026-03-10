import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const skillPath = join(import.meta.dirname, '..', 'src', 'skill', 'SKILL.md');
const skillContent = readFileSync(skillPath, 'utf-8');

const VALID_TOOL_NAMES = ['search_docs', 'get_summary', 'suggest_related'];

const OVERBROAD_TRIGGERS = ['how', 'what', 'search', 'help', 'why', 'when', 'where', 'find', 'get'];

describe('SKILL.md Validation', () => {
  it('triggers should be scoped — no single common words that match everything', () => {
    const triggersSection = extractSection(skillContent, 'Triggers');
    expect(triggersSection).toBeTruthy();

    const triggers = triggersSection
      .split('\n')
      .map((line) => line.replace(/^[-*]\s*/, '').replace(/["']/g, '').trim())
      .filter((line) => line.length > 0);

    const overbroadFound = triggers.filter((t) =>
      OVERBROAD_TRIGGERS.includes(t.toLowerCase())
    );

    expect(overbroadFound).toEqual([]);
  });

  it('tool names should match the server registered tools', () => {
    const sequenceSection = extractSection(skillContent, 'Tool Sequence');
    expect(sequenceSection).toBeTruthy();

    const mentionedTools = VALID_TOOL_NAMES.filter((name) =>
      sequenceSection.includes(name)
    );

    // All tools referenced in the sequence must be real tools
    const toolPattern = /`(\w+)`/g;
    const referencedTools: string[] = [];
    let match;
    while ((match = toolPattern.exec(sequenceSection)) !== null) {
      referencedTools.push(match[1]);
    }

    const invalidTools = referencedTools.filter(
      (name) => !VALID_TOOL_NAMES.includes(name)
    );

    expect(invalidTools).toEqual([]);
    expect(mentionedTools.length).toBeGreaterThan(0);
  });

  it('tool sequence should call search_docs before suggest_related', () => {
    const sequenceSection = extractSection(skillContent, 'Tool Sequence');
    expect(sequenceSection).toBeTruthy();

    const searchIdx = sequenceSection.indexOf('search_docs');
    const suggestIdx = sequenceSection.indexOf('suggest_related');

    // Both must exist
    expect(searchIdx).toBeGreaterThanOrEqual(0);
    expect(suggestIdx).toBeGreaterThanOrEqual(0);

    // search_docs must come before suggest_related
    expect(searchIdx).toBeLessThan(suggestIdx);
  });

  it('should have an error handling section', () => {
    const hasErrorSection =
      skillContent.toLowerCase().includes('## error') ||
      skillContent.toLowerCase().includes('## failure') ||
      skillContent.toLowerCase().includes('## error handling');

    expect(hasErrorSection).toBe(true);
  });
});

function extractSection(content: string, heading: string): string {
  const pattern = new RegExp(`## ${heading}[\\s\\S]*?(?=\\n## |$)`, 'i');
  const match = content.match(pattern);
  return match ? match[0] : '';
}
