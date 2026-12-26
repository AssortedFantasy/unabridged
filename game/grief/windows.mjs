// The lines are a second clock. No passenger moves, no work is called in
// and no letter arrives until you choose a run and lower all its baskets.
import {remember,earnings} from './common.mjs'
export const jobs={
  latch:{
    title:'A handle in the air',from:'03',to:'31',goods:['Handle','Cuff'],pay:2,par:2,
    open:'Mara would like the boat hands on the slip to have the handle of the new winch. They in turn have a starched cuff to go to the washerwoman. “Watch them both. It’s no good getting one there if you go and take it away again.”',
    end:'On the third floor of the house opposite, a little window you took for painted wood flies up. “Will it go all the way up here?” a woman calls down.\n\nMara looks at the beam across the roof. “Yes,” she says. Then much more quietly, “Bugger.”',
    finish(c){
      c.mark('line','Opened the six windows at Penny Stairs')
      remember(c,'Mara looked up at the little window and said bugger.')
    }
  },
  blue:{
    title:'A wash with no names',from:'014',to:'543',goods:['Apron','Smalls','Pillow'],pay:2,par:3,dye:true,
    open:'The black dye goes on hot at the third window. Get a clean apron up to the Loft, the small things to May and a pillow down to the slip. Tib has cut all three name tapes off and won’t tell you why.',
    end:'“One name on the bed,” says Tib. “They come round for the rent and count them.” A second name costs double, even when the bed is no bigger and the other sleeper has to get up. In the loft are a pair of slippers of two entirely different sizes, both for the left foot.',
    options:[
      ['Leave spare tapes at the wash','Keep a parcel cover.','Tib puts back the stitches by eye. She could sew round the shape of a name with her eyes shut. She runs you up a little sleeve of waxed cloth out of what’s left over.','griefSleeve'],
      ['Give the tapes back in a tin','Take three cloth.','They come back down the next day sewn to the underside of the tin lid. GIL and LOT, in little blue crosses. Inside the tin are some good lengths of linen.','cloth',3]
    ]
  },
  breakfast:{
    title:'Eggs at six',from:'325',to:'051',goods:['Egg cup','Penny','Teapot'],pay:2,par:2,tide:true,
    open:'The woman in the loft is holding out an enamel teapot to be filled at the washhouse. Down on the slip a young man is looking for an egg cup. Someone at the dye works has a penny to go upstairs. A crosswind has got up between the houses.',
    end:'The man at the slip puts a boiled egg on Mara’s sill. “Lot likes them hard,” he says. “She’ll get it coming off nights.” He’s just going on. They have the bed between them by day and by night.\n\n“Going to get married?” says Mara.\n\n“I should hope so,” he says. “What with it being twenty-three years last week.”',
    finish(c){
      c.give('grRoll',2)
      c.log('He has a packet for you too. Two dripping rolls, one for each shift.')
    }
  },
  wage:{
    title:'Seven minutes at the corner',from:'0514',to:'3402',goods:['Wage slip','Stocking','Soap','Shoelace'],pay:2,par:2,dye:true,
    open:'Lot comes down the back stair wrapping her hair up to keep it clean in the bleaching room. You follow, much too slowly. At the corner Gil is coming round with the tin where they keep their wages. “We’ll have the rest sent over,” she says. “Go on. Leave us.”',
    end:'They have seven minutes a day there, six days a week. On Sundays he goes in early. They spend a great deal of those seven minutes talking about what to have for dinner. When it rains they have to stand on either side of the downpipe.\n\nMara can find them a whole Sunday. “If you’ll get somebody to do their work.” A list of shifts appears at the foot of your window.',
    finish(c){
      c.mark('seven','Counted Gil and Lot’s seven minutes')
      remember(c,'On wet days the downpipe came between them.')
    }
  },
  boat:{
    title:'An invoice for cushions',from:'4213',to:'1035',goods:['Receipt','Brown paint','Tow','Oilskin'],pay:3,par:4,tide:true,dye:true,
    open:'Bess has an invoice for the cushions in the boat. The old, old cushions, from the year she was fitted out. “Will you ask Mara what she wants doing about this? It’s been in that tin about as long as I’ve had the tin.”',
    end:'A charge for the dark thread. A charge for moving the lamp. Threepence for the use of the chair. “We had it all worked out,” Mara says, following the figures with a nail. “How much to charge each other if either of us ran off with the boat.”',
    finish(c){
      if(c.f.boat==='sold'){
        c.give('griefBrake')
        c.log('She takes a little iron weight off the paper and tosses it to you. “That goes under the account of anything he forgot to take with him.” You can check the wind on future runs.')
      }else{
        c.give('wood',3)
        c.log('“Three good baulks of timber,” she says. “That’s how much he owed me.” Bess sends them round in the morning. A working boat will let you check the wind on future runs.')
      }
    }
  },
  work:{
    title:'The last three pennies',from:'35102',to:'42015',goods:['Purse','Brush','Glasses','Rag','Tea'],pay:3,par:5,tide:true,
    open:'The wash women are voting on a new rule. A day off for anyone whose hands hurt too much to lift a sheet. Three pennies out of every purse now or six from each of the forewomen. It will make all the difference who has to pay.',
    end:'They all put in three, even the young ones. Then the forewomen make it up to six. The first to go off is a girl of nineteen. A tall woman walks her all the way up to the Loft, undoing the things the girl can’t undo for herself as they go.',
    options:[
      ['Keep the day book','Extra helper on the shift board.','You rule the book in two directions. Along the top when they can come. Down the side what they want to do. Half a dozen good hands are ready to work a short shift.'],
      ['Make handles for the tubs','Learn a shift anywhere on the board. Take a set of handles.','At first you tie a knot to show where the thumb should go. By the fourth or fifth handle you have learnt where it wants to go without looking. With these on your belt you can take any second shift.','griefGrips']
    ]
  },
  date:{
    title:'One clear Sunday',from:'04512',to:'53401',goods:['Good shoes','Brown jug','Key','Eggs','Sleeves'],pay:4,par:5,tide:true,dye:true,
    open:'Five windows stand open. Behind each window a person stands ready to do a piece of work. Once everything gets where it belongs the two of them will have nothing to do for a day. They’ve both put on good shoes and gone down to the corner.',
    end:'You find them at noon on a low wall. By and by Gil says, “We were going to walk to the gardens.” There’s a piece of buttered bread on the wall between them. Through a tear in the paper you can see where one of them has taken a bite. A little farther along there is a second bite.\n\n“I don’t want to go any further,” says Lot.',
    options:[
      ['Sit down for a bit','Keep Sunday afternoons free for the family.','“We tried to have a row,” she tells you after a while. “You forget the things you used to have rows about. That can be very upsetting.” You sit with them until it’s time for tea.'],
      ['Take the long way home','Keep Sunday dinners covered.','Halfway up the hill you stop and look back. They have changed places on the wall. There is room now for another person between them and in that space their hands are lying one on top of the other.']
    ],
    finish(c){
      c.mark('sunday','Gave the Preens a whole day together')
      remember(c,'They did not make it as far as the gardens.')
      c.log('On the lines, call in one favour each household week. You can have the rest of this week too. The favour changes to wages or rolls after two years.')
    }
  },
  strike:{
    title:'All six windows',from:'054321',to:'145032',goods:['Pass','Tackle','Scarf','Coal','Coat','Paper'],pay:4,par:5,dye:true,
    open:'The man who counts the beds has stopped coming on foot. He is sitting in a chair on a cart where he can see all six windows at once. Hide nothing, Mara says. Every single thing in every window is to go somewhere else. “Let him count them where they land.”',
    end:'One bed, thirty sheets, two pillows, six votes for the wash house and forty-seven people all willing to give their names as the tenant of the Loft. He leaves the paper on the step with the pencil in it. In the box marked Number he has written, in a wavery hand, Enough.',
    finish(c){
      c.give('griefPeg')
      c.mark('six','Filled six windows at once')
      c.log('They send a silver peg round the circuit. When you take it off the rope you have in your hand a tiny and exact working copy of Mara’s chair.')
    }
  },
  mare:{
    title:'A horse in the drying ground',from:'054321',to:'145032',goods:['Jaw','Ear','Nose','Tail','Hoof','Eye'],pay:3,par:4,
    open:'There are women from Sedge in the wash house. One has a horse skull under her arm. “If she’s all one creature,” says Mara, “could you put her on two wheels and turn her like a line of washing?” They look at one another. They’ve never tried.',
    end:'The jaw opens and the old village of Sedge is there above you, dropped down like a trapdoor in the sky. Mara goes straight through it. The woman with the skull looks away for a moment and she’s back, giggling fit to burst. “They let me turn the whole village round!”',
    finish(c){
      c.give('griefWheel')
      c.mark('canopy','Put the mare on two wheels')
      c.log('The black cloth joins Penny Stairs and Sedge. Cross here or at the stile. In the dance turn the whole village a quarter turn at a time, even on the track.')
      remember(c,'Mara went through a trapdoor in the sky.')
    }
  },
  return:{
    title:'The second set of sheets',alwaysWind:true,from:'305142',to:'041235',goods:['Pillow','Bolster','Soap','Sheet','Laces','Nightshirt'],pay:4,par:4,tide:true,dye:true,
    open:'Two years on. The little house at the foot of the steps has come empty. Gil and Lot are looking at it because of the second room. “It was awful wanting to be together so much,” he tells you, “and then being at one another the minute we were.”',
    end:'It is very quiet, the first night after they move out. Next morning when you open the window there is a pair of brand-new slippers on the line. A left one and a right one. On the sole of the right is written, We are keeping the seven minutes.',
    finish(c){
      c.mark('slippers','Kept seven minutes for the Preens')
      c.give('griefShoes')
      c.log(c.f.table==='bed'?'The first person to sleep in the bed made out of the old table after that is Lot’s sister. She leaves you a long letter about the dangers of sharing a bed with an early riser.':'The two of them come by for a meal. Gil puts another setting on the table. “It’ll come to me,” he says. “Who we’re waiting for.”')
    }
  }
}
export function visible(c){
  const n=c.f.net,r=n.results,a=[]
  if(!r.latch)return ['latch']
  if(!r.blue)a.push('blue')
  if(!r.breakfast)a.push('breakfast')
  if(r.blue&&r.breakfast&&!r.wage)a.push('wage')
  if(c.f.boat&&!r.boat)a.push('boat')
  if(r.wage&&!r.work)a.push('work')
  if(r.wage&&n.roster&&!r.date)a.push('date')
  if(r.date&&!r.strike)a.push('strike')
  if(c.done('bonfire:awake')&&!r.mare)a.push('mare')
  if(c.f.finished&&r.date&&!r.return)a.push('return')
  return a
}
export function reward(c,k,r,pay){
  const n=c.f.net
  earnings(c,pay)
  c.log(r.end)
  c.xp('craft',1)
  if(r.options)n.post=k
  else{
    n.results[k]=1
    r.finish?.(c)
  }
}
export function mail(c,add){
  const n=c.f.net,k=n.post,r=jobs[k]
  for(const [i,[label,hint,text,item,num=1]] of r.options.entries())
    add('replyLine'+i,label,{hint,hours:0},()=>{
      c.log(text)
      if(item)c.give(item,num)
      n.results[k]=i+1;n.post=''
      r.finish?.(c)
    })
}

