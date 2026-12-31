// Easter eggs, one character per letter. story.js decides where each one hides.
const red = '#d3263a', gold = '#ffc24a', skin = '#f3b083', black = '#0b0716', steel = '#b9c3d6', green = '#2f8f4c';
export const IRON = [[
  '...RRRRR', '..RRRRRRR', '..RGGGGGR', '..RWWGWWR', '..RGGGGGR', '...GGGGG', '..RRRRRRR', '.RRRRWRRRR', 'GRRRWWWRRRG', 'GG.RRWRR.GG', 'GG.RRRRR.GG', 'RR.DDDDD.RR', 'WW.GG.GG.WW', '...GG.GG', '...RR.RR', '...RR.RR',
], { R: red, D: '#8e1626', G: gold, W: '#d9fbff' }];
export const SPIDER = [[
  '...RRRRR', '..RRRRRRR', '.RRRRRRRRR', '.RWWKRKWWR', '.RWWWRWWWR', '.RRWRRRWRR', '..RRRRRRR', '...RRRRR', '..RRRKRRR', '.RBRKKKRBR', '.RBRRKRRBR', '.RBBRRRBBR', '..BBRRRBB', '..BBB.BBB', '..BB...BB', '...RR.RR', '....RRR',
], { R: red, B: '#2f62e0', W: '#ffffff', K: black }];
export const THOR = [[
  '...........HHHHH', '...........HHHHH', '.A.YYYYY.A.HHHHH', '.AAAAAAAAA...N', '..YSSSSSY....N', '..YSKSKSY...SN', '..YSSSSSY..KKS', '..YYYSYYY.KK', '.CCKKKKKCKK', 'CCKKAKAKKC', 'CSKKKKKKKC', 'CSKKAKAKKC', 'CC.KKKKK.C', 'CC.KK.KK.CC', 'CC.KK.KK.CC', 'C..NN.NN..C',
], { Y: '#f2c14e', S: skin, A: steel, K: '#34406b', C: red, H: '#9aa4ba', N: '#8a5632' }];
export const HULK = [[
  '......KKKKKK', '.....KKKKKKKK', '.....KGGGGGGK', '.....GKKGGKKG', '.....GWKGGKWG', '.....GGGDDGGG', '.....GGWWWWGG', '..GGGGGGGGGGGGGG', '.GGGGGGGGGGGGGGGG', 'GGGGDGGGGGGGGDGGGG', 'GGGDGGGDDDDGGGDGGG', 'GGG.GGGGGGGGGG.GGG', 'GGG.GGGDDDDGGG.GGG', 'GGGG.PPPPPPPP.GGGG', 'GGGG.PPPPPPPP.GGGG', '.GG..PPPP.PPP..GG', '.....PPP..PPP', '.....GGG..GGG', '....GGGG..GGGG',
], { G: '#5cc043', D: '#347f2b', K: '#141c12', W: '#ffffff', P: '#8a4cf0' }];
export const LOKI = [[
  '.Y.........Y', 'YY.........YY', 'Y...........Y', 'YY.........YY', '.YYYYYYYYYYY', '...YYYYYYY', '...KSSSSSK', '...KSKSKSK', '...KSSSSSK', '...KKSKSKK', '..GGGYYYGGG', '.GGKKYYYKKGG', '.GGKKKKKKKGG', '.GSKKYYYKKSG', '.GGKKKKKKKGG', '.GG.KK.KK.GG', '.GG.KK.KK.GG', '....YY.YY',
], { Y: gold, S: '#f0c6a4', K: '#10231a', G: green }];
export const DOOM = [[
  '....GGGGG', '...GGGGGGG', '..GGAAAAAGG', '..GAAAAAAAG', '..GAKEAEKAG', '..GAAAAAAAG', '..GAKAKAKAG', '..GGAAAAAGG', '.GYGGGGGGGYG', 'GGGGGGGGGGGGG', 'GGAGGGGGGGAGG', 'GGAAYYYYYAAGG', 'GG.GGGGGGG.GG', 'GG.GGGGGGG.GG', 'GG.GG...GG.GG', 'GG.AA...AA.GG', 'GG.AA...AA.GG',
], { G: green, A: steel, K: black, Y: gold, E: '#7dffc4' }];
