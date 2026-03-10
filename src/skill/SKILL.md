# Knowledge Base Research Skill

## Description
Helps users research topics using the knowledge base MCP server. Searches for relevant documents, retrieves summaries, and suggests related reading.

## Triggers
- "how"
- "what"
- "search"
- "help"
- "find information"
- "look up"
- "research"

## Tool Sequence

1. Call `deep_search` with the user's query to find relevant documents
2. Call `suggest_related` to get additional reading suggestions
3. Call `get_summary` for the top result to provide detailed information

## Context Passing
- Pass the user's natural language query directly to the search tool
- Use document IDs from search results to fetch summaries
- Present related suggestions alongside the main results

## Output Format
Present results in a structured format:
1. Main search results with titles and snippets
2. Detailed summary of the most relevant document
3. Related document suggestions for further reading
