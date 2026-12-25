# Unabridged

A free-roaming text adventure. A hedge knight dies at the Fox and Firkin. By breakfast his belongings have walked away. The brass key is yours.

**Play** by opening [Unabridged.html](Unabridged.html) in a modern browser. To rebuild, run `node build.mjs`. Or run `node server.mjs` and visit [the local game](http://127.0.0.1:8080). Development needs Node 24 and no packages. Progress saves in this browser. Export from **Saves** before moving the file or changing browsers.

**Play in a terminal** with `node play.mjs`. See the [CLI guide](CLI.md) for short commands, saved games and batches. Terminal saves live in `.unabridged/`, separate from browser progress.

**Play on your phone** over trusted home Wi-Fi. Build once with `node build.mjs`, then run `node lan.mjs your-hostname.local 8787` on the PC, substituting its local hostname or private IPv4 address. Open the printed HTTP URL on your phone. Keep the PC awake. Press Ctrl+C in the serving terminal to stop. Rebuild and restart to pick up changes.

The LAN server shares only the built game, without a password. The phone saves in its own browser. Stick to one URL because the hostname and numeric address have separate saves. Use **Saves → Export game** and **Import game** to move progress.

## Where to start

| Task | First stop |
| --- | --- |
| Learn to play or document an adventure | [Player wiki](WIKI.md) · [Writing guide](wiki/WRITING.md) |
| Understand the project | [Creative and engineering values](AGENTS.md) |
| Start a new adventure with minimal context | [One-page author quick start](QUICK.md) · `node find.mjs --route jade` |
| Find a location, item, deed or related system | [Search guide](INDEX.md) · `node find.mjs place:fen`, `node find.mjs deep` |
| Write a branching adventure | [Short form](STORY.md) and [the opening mystery](game/key.mjs) |
| Design a new system | [Author contract and starting map](AUTHOR.md), [far roads](game/atlas.mjs) |
| Run one adventure | `node check.mjs key --only` · [replays, debugging and coverage](TESTS.md) |
| Change shared rules or saves | [Engine](engine.mjs) · [compatibility tests](tests/replay.test.mjs) |
| Change the reading interface | [Browser app](app.mjs), [layout](index.html), [styles](style.css) |
| Change packaging | [Module discovery](world.mjs), [local server](server.mjs), [offline build](build.mjs) |

Each top-level `game/*.mjs` is an adventure. Its private helpers live one level deeper. The browser and test runner use the same actions. Run `node check.mjs` before shipping the whole world. Successful runs are silent.
