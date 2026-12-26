// North is row 1. The two ends of a relay are [plate, turnstile].
// A scanner starts at its first address on beat 1. A single * records the
// optional diversion on the live take only. Coordinates can overlap.
export const crew = ['Sid','Ramona','Ten']
export const jobs = {
  fare:{
    title:'Two at the window', beats:6,
    brief:'The ticket window has two thumb holes, a mile apart in the original plans. The money ran out. Put one thief at each hole. Sid can go east twice onto C1 and hold there. Ramona should only enter D3 on beat 3 or later.',
    start:['A1','A3'], ends:['C1','E3'], gates:[['C1','D3']], walls:['B2','D2'],
    star:'A2', prize:'the stationmaster’s milk teeth',
    gloss:'A raft of tiny white buttons. His daughter drilled the holes while he was in the chair. Each tooth spent in a turnstile buys a child one day without a compulsory destination.',
    end:'On the other side of the glass a little boy gets up very carefully. He takes one step, thinks, takes a different step, and begins to cry.\n\n“All this trouble to get him over the road?” you say.\n\n“Yes,” says Sid. He squats to button the boy’s coat. “I’m his dad.”',
  },
  rain:{
    title:'The factory rain', beats:8,
    brief:'Rain comes down the tin stairwell in fat green pixels. A ceiling gun checks one square per beat. It can’t resolve two overlapping silhouettes. Each sighting of a lone dancer sells one more second of their gait. The shift girls want their strike back.',
    start:['A2','A2'], ends:['E1','E3'], walls:['B1','B3','D1','D3'],
    gates:[['C1','D2']], scans:[['B2','C2','C3','D2','E2','E1']],
    star:'C3', prize:'a roll of blackout tape',
    gloss:'A list of all the workers who have fallen asleep on their feet. At the bottom, a signature half a mile long. Sid wraps it around the ceiling gun. On the monitor, a field of barley.',
    end:'The eight hundred women on the screw line stop. The conveyor fills first, then the pit, then the office on the floor below. Ramona stays to see how high the screws will rise. She worked here seven years. One of the screws in her right knee has her number on it.',
  },
  dentist:{
    title:'The kiss warehouse', beats:7,
    brief:'For a deposit, you can leave a kiss for someone here when you die. The liquidators have come. Among the mouths bobbing in their baths, Sid recognises his mother’s. Keep a foot on B1 long enough to send somebody into D3. They can open the second gate for you.',
    start:['A1','A3'], ends:['E1','E3'], walls:['C2','D2'],
    gates:[['B1','D3'],['E3','D1']], scans:[['A3','B1','C3','E3','B2']],
    star:'B2', prize:'a violet mouth',
    gloss:'Sid pushes the rubber lips into the palm of his hand. He has been expecting a lecture about feeding his son on white bread. The mouth makes the sound of a dog shaking off water. He laughs so hard he falls out of bed.',
    end:'There is a nice old-fashioned method of distribution. The neighbourhood is up all night licking stamps. By morning every window for nine blocks has steamed over.',
  },
  nerve:{
    title:'The tendon exchange', beats:8,
    brief:'Ten works the night shift soldering first steps onto the ends of last ones. She can get a third socket into the exchange. Chain the two relays to reach the vault. The surveillance bureau keeps a full copy of everyone who ever wore your legs.',
    start:['A1','A2','A3'], ends:['E1','E2','E3'], walls:['B2','D2'],
    gates:[['B1','C3'],['D3','D1']], scans:[['C1','C3','C2','D1','E3','D3'],['A2','B3','C1','C2','E2','E1']],
    star:'C2', prize:'the emergency brake',
    gloss:'A dead man’s switch, so warm it jumps in your hand. “You’ll want that for the descent,” Ten says. You ask how far down. She takes a pack of cigarettes from her sleeve and counts them.',
    end:'In the jar marked ORIGINAL SPORTING GESTURES you find a town of six thousand people, asleep standing up. Ten taps the glass. They all tap back.\n\n“Dad?” she says.\n\nFor thirty years the Knee has charged rent for every voluntary movement. Here are the people who invented them. The whole town is already loaded on the downhill freight. Sid has two bikes and a flatbed. He wants you on the third bike.',
  },
}
