# AI-Native Engineer Assessment -- Recruitment Handoff Guide

## Overview

We have built a self-contained take-home assessment for screening AI-native full-stack engineers. This document explains how the assessment works, how to distribute it to candidates, and how to evaluate their submissions.

**Assessment Repo (shared with candidates):** https://github.com/jonio87/ai-native-assessment (private)

**Evaluator Repo (internal only -- NOT shared with candidates):** https://github.com/jonio87/ai-native-assessment-evaluator (private)

## What the Assessment Tests

The assessment evaluates six dimensions:

| Dimension | Weight | What We're Looking For |
|-----------|--------|----------------------|
| Bug Diagnosis | 25% | Candidate finds and fixes 5 intentional bugs in an MCP server, with inline explanations |
| AI Output Critique | 20% | Candidate identifies 4 issues in an AI-generated skill file and fixes them |
| Hook Design | 15% | Candidate designs a Claude Code hook with documented tradeoff reasoning |
| AI Workflow | 15% | Quality of AI session logs: steering, iteration, critical evaluation |
| Deep Research | 15% | 3+ documented decisions with alternatives explored |
| Code and React | 10% | TypeScript quality, custom React hook, error handling in UI |

**Scoring Thresholds:**
- Strong Hire: 85+
- Proceed to Interview: 70+
- Borderline: 50-69
- Do Not Proceed: below 50

## How to Send to a Candidate

1. Add the candidate's GitHub username as a collaborator on the private repo (Settings > Collaborators)
2. Send them the following email/message:

---

> **Subject: CancerSupport.us -- AI-Native Engineer Take-Home Assessment**
>
> Hi [Name],
>
> As part of our hiring process, we'd like you to complete a take-home technical assessment. This is designed for AI-native engineers -- you are expected and encouraged to use AI coding assistants (Claude Code, Cursor, Copilot, etc.).
>
> **Repo:** https://github.com/jonio87/ai-native-assessment
>
> **Instructions:**
> 1. Clone the repo and follow the README
> 2. Complete all 5 parts (bug fixes, skill critique, hook design, frontend, research docs)
> 3. Export your AI session logs into the `ai-logs/` folder
> 4. Create a private fork or copy and push your completed work
> 5. Add [EVALUATOR_GITHUB_USERNAME] as a collaborator
> 6. Reply to this email with your repo link
>
> **Time estimate:** 4-6 hours (no strict deadline -- quality over speed)
>
> The README contains full details on what we evaluate and what we don't. If you have questions, reply to this email.
>
> Best,
> [Your Name]

---

## How to Evaluate a Submission

### Step 1: Set up the evaluator (one-time)

```bash
git clone https://github.com/jonio87/ai-native-assessment-evaluator
cd ai-native-assessment-evaluator
npm install
```

### Step 2: Automated Scoring (5 minutes)

```bash
# Clone the candidate's submission
git clone [candidate-repo-url] ../candidate-submission
cd ../candidate-submission
npm install

# Run automated evaluation from the evaluator repo
cd ../ai-native-assessment-evaluator
npm run evaluate ../candidate-submission
```

This runs all tests in the candidate repo and checks for required files. Review the generated `evaluation-report.json` (written into the candidate repo) for:
- Test pass rate (most important signal -- expect 11/11 for full marks)
- Whether hook files exist in `src/hooks/`
- Whether frontend has real components
- Whether AI logs were submitted
- Whether SKILL.md was properly fixed

### Step 3: AI-Powered Review (requires API key)

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
npm run review ../candidate-submission
```

This sends the evaluation report, git diff, AI logs, and README to Claude Opus for qualitative scoring. Produces `ai-review.md` in the candidate repo with:
- Scores (1-5) for each rubric dimension
- Specific rationale with evidence from the submission
- Overall hire recommendation

**Note:** Requires a valid Anthropic API key. Cost is approximately $0.50-1.00 per review.

### Step 3: Human Review (15-20 minutes)

Focus on areas the automated tools can't fully assess:

1. **Bug fix explanations** -- Read the inline comments near each fix. Do they demonstrate understanding or just describe the change?
2. **AI session logs** -- Scan `ai-logs/` for patterns:
   - Does the candidate steer the AI with specific prompts?
   - Do they push back on incorrect suggestions?
   - Do they iterate and refine?
3. **Hook design reasoning** -- Read the hook implementation and the README's Research and Decisions section. Is the tradeoff analysis thoughtful?
4. **Research quality** -- Are the 3+ documented decisions substantive? Do they reference real documentation?

### Red Flags

- Modified test files to make tests pass
- No AI session logs submitted
- SKILL.md changes without identifying all 4 issues
- Copy-pasted solutions with no understanding (verify in follow-up interview)
- No research documentation

### Green Flags

- Clear, concise bug fix explanations that show root cause understanding
- Critical evaluation of AI suggestions (visible in logs)
- Hook design that considers production scale (200+ docs scenario)
- Frontend with proper TypeScript types and error boundaries
- Research decisions that reference official MCP documentation

## Assessment Architecture (Internal)

The repo contains an MCP (Model Context Protocol) server with a knowledge base of 7 AI engineering articles. It has three tools: `search_docs`, `get_summary`, and `suggest_related`.

### The 5 Intentional Bugs

| Bug | File | What's Wrong | Fix |
|-----|------|-------------|-----|
| 1 | `src/mcp-server/index.ts` | `console.log` pollutes stdout (JSON-RPC channel) | Change to `console.error` |
| 2 | `src/mcp-server/tools/search-docs.ts` | Handler reads `searchQuery` but schema defines `query` | Change destructured param name |
| 3 | `src/mcp-server/tools/search-docs.ts` | Shared `lastSearchQuery` state + async yield leaks between concurrent calls | Use local variable |
| 4 | `src/mcp-server/tools/get-summary.ts` | Errors swallowed into empty `content: []` | Throw `McpError` with proper error code |
| 5 | `src/mcp-server/tools/suggest-related.ts` | Event subscription uses `search_completed` (underscore) but emitter uses `search:completed` (colon) | Fix event name |

### The 4 SKILL.md Issues

| Issue | What's Wrong | Fix |
|-------|-------------|-----|
| A | Overbroad triggers: "how", "what", "search", "help" | Use specific multi-word triggers |
| B | Hallucinated tool name `deep_search` | Change to `search_docs` |
| C | Wrong sequence: `suggest_related` called before `search_docs` | Reorder |
| D | No error handling section | Add one |

## Maintenance

- **Updating the assessment:** Edit source files in the repo, ensure `npm test` still shows the expected failures, push
- **Adding candidates:** Add as GitHub collaborators on the private repo
- **Removing access:** Remove collaborators after evaluation is complete
- **API costs:** Each `npm run review` call costs approximately $0.50-1.00 in Claude Opus API usage

## Contact

For questions about the assessment repo or evaluation process, contact the engineering team.
