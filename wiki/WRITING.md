# Writing for players

Write `wiki/<moduleid>.md` next to the adventure it explains. One page is usually enough. The filename matches the top-level game module. The first line is `# The adventure’s title`. Use this order as a starting point.

- **Opening paragraph** — tell players where to go, how to get in and why they might want to. Use names visible in the interface.
- **Play** — explain the distinctive mechanics and give practical advice. Include numbers or a small table if they save players guesswork. Explain how to get unstuck or leave, especially where failure or time matters.
- **Connections** — link related activities using paths like `[Candle Fen](fen.md)`. The adventure guide shows links in both directions, favors this section and stops at `## Spoilers`. Give each link a self-contained line explaining what players can do across the two stories.
- **Solutions** — start an optional final section with exactly `## Spoilers`. Put secret requirements, walkthroughs, irreversible branches and endings below it. Use `###` to divide these as needed.

Use plain Markdown headings, short paragraphs, simple lists, tables and relative page links. Keep the page as short as the mechanics allow. Check facts against the actual game. Avoid engine IDs, test traces, sales copy and repeating shared instructions. Revise the page when the game changes. Leave the generated index to integration.

At integration, run `node wiki.mjs` to refresh [the index](../WIKI.md) and `node wiki.mjs --check` to flag missing pages, broken local links and stale titles. The server reads articles directly. Rebuild the offline game to include new articles.
