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

## A few roads out of town

Pick a story by what you feel like doing. Enter a bold name in **Guide** for the nearest way in. Choose **From your travels** to follow threads from recent adventures, or select a story by name to see its connections. Expand a connection to read the relevant passage from the wiki. These trips can share a character and a save.

- **The Last Road** starts with a walking inn and a street that goes missing under your feet. Carry people out of [six shrinking roads](last.md). Look for them at home afterwards. A journey you made elsewhere may give you a new way to cross.
- **A spare cousin** begins with a hammock on a boat. Seat [sixteen quarrelling relatives](cousins.md) for supper. For a quieter life try [putting two beds against the same wall](hearth.md).
- **The Last Stoop** lets you turn [a wrecked palace](descent.md) on its side to get people out. If you like planning rescues, [the summer watch](summer.md) gives you a whole continent of them.
- **Nine Shutters** is a game of [handball against a tenement](ball.md). There are people behind the shutters. For a game with time to consider every move, try [Bolster in Crow Court](draughts.md).
- **The three wishes of Qes** has a [vacancy inside a lamp](djinn.md). For other ways to leave your body, try [working for a four-footed witch](familiars.md) or [becoming a small planet](planet.md).
- **Black-Eyed Suse** puts you in charge of [wind-up bees](clockworks.md). At the [Sixpenny Rise](canal.md) you can teach a ring of canal locks what you do for a living.
- **A Crown in the Yearwood** makes you [divide up years among four fiefs](crown.md). If you'd like to see how a different family decides who inherits, visit [a house on runners](legacy.md).
- **If he calls again** asks what [one word in a confession](confession.md) can cost. Or help keep a whole village on its feet for the dance in [We Are the Mare](bonfire.md).

## When you come back

- Open **Journal** for your leads. If you have more than four, expand **Other leads** or type a name or clue in **Find a lead or deed**. This also searches personal notes. **Pin** keeps one lead first. **Deeds** records milestones and the day you reached them.
- On a pinned lead or search result, look for **Choices here** to see local actions or **Revisit** to check a road back. Choose **Close** beside the choice search to see everything here again.
- On a phone, tap **Choices** to skip straight to your options. In a busy place, use **Find a choice** or press **/** to search actions and destinations. **Pin first** keeps a group near the top on future visits. **Again** repeats a choice that's still available.
- Open **Character** or your name for [training](path.md), [identity and outfits](profile.md). You can keep notes under Identity.
- **Map** finds public roads to places, including ones you haven't visited. For a room you entered through a story choice, look for a local exit first. See [Travel](Travel.md).
- **Undo** reverses a recent choice. For a fork you want to revisit another day, use **Saves** to make a copy before choosing. See [Rules and saves](Rules.md).
- **Aa** changes the page colour, text size and typeface.

## Playing by command line

Run `node play.mjs` in the project folder with Node 24. Repeating the command resumes the same game. Add a displayed number or ID to take a turn. For example, `node play.mjs go:green bake` walks to the green and works the oven. Try `node play.mjs help` for commands or `node play.mjs --slot sam --repl` to start a separate game at a prompt. Terminal saves and browser saves are separate.
