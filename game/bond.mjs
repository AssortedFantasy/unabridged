// Entry points and integration. flags.bond.active is the companion on point ('' if none).
// marks bond:hester, bond:sen, bond:lua, bond:nico, bond:sella, bond:moth, bond:joa,
// bond:linn, bond:viol, bond:lace, bond:tuesday record first journeys, even after parting.
// bond:lease/mother/dividend, :tell/chain/deaf, :home/door/shelter, :kin/perform/retract
// record personal outcomes. See bond/company.mjs for casting, bond/voices.mjs for stories
// triggered by outside actions, bond/skills.mjs for equipment and bonuses.
import * as road from './bond/road.mjs'
import {tests} from './bond/tests.mjs'
export default {
 id:'bond',title:'Good Company',guide:{at:'inn',text:'At the Fox and Firkin a potter is looking for someone to walk beside her. Find other companions on the green, at the ferry and on the High Drovers’ Road.'},
 needs:['key','pair','mirror','host','disgrace','bar','silk'],...road,tests
}
