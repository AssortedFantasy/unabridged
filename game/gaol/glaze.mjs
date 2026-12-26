import {board as b} from './links.mjs'
// Eel, two belly links, Pin. Coordinates use printed cup labels, A1 at NW.
export const cups={
 red:b('The red saucer',[
  '.~.*.',
  '.##..',
  '...#.',
  'X..|+'
 ],'A2 A3 B3 C3',14,[],'Eel knows the water. Take her north to A1. Take Pin south and east through the grille for the hour.'),
 dog:b('Hunt breakfast',[
  '.+..#.',
  '.##o.*',
  '..#I#.',
  '#.~..|',
  'X...!.'
 ],'B4 B3 A3 A2',16,['E4','F4','F3','F2','F3','F4'],'The dog scents brass. Look where he will be after you move.'),
 rope:b('The old gallowglass',[
  '.o.#!+',
  '..I#..',
  '....~*',
  '.##|#.',
  'X..!.!'
 ],'A2 A3 B3 C3',18,[],'Hold the pedal to start the gate. A cracked tile drops away when the last link leaves.'),
 wheel:b('The wheel of births',[
  '.~o..#X',
  '.##I.#.',
  '*..!.|.',
  '#|#.#~#',
  '+....!.'
 ],'A2 A1 B1 C1',26,['D5','D4','D3','D2','D3','D4'],'The dog climbs the sluice every six strokes.'),
 sky:b('The sky barracks',[
  '.I..#X.',
  '.##.~#.',
  'o.|.oI.',
  '.#~###|',
  '*..!..+'
 ],'A1 A2 A3 B3',21,['C3','D3','E3','F3','E3','D3','C3','B3'],'One pedal lifts both portcullises. The cook is the last prisoner on the mountain.'),
 gate:b('The dog’s hollow tooth',[
  '.o.I!.*',
  '.#|##~.',
  '..!...#',
  '#~#.#I#',
  '+...o.X'
 ],'A1 A2 A3 B3',23,['A3','B3','C3','D3','E3','D3','C3','B3'],'This picture is growing to full size. In a moment you will be walking on the dog’s tongue.'),
 pall:b('The centre of the table',[
  'X.#...*',
  '#I#~#..',
  '.o..|..',
  '.#I#.#o',
  '..!~..+'
 ],'A3 B3 C3 D3',21,['D1','D2','D3','D2','D1','E1','D1','D2'],'The enameller is still painting. Get him away from the brush.'),
 north:b('The white feeding cup',[
  '.+!#.*.',
  '.#.#I#~',
  '.oI.!..',
  '.#|##o#',
  '..~..IX'
 ],'A1 A2 A3 A4',21,['C2','C3','C4','C5','B5','C5','C4','C3'],'The swan’s shadow crosses the table. Get its keeper past the dog.')
}




