import {board} from './echo.mjs'

export const maps={
  pool:board(4,3,'A.*../..#.o/....H'),
  post:board(5,3,'A.#.B/..#../*.#.*/*..o./..H..','mirror'),
  film:board(6,3,'..o.#./.#..*./A>..../.#..*H/....^.'),
  tank:board(7,3,'A.+#B./.#.#.!/.*.##*/.o.##H','mirror'),
  cells:board(7,3,'Ao.#.*/.#.!../..*#H./##.###/B..+..'),
  crater:board(7,4,'..o#.*/.#*#v./A>...H/##.#.#/...*..'),
  box:board(7,3,'A...#./.#*.#*/.*#.!H/..#.#./B..+o.','late'),
  station:board(8,4,'A..#B../.#.#.#*/o..#.!./#v.#.#./.*.+.#./...#.*H','turn')
}
