export function App() {
  // TODO: Build a Knowledge Base Explorer UI
  //
  // Requirements:
  // 1. Search interface — text input that calls the MCP search_docs tool
  //    and displays results (title, tags, summary snippet)
  //
  // 2. Summary drill-down — clicking a search result fetches the full
  //    document via get_summary and displays it in a detail panel
  //
  // 3. Related suggestions — after a search, show suggest_related results
  //    in a sidebar or below the main results
  //
  // 4. MCP trace panel — display the sequence of MCP tool calls made,
  //    including tool name, input params, and response status.
  //    Consider building a useMcpTrace() hook for this.
  //
  // 5. Error states — handle and display errors from MCP tool calls
  //    (connection failures, invalid params, empty results)
  //
  // Notes:
  // - You'll need to decide how the frontend communicates with the MCP server
  //   (direct stdio is not possible from the browser — consider a thin HTTP proxy
  //   or SSE bridge, or mock the MCP client for the UI prototype)
  // - Focus on clean component architecture and TypeScript types
  // - The UI doesn't need to be beautiful, but it should be functional and clear

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
      <h1>Knowledge Base Explorer</h1>
      <p>This is a placeholder. Build the search UI described in the TODO above.</p>
    </div>
  );
}
