// First billing, guest index (-1 for the opener and finales), three dishes,
// stage directions, the audience's response. Scores use wheel.mjs.
export const shows=[
 ['Egg before dawn',-1,'fc sf cs','Lark eggs|Soldiers|Curd sun',
 'The boy is as white as a miller except for a thin line of red at his collar. He hooks a round stove up to the bell rope. “My old mistress put on whole plays with this. First the sun comes up. Can you do the sun?” Give A the fire, then B.',
 'You crack the curd sun on a black plate. It runs down through the soldiers, catching at the tips of their little spears. A dozen people have come to the door. The boy takes his cap round. “I’m Tol. Can we try it with a paying house?”'],
 ['The last breakfast',7,'fcf ssc cfs','Gold grapes|Roast throne|Salt sea',
 'Bette has one condition for backing the revival. “I want to see the breakfast that cost me a province. In particular I should like a close look at the province.” Tol marks out a coastline with a loop of string.',
 'The tide eats right round the throne. Bette has the last bit of sea. A woman comes up with a paper bag. She has travelled from that province at her mother’s insistence, to give the old queen a taste of the grapes they grow there now.'],
 ['By return of post',2,'sfs cfcs ffsc','Wet stamps|Folding croft|Pepper wax',
 'Alix puts a handkerchief on the range. Three small sheep come bounding out. “Mind you don’t singe the one with the black feet. That’s my brother’s best ewe.”',
 'You fold the croft up round its own chimney and pop it through a slit in the crust. A minute passes. A letter of complaint the size of a postage stamp arrives with a woolly foot through the corner.'],
 ['The trial of the fig',3,'csfc fcf fss','Sugar tooth|Fig witness|White wig',
 'Mim is under oath to tell nobody who ate the judge’s fig. Nevertheless, she has brought you a plaster cast of a set of teeth, a black fig, and a wig known to belong to a certain judge.',
 'With a gentle crunch the offender bites into the evidence. The judge in the front row claps until the wig drops into his lap. Mim holds up a polished spoon so he can see the family resemblance.'],
 ['Sisters in oak',0,'sscf fcsc cfsf','Wet hoops|Stave cake|Tarred apples',
 'Nessa sends you three barrel hoops. “I know what I would put in the first. I want to see what my sisters think of the other two.” Writing appears on the inside of each hoop, upside down from where you stand.',
 'You strike the hoops at once. There is an extraordinary smell of apples. Someone on the far side of the oven has struck back. Two different women with Nessa’s handwriting ask for the recipe.'],
 ['The forward funeral',1,'ffccf ccsc fsfs','Charred yew|Ice bier|Funeral pears',
 'The river pilot brings a model of his mother’s barge with a little figure of himself at the tiller. His mother brings a model twice as large with nobody at the tiller at all.',
 'The bier melts. The boats meet prow to prow and slowly begin to turn. Orris’s mother rescues both with a fish slice. “See? Either day would do. Stop worrying about it.”'],
 ['A bell before casting',5,'csssf cfssc ffccs','Glass tongue|Wax mould|Bell of dough',
 'Jules wants you to bake a hollow bell so large that the youngest member of the audience can stand up inside it. Tol has volunteered. “He says he isn’t afraid of the dark.”',
 'Inside the bell Tol sings the first note. By the time the audience has eaten a hole big enough to let him out, everyone knows the tune. He peels off his white cap. The hair underneath is black. The cap is stiff with dried paint.'],
 ['The hundred-year toll',4,'csfcf fsfcf scfcf','Penny stacks|Rye plank|Hot footprints',
 'Tove lays a long shin bone across the range. “For the road,” she says. “I want to see the woman with the table on her back one more time.” Tol lays a plate at the very end of the bone.',
 'The table goes on ahead at a run, its four little legs straightening one at a time. Nobody can tell you how it got to the other end without paying. Tove is inconsolable. “I could have done that myself.”'],
 ['The house graft',6,'ssfscf fcsfc fcssc','Vine cord|White house|Red house',
 'Sar asks for two little houses of cake, joined at the eaves with living stems. One painted the colour of oranges, the other as white as the walls of this inn. “Pull a tile off each. Right where it hurts.”',
 'Sap rises in the link. Under the glaze of the little orange house there is a second house in section. A hundred men and women sit down to breakfast in front of a painted window. Tol closes both hands round the slice. “This one’s mine.”'],
 ['The painted sky',-1,'sffccs ccfsfs ssccff','Suspended room|Brushes|Sky blue',
 'Tol tells you how Sefe hired him to paint up a room in the sky. A city collector was coming to count the chairs. Each chair meant another penny on the price of eating there. “She wanted me to make the room disappear for one afternoon. I was eleven. I did it ever so well.”',
 'Between the dangling walls you turn out a sky so blue people have to look twice to see the room at all. Tol passes round a list of payments he’s been collecting all this time on a room nobody could get into. Enough to pay the chair tax for years. A man goes out very quietly. He has left his counting sticks on the table.'],
 ['Empty chairs',-1,'cscssf ffcsfc scsfcf','Sawn seats|Round loaves|Floor cloth',
 'Tol draws the tax collector from memory. It’s a good likeness. Tonight you have promised to show him a way for every dining room in the city to be free of tax. The carpenters have bought all the good seats.',
 'By the last bell the audience is sitting on hot round loaves. When the collector comes in, every seat in the house disappears down the throat of its occupant. Tol gets to keep a little of the money for art school. The rest buys flour.'],
 ['A feast for the counter',-1,'ffscfc sscfcf cssfsf','Counting sticks|Porcelain wage|Hot penny',
 'You put the collector in charge of tonight’s receipts. He knows exactly how many chairs are in the house. Halfway through the evening he begins to realise that the people in them are changing every time the bell rings.',
 'Thirty people have sat in each seat. The collector is in tears. “I’ve never sold this many tickets.” You find him an apron. Tol paints the new terms on the door. One penny a night for a whole kitchen, however many chairs.']
]
export const patron=['Nessa','Orris','Alix','Mim','Tove','Jules','Sar','Bette']
export const show=(index)=>{
 const [title,guest,s,d,open,close]=shows[index]
 return {index,title,guest,score:s.split(' '),names:d.split('|'),open,close}
}
