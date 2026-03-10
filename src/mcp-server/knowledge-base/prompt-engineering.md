---
title: Prompt Engineering for Tool Use
tags: [prompts, ai, tools]
summary: Techniques for writing effective tool descriptions and prompts.
---

# Prompt Engineering for Tool Use

When building MCP tools, the descriptions you write are prompts. The AI model uses tool names, descriptions, and parameter descriptions to decide when and how to call your tools.

## Tool Descriptions

Write tool descriptions as if explaining to a capable but literal colleague. Be specific about what the tool does, what it returns, and when to use it versus other tools.

Bad: "Searches documents"
Good: "Search the knowledge base by keyword. Returns matching document titles, IDs, and relevance snippets. Use this before get_summary to find relevant document IDs."

## Parameter Descriptions

Each parameter's `.describe()` text is a micro-prompt. Include the expected format, valid ranges, and what happens with edge cases.

## Skill Files

Claude Code skills (SKILL.md files) define reusable workflows. A well-structured skill includes:

- **Triggers**: Specific phrases that activate the skill. Triggers should be distinctive enough to avoid false activation but natural enough that users discover them organically.
- **Tool sequence**: The ordered list of tool calls the skill orchestrates.
- **Error handling**: What to do when individual tool calls fail.
- **Context passing**: How output from one tool feeds into the next.

## Common Mistakes

- Overbroad triggers that match common words like "how" or "help"
- Referencing tools that don't exist (hallucinated tool names)
- Wrong tool ordering (using results before the producing tool runs)
- Missing error handling for tool failures
