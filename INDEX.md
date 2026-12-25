# Find an adventure

Run `node find.mjs` for seven starting points near the inn. Each row gives the module ID, title, starting place after `@`, and a hook when available. The list comes from the current game files.

| To find | Run |
|---|---|
| A quick route and local description without loading the world | `node find.mjs --route jade` |
| Tangible materials by tag | `node find.mjs --tag fiber` |
| Adventures about a railway | `node find.mjs -g railway` |
| Adventures near Copper Delve | `node find.mjs -g "Copper Delve"` |
| All adventures | `node find.mjs --all` |
| One module’s connections | `node find.mjs deep` |
| Who reacts to a milestone | `node find.mjs mark:deep:river` |
| Every use of an item in one adventure | `node find.mjs deepHorn --in deep --all` |

Use `node find.mjs --help` for more filters. Source search includes helpers anywhere under a module’s own directory. The default is one representative match per module. Use `--in id` for more, or `--all` to lift limits. Source matches are hints. Verify routes with `node check.mjs deep --only`.

To set your own guide row, add `guide: {at:'mine', text:'Ride the cage down and chart the flooded tunnels.'}` to your module. Use a public place ID or an array of IDs. Without one, the guide tries links to outside places, then replay steps, then the first local place. See [AUTHOR.md](AUTHOR.md) for the module contract.
