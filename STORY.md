# Short form for writing adventures
Single file game/yourid.mjs. A line per choice. Use straight JS per AUTHOR.md for unusual mechanics, or mix via optional fourth argument. Example:

```js
import {story} from '../story.mjs'
export default story('rain','The Fool of Rain',String.raw`
+rnHat|Rain hat|Still wet.
>rnMill woods|Rain Mill|The sails go round only when you blink.
@rnMill|The miller
: !hat|An old man is throwing hats down the well.
ask 0h|Question the miller|“My sister’s down there. Her head gets cold.”
hat ask -rope +rnHat ~heart:2 =help|Fish out his sister|She lets you keep the hat.|Spend a rope.|Helped a miller
pay ask !hat -coin:2 =help|Pay the well|The water rises and delivers a dripping woman.
@woods
sing* help night +coin:2 3h|Sing for the woodcutters|The miller’s sister knows the tune.
? help|The pair sing in Hartwood by night.
? ask|Help the miller.
%pay @green @woods @rnMill ask pay
%hat @green @market buy:rope @green @woods @rnMill ask hat|rope ending|help +rnHat #rain:hat
`)
```

Before first | put a unique verb id (once by default, * repeat), then space-separated conditions and effects in any order. After it |label|outcome prose|optional hint|optional milestone title (id module:verb). Actions automatically increment their own local flag. Default 1h. Costs displayed and enforced. Other conditions hide.
- Conditions: flag, flag:3 (at least 3), !flag, a/b (or), day (06–17), night, #module:mark, &+item:2 (has), &~blade:3 (rank). In scene, journal and test conditions omit &. Use !+item for lacks in all. No spaces around /.
- Effects: =flag increment, =flag:3 add 3, ^flag clear, +item:2 gain two, -item pay one, ~craft:2 xp, +hurt:3 +heal:5, >place move, 0h free. No commas. Don't use day/night as flags. Avoid whitespace or punctuation in IDs.
- + defines item. > defines place with optional normal 1h two-way links. @ selects current place for following actions and : scene lines. ? journal lines global, first matching only. // full line comment. % tests from inn via local verbs, @place for go:place, rest, wait and full external action IDs. Default checks local flag named after %, override with |name|conditions. Run node check.mjs yourid.
- Start familiar, then go wild. Read "The country" in AUTHOR.md. Prefix new place/item IDs, never change other files. Include tests for branches. Keep actions distinct, respect player choices, reveal costs and risks. No raw HTML. One module per file. Name and number every person, rule and moment only where it brings them to life.
