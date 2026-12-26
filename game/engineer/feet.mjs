import {surveys} from './rungs.mjs'
import {streetPlans} from './streets.mjs'

const walk=line=>line.split(' ').map(k=>'engineer:walk'+k)
const start=['go:green','go:market','go:quay','go:free','go:spire','go:brass','go:oxYard','go:engineerBuckle']
const tests=surveys.map((r,i)=>['engineer:survey'+i,walk(r.plan),'engineer:landWalk'])
const move=(i,id)=>['engineer:district'+i,walk(streetPlans[i]),'engineer:landHouse'+id]
const centre=id=>['engineer:porch1','engineer:home'+id]
const street=[start,...tests.slice(0,3),'engineer:street',{id:'engineer:houses',answer:'Fife Crescent'}]
const phones=commands=>[street,'engineer:tubes','engineer:hook',commands.split(' ').map(k=>'engineer:'+(+k?'lineTube'+k:k)),'engineer:tea','engineer:leaveTubes']
export default [
  {name:'A house off the books',steps:[phones('14 14 rotate 25 swearroad 24 03 03'),'engineer:porch0','engineer:home7','engineer:district0','engineer:wardmass4','engineer:walkUndo','engineer:walkStop'],
    check:c=>c.has('engineerCup')&&c.f.homes[0]===7&&c.done('engineer:private')},
  {name:'Bailiffs on the doorstep',steps:[phones('25 14 24 surety swearroots 24 13 03'),'engineer:works','go:oxYard','go:oxCouncil'],
    check:c=>c.f.tube.raid&&c.f.tube.bond&&c.has('wood',3)&&c.count('coin')===27},
  {name:'A house walks the five surveys',
    steps:[start,'engineer:meetKitto','engineer:survey0','engineer:walkHint','engineer:walkahead','engineer:walkUndo','engineer:walkStop',...tests],
    check:c=>c.has('engineerBoots')&&c.done('engineer:stride')&&c.f.paces.length===5&&c.f.mementos.length===5},
  {name:'Movable street and a choice of two contracts',
    steps:[street,'engineer:district0','engineer:wardswap01','engineer:walkReset','engineer:walkStop',
      move(0,1),move(1,2),'engineer:rideWard1','engineer:ladle','engineer:rideBack',
      centre(3),move(2,3),move(3,1),move(4,3),centre(5),move(5,5),'engineer:roof','engineer:rideWard5','engineer:mirrorWater','engineer:rideBack'],
    check:c=>c.has('engineerDoor')&&c.f.streetName==='Fife Crescent'&&c.f.stopsSeen.length===6&&c.f.quickRoads.length===6&&c.f.secondSun},
  {name:'Healing bath, safety net and a station in the mirror',
    steps:[street,move(0,0),centre(4),move(1,4),'engineer:rideWard1','engineer:bathe','engineer:rideBack',move(2,0),centre(5),
      'engineer:district3','engineer:wardglass','engineer:walkReset',walk(streetPlans[3]),'engineer:landHouse5',
      centre(4),move(4,4),'engineer:rideWard4','engineer:sickStar','engineer:rideBack',centre(2),move(5,2),'engineer:roof'],
    check:c=>c.has('engineerDoor')&&c.has('oil',3)&&c.f.parishes[3]===5}
]
