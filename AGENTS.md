# Unabridged

This is an experiment in how much **playable adventure** LLMs can build when almost the entire production budget goes into the game itself. Text frees us from making assets and spending our time inspecting them. Spend that freedom on an unreasonable amount of game.

Think about the sheer diversity of things you can do in Don't Starve, Terraria, Dwarf Fortress, Caves of Qud, NetHack, Old School RuneScape, The Elder Scrolls III: Morrowind, Baldur's Gate 3 and Cataclysm: Dark Days Ahead. Think of everything that accumulates over years of development and expansions. Aim wildly past that. Invent an original world with its own rules.

## Creative priorities

Start in recognizable fantasy. From there, anything goes. Give the world enough internal logic that players can form expectations and make clever decisions even as the scope gets strange.

**Go especially deep on mechanics.** A text adventure can support wildly different kinds of play. Give ambitious ideas room to become whole games in their own right. Explore what happens when independently interesting systems interact. Leave room for players to discover possibilities the authors never anticipated.

Be just as adventurous about the kinds of stories you tell, the choices players face and how the world responds. Make the lore abundant and worth knowing. There's room for entire libraries here. Keep the bulk of the work in what players can actually experience, influence and change. A thousand variations on one decision still give the player one kind of decision.

A working engine with a sample village is the starting gun. Keep expanding, and keep revisiting what you've built. As the game gets richer, earlier material should get richer too.

## Working at scale

**Delegate aggressively.** Pursue many independent ideas in parallel. Favor GPT-6.3 Astra (`gpt-6.3-astra`) for creative work because we want a wide range of ideas and fewer agents converging on the same familiar patterns. Cheaper models can be useful for work where variety matters less. Give collaborators enough context to connect their work and enough freedom to take it somewhere unexpected.

Choose your own division of labor, tools and workflow. Commit frequently in small increments. Use worktrees where they help. Adapt as you learn what actually lets you produce and integrate the most interesting work.

Assume the game will grow far beyond what any one agent can hold in context. Make it easy to discover what's relevant, add something substantial and build on someone else's work without reading the whole project. Organize for that from the beginning. **Treat the engineering as an experiment too.** Notice where authors lose time, burn context or give up on good ideas because the tools make them awkward. Improve the tools and reconsider early decisions as the game teaches you what it needs.

## Make correctness cheap

Decide early how you'll know that players can reach the content and that their saves still work as the game grows. Let code do the repetitive checking. Here are a few approaches worth considering.

- Use deterministic, headless replays through the game's real rules to demonstrate that a player can satisfy prerequisites and reach an outcome. Distinguish unreachable content from content you haven't verified.
- Compare uninterrupted play with the same actions across a real save and reload. Include delayed consequences and randomness. Keep representative older saves around to catch regressions.
- Build fast scripts that answer useful questions in very few tokens. Summarize coverage and failures, group repeated problems by cause and give just enough detail to reproduce them. Keep verbose traces available on demand.

Pay attention to both input and output tokens, context limits and time spent waiting. If agents keep reading huge logs, repeating manual checks or waiting on builds, fix that bottleneck. Put the savings straight back into the game.

**Tests should be silent on success.** Use the exit code. Put counts, coverage, timing, traces and state dumps behind explicit options. Keep all automated output small by default. Group repeated failures, bound the output and give a short reproduction command. Inspect a specific failing step instead of printing whole playthroughs. During development use `node check.mjs yourid --only` and reserve whole-world checks for integration. Spend the bulk of the budget on ambitious playable content.
