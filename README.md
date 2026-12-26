# Unabridged

A free-roaming text adventure. A hedge knight dies at the Fox and Firkin. By breakfast his belongings have walked away. The brass key is yours.

**[Play in your browser](https://assortedfantasy.github.io/unabridged/)** · [Download for offline play](https://github.com/AssortedFantasy/unabridged/releases/latest/download/Unabridged.html) · [Player wiki](WIKI.md)

To play offline, open the downloaded `Unabridged.html` in a modern browser. It includes the wiki.

Progress saves in your browser. Use **Saves → Export game** before moving the file, updating the game or switching browsers. Choose **Import game** to pick up where you left off.

## Run from source

Use Node.js 24 or later. No packages are required. Run these commands from the project directory.

| To play | Command |
| --- | --- |
| In a browser | Run `node server.mjs` and open [the local game](http://127.0.0.1:8080). |
| In a terminal | Run `node play.mjs`. The [CLI](CLI.md) saves separately in `.unabridged/`. |
| Offline | Run `node build.mjs` and open the resulting `Unabridged.html`. |

<details>
<summary>Play on a phone over home Wi-Fi</summary>

Connect both devices to the same trusted network. The server shares only the built game, without a password.

1. Run `node build.mjs` on your computer.
2. Run `node lan.mjs 192.168.1.42`, replacing the example address with your computer’s private IPv4 address.
3. Open the printed URL on your phone. Use the same URL each time so the browser can find your save.

Keep the computer awake while playing. Press Ctrl+C to stop the server. Rebuild and restart after changing the game.

</details>

## Where to start

| Task | First stop |
| --- | --- |
| Learn to play or document an adventure | [Player wiki](WIKI.md) · [Writing guide](wiki/WRITING.md) |
| Playtest the 65 new adventures | [Blind playtest handoff](PLAYTEST.md) · [CLI](CLI.md) |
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
