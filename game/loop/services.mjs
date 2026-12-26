// Timed calls are checked at the end of a beat. Ice and fast trains can
// meet earlier in the beat, but nobody may board on the move.
export const services={
  first:{
    name:'Two halves of a ticket',bays:[4],max:10,coal:0,
    calls:[[2,'R',2],[4,'M',4]],bonus:[7,'W',1],
    lead:'A man with your exact face is holding the right half of a ticket. You have the left. The guard wants both trains at Sunday on beat four so she can check the join. Try moving both one stop every beat.',
    rider:'A very small girl with the face of a dog slips on at Loaves. The man in the ticket booth tips his hat to her.',
    end:'The guard holds your pieces together. The fibres match. “A return,” she says, and makes one neat hole through each of your palms. Your fellow passenger rubs the scar. “I remember making that mistake too.”',
    extra:'The little girl turns out to be the station dog. From this side of the week she has an excellent speaking voice.'
  },
  ro:{
    name:'The long proof',bays:[2],max:11,coal:2,
    calls:[[1,'R',1],[5,'W',4],[9,'W',0]],bonus:[7,'M',2],bars:[[4,2],[5,3],[8,3]],
    lead:'Ro has knocked back the same loaf on every day you repeated. Every time she let the air out she made a little hollow in the world. A little hollow of just the right size for a hungry man. On the white train there are hundreds.',
    rider:'The two drivers put an oven between their engines. Out comes a child in a crust of salt.',
    end:'Ro tips the last of the yeast into the sack. At the sound of the engine it rises until the mouth of the tunnel is full. For the first time in years she has guessed right how many there will be for dinner.',
    extra:'The child is Ro at eight. She takes a very long look at the cook, wipes the salt out of her eyes and decides she likes the look of her.'
  },
  fig:{
    name:'Faster than the roof',bays:[4],max:7,coal:3,
    calls:[[2,'R',3],[3,'W',4],[5,'W',2]],bonus:[6,'R',8],
    lead:'In all but one of the windows of the old roof there is an exact copy of a runner falling. In the odd pane the child is trying to warn the others. Take that window out of the sky before the reflection catches up.',
    rider:'A glazier jumps for the rear platform with her arms full of newspaper. Forty panes of glass come loose at once.',
    end:'The runner in the glass catches the frame with both hands. All down the line the other runners follow suit. You see Fig leaning on forty windowsills, looking down at the wind.',
    extra:'The glazier sets a pane in the floor of the booking hall. Now the passengers have to tiptoe past a view of their own bald patches.'
  },
  ivo:{
    name:'The submerged platform',moving:[3,5,2],max:8,coal:2,
    calls:[[2,'W',5],[5,'R',4],[7,'W',1]],bonus:[4,'M',3],
    lead:'A red wool hat floats past the platform clock. A brown trout inside has its mouth full of technical drawings. Its little glass tank is going round from one siding to the next. It has been sending distress signals in the language of plumbers.',
    rider:'At the joint between the trains the water bulges. Someone has climbed the entire length of the well on the rungs of a ladder that hasn’t been made yet.',
    end:'The trout spits out the plans. On the reverse a man has pencilled a list. Collect laundry. Write boy. Oil pump. For a while the trout and the man have been looking out of the same pair of eyes.',
    extra:'The boy asks if his father intended to spend his whole day off in a jar. The trout says he had been planning a quiet afternoon.'
  },
  edie:{
    name:'The winter ward',bays:[4],max:8,coal:0,ice:[3,6],
    calls:[[2,'W',7],[4,'M',4],[6,'R',6]],bonus:[5,'M',4],
    lead:'The Twenty-Eighth have come to draw their winter pay. There is frost on every name. Where the glass lift should be, someone has cut a great hole in the page. On the other side stands a line of young women in identical hospital gowns.',
    rider:'The lift opens between two trains. A girl puts out a bare foot. In her hand is a clump of frozen hospital flowers.',
    end:'One after the other the women put their fingers through the hole in your ticket and come up into the light. They turn out to be the same soldier, one for each night of her illness. It is a long queue.',
    extra:'The flowers thaw in a mug on the boiler. At intervals they open one after the other, a clock for the nights when Edie couldn’t sleep.'
  },
  venn:{
    name:'The man in the melon',moving:[3,2,5,4],max:9,coal:3,bars:[[1,1],[4,7],[7,6]],
    calls:[[2,'R',4],[5,'W',4],[8,'W',0]],bonus:[3,'M',5],
    lead:'Pearl has been trying to find out who supplied the oil to Accounts. Someone has sent her a melon with the wick sticking out of one end. It bears the stamp of the chief auditor. It has just started to tick.',
    rider:'The melon rolls across the gangway. There is a man in the middle the colour and shape of a seed. He produces a warrant for his own arrest.',
    end:'The melon goes off. A red rain of paper comes down on the yard. Each scrap authorises the unmaking of one of the people you have brought here. Each bears your initials. Somebody has made a rubber stamp of the mark in your hand.',
    extra:'The auditor has been kept in a drawer with the rest of the evidence. His first demand is for a drink of water. His second is for the immediate confiscation of the stamp.'
  },
  vera:{
    name:'A paper guard',bays:[3],max:9,coal:2,bars:[[2,2],[4,4],[6,2]],
    calls:[[2,'W',6],[4,'R',2],[8,'W',1]],bonus:[6,'W',3],
    lead:'The train guard has come unglued. She did one turn round the rim of the sun and now the two sides of her face will be arriving on different trains. She wants to be back on duty by the time the last engine reaches the sea.',
    rider:'In the mail sack there is an old photograph. On the back a girl has written MY MOTHER COMING ROUND THE CORNER. All you see in the picture is a thin black line.',
    end:'You hold the two halves of the guard between your palms for a minute over the kettle. “Vera,” she says, straightening her collar. “I think that was it. On the other side of the glass I had a little trouble with vowels.”',
    extra:'Vera has room in her wallet for one photograph and carries a portrait of her entire country. There is a little white gap in the middle which she calls O.'
  },
  last:{
    name:'The execution of yesterday',moving:[4,5,3],max:9,coal:1,ice:[3,6],bars:[[1,1],[3,4],[5,2],[6,7]],
    calls:[[3,'R',3],[6,'W',1],[8,'R',7]],bonus:[4,'M',4],
    lead:'The executioner has put a strip of paper on the line. One of your old days, laid end to end. At the far end the person with your face is holding on to the last minute with both hands. Give the paper time to feed into the punch.',
    rider:'There is room in the gap between the trains for one folded minute. The condemned takes it and runs.',
    end:'The red and the white engine run the whole length of yesterday. Where the strip lay, two long lines of pinpricks let the morning through. Your other self stands reflected in every one. “Whose turn is it now?”',
    extra:'Inside the folded minute is a note in your own hand. You read it without opening it. It says that you were tired. That you would have liked one day off.'
  }
}
export function open(m,k){
  if(k==='first')return true
  if(!m.runs.first)return false
  if(k==='last')return !!(m.runs.venn&&m.runs.edie&&m.runs.vera)
  if(k==='venn'||k==='edie')return !!(m.runs.fig||m.runs.ivo)
  return true
}
