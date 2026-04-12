# Knowledge Base Research Skill

## Description
Helps users research topics using the knowledge base MCP server. Searches for relevant documents, retrieves summaries, and suggests related reading.

## Triggers
- "how to"
- "what is"
- "search docs"
- "help me find"
- "find information"
- "look up"
- "research"

## Tool Sequence

1. Call `search_docs` with the user's query to find relevant documents
2. Call `get_summary` for the top result to provide detailed information
3. Call `suggest_related` to get additional reading suggestions

## Context Passing
- Pass the user's natural language query directly to the search tool
- Use document IDs from search results to fetch summaries
- Present related suggestions alongside the main results

## Error Handling
- If `search_docs` returns no results, inform the user and suggest refining their query
- If `get_summary` fails with an invalid document ID, skip the summary and continue with available results
- If `suggest_related` has no search context, prompt the user to search first
- On connection failure, notify the user that the knowledge base is unavailable
- If a tool call times out, abort and inform the user to retry later
- If a tool returns empty content (`content: []`), treat as no data and inform the user
- If a tool returns `isError: true`, display the error message from content and suggest an alternative action

## Output Format
Present results in a structured format:
1. Main search results with titles and snippets
2. Detailed summary of the most relevant document
3. Related document suggestions for further reading
