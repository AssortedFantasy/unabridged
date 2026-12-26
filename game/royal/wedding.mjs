// After judgment. The five witnesses' careers determine the start and the
// helpers. guest houses can host a third ceremony without a wall contract.
import {initial,ride,runText} from './race.mjs'
import {titles} from './ring.mjs'
import {school,schoolText} from './school.mjs'
const held=r=>r.tokens.filter(Boolean).length
const keys=['Dara’s elder sword','Rin’s paperweight','the copper dog','the white flag','the screws','the receipt']
const courtName=f=>({bench:'the hill benches',queen:'Queen Hara',exile:'the people left behind',regent:'your regency'})[f.verdict]
const fates={
 steps:'Dara teaches in the yard below the fish shop. There are two cups and a whole rack of little elder switches drying in the windows.',
 state:'On public days the princess sits at the left hand of the marshal. On military days they change places. A white hound carries the cushions.',
 loose:'Their house has taken a fancy to the road. It comes by each morning for letters, its white steps slightly the worse for wear.'
}
export function weddingScene(c){
 const f=c.f,r=f.ride
 if(f.lessonBoard)return schoolText(c)
 if(f.marriage)return fates[f.marriage]+(f.schooled?' On the lintel someone has scratched your name.':' A line of would-be fencers waits for the evening lesson.')
 if(!r)return 'A letter addressed to you in two hands lies in the fork of the willow. Dara and Rin are asking for a wedding escort.'
 if(r.leg<3)return runText(c)
 return 'White Steps · '+held(r)+'/6 tokens.\n'+(keys.filter((_,i)=>r.tokens[i]).join(', ')||'Nothing but the clothes they rode in.')+'\n\n“The first time,” says Rin, “we each thought the other had changed her mind. Whatever you can get for us this time, we are going to have the wedding.”'
}
export function weddingLead(c){
 const f=c.f,r=f.ride
 if(f.lessonBoard)return 'Queens’ Pool · finish the fencing lesson at White Steps.'
 if(f.marriage)return
 return !r?'A letter from Dara and Rin waits at the Queens’ Pool.':r.leg<3?'Queens’ Pool · ride with Dara and Rin, leg '+(r.leg+1)+'/3.':'Queens’ Pool · arrange a marriage for the riders.'
}
const offices=f=>[f.depo[1]==='open'?'Dara has already surrendered her sword.':'Dara still holds the army.',f.depo[2]==='open'?'Rin no longer stands in the succession.':'Rin is still in line to the throne.'].join(' ')
const invitation=[
 'Sev won the bells. His antler velvet still hangs in the chapel. Dara has had it made up into a pair of very fine saddle pads.',
 'Dara won the bells. The first of the dogs wears a bit of her coronation dress in its collar.',
 'When Rin won the bells, she had hoped she might put an end to the hunt by decree. The dogs came into the throne room and ate it in her presence.',
 'Edra won the bells. She has put the whole royal stable at their disposal. To her astonishment they have chosen two very ordinary horses.',
 'Malk won the bells. He has made you up a basket of things for the ride. The lid is a pie.',
 'The Loose Council has sent five incompatible letters of permission. Dara has wrapped them around the hooves of the horses to deaden the sound.'
]
function marry(c,key){
 const f=c.f,n=held(f.ride)
 f.marriage=key;f.tokens=n;f.ride=null;c.mark('marry'+key,'Brought Dara and Rin to their wedding')
 c.xp('heart',2);c.give('coin',n+4)
 if(n===6){
   c.give('royalRings');c.mark('tokens','Brought all six tokens to White Steps')
 }
 if(key==='steps'){
   c.give('royalSwitch')
   c.log('The owner of the fish shop marries them between the first catch and the second. Her fee is their old clothes. She goes back to gutting fish in a pair of silk trousers worth more than the building.\n\nAt supper Dara confides that the room has one serious fault. “When we go to bed we’re going to have to put the table outside.” Rin gets down on her hands and knees there and then to unscrew the legs.')
 }else if(key==='state'){
   c.give('royalSpurs')
   c.log('You lay their old things before '+courtName(f)+'. Here is the stuff of a private life. Here is the bill for what the country cost them.\n\nDara receives a new command. Rin gets her place in the succession. They make their vows in the yard behind the fish shop, witnessed by the entire court. They invite the two white hounds in and feed them under the table.')
 }else{
   c.give('royalMat')
   c.log('You ask Sal if a house can give the bride away. “Certainly,” she says, and turns up with a gable on each arm. When the parson calls for any impediment, every door on the moor bursts open at once.\n\nNo one has to go into the wall. Instead a great multitude of feet appear under the little house. It sets off down the coast road, shedding rice at each step.')
 }
}
export function wedding(c,add){
 const f=c.f,r=f.ride,group='White Steps'
 if(f.lessonBoard)return school(c,add)
 if(f.marriage){
   if(f.marriage==='loose'&&c.done('hall:thirteen')&&c.place('hallHill'))add('roof','Ride the house to Button Hill',{hours:0,group},()=>{
     c.move('hallHill');c.log('The cups rattle in their hooks all the way up the hill.')
   })
   school(c,add)
   return
 }
 if(!r){
   add('hunt','Accept the wedding escort',{group,hint:'Three rides. Undo freely. Bring back four tokens to keep both offices.'},()=>{
     f.ride={leg:0,aid:'',tokens:[],turns:[initial(f)]}
     c.log('The white hounds of Vair were bred to hunt down officers who try to marry. To get free the riders have to reach the inn at the end of each road ahead of the dogs. Drop a token on the way and a little bit of your past belongs to the state.\n\n'+offices(f)+' A surrendered office puts the hound an extra pace behind. '+invitation[f.ruler])
   })
   return
 }
 if(r.leg<3)return ride(c,add)
 add('steps','Arrange a private wedding over the fish shop',{group,hint:'Leave both titles behind. Keep an elder practice sword.'},()=>marry(c,'steps'))
 add('state','Buy back their offices with the tokens',{group,disabled:held(r)<4?'Four tokens needed.':'',hint:'Keep the princess and marshal at court. Earn white spurs.'},()=>marry(c,'state'))
 if(c.items.hallHinge)add('loose','Ask the houses to give the brides away',{group,disabled:c.done('hall:thirteen')?'':'Dance the thirteen doors after Hare’s End.',hint:'Give White Steps legs and open passage to Button Hill. Keep the door mat.'},()=>marry(c,'loose'))
 add('againHunt','Ride the whole hunt again',{group,hours:0,hint:'Discard the tokens and return to the first road.'},()=>{
   f.ride={leg:0,aid:'',tokens:[],turns:[initial(f)]};c.log('The road opens on another dawn.')
 })
}
