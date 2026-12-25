# Your first morning in Brackenford

Open **Unabridged.html** in a modern browser. At 08:00 on Day 1 you're at the Fox and Firkin with 20 health, 12 coin, two loaves, a knife and a brass key. The dead knight's sword is on its way upstairs. You can follow it immediately, or spend the morning getting your bearings. The sword will wait.

## Try a few choices

1. Examine the key and ask the innkeeper about the knight. Neither costs time. Open **Log** if you want to compare the two clues.
2. Under **Travel**, choose **Brackenford Green**. It's now 09:00. Look for **Day work** and choose **Work the bread oven**. At 11:00 you'll have 15 coin, four loaves and 2 Heart XP.
3. Open **Pack**. Expand Bread to see what it does. **Eat bread** appears among your choices once you're hurt. Look at Heart in the skills list. You're already rank 1, halfway to the 4 XP needed for rank 2.
4. Stay on the green to investigate the footprints or challenge the knight in the saucepan. You can do both. If you'd like to follow the sword instead, choose **The Fox and Firkin** under Travel.

The choices belong to different stories. You can take work, go shopping or start something else between chapters. **Time keeps passing for other ventures** when you spend hours away. Reading the screen takes as long as you like.

## Pick a first adventure

| If you want to… | Start here | What to look for |
| --- | --- | --- |
| Solve the mystery at the inn | [The brass key](key.md) | Follow the sword upstairs. Listen to what you find there before going farther. |
| Work out a puzzle with a clock | [Brackenford](core.md) | Challenge the saucepan knight on the green, then go straight to Hartwood. |
| Explore and earn travel shortcuts | [The King's Survey](atlas.md) | Walk to Orr Ferry and take the oath before setting off for distant towns. |
| Make your own tools | [Day work and supplies](core.md) | Gather timber in Hartwood, then sort the spoil heaps at Copper Delve. |

For something farther afield, open **Guide**. Try searching for “wolf”, “wedding” or “railway”. The walk button takes you to a starting place. Read the local choices there to begin.

## When you come back

- **Journal** lists leads. Expand **Other leads** and pin the one you're following. **Deeds** records milestones and the day you reached them.
- Press **/** to search local choices and travel. In a busy place, **Pin first** keeps a group near the top for future visits. **Again** repeats a choice that's still available.
- Open **Character** or your name for [training](path.md), [identity and outfits](profile.md). You can keep notes under Identity.
- **Map** finds public roads to places, including ones you haven't visited. For a room you entered through a story choice, look for a local exit first. See [Travel](Travel.md).
- **Undo** reverses a recent choice. For a fork you want to revisit another day, use **Saves** to make a copy before choosing. See [Rules and saves](Rules.md).
- **Aa** changes the page colour, text size and typeface.

## Playing by command line

Run `node play.mjs` in the project folder with Node 24. Repeating the command resumes the same game. Add a displayed number or ID to take a turn. For example, `node play.mjs go:green bake` walks to the green and works the oven. Try `node play.mjs help` for commands or `node play.mjs --slot sam --repl` to start a separate game at a prompt. Terminal saves and browser saves are separate.
