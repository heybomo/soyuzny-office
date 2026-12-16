// Themed sets are composed once into small, scalable 6 × 2 sprite sheets.
// Each square is 100 × 100 units. The sole and the optical centre line
// stay in the same position, even on a captured, moving or promoted piece.
const Armies=(()=>{
  'use strict';
  const silk='url(#silk)',metal='url(#metal)',ruby='url(#ruby)',ink='#190f14',milk='#fff5da';
  const p=(d,f=silk,s=ink,w=3)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const line=(d,s=ink,w=3)=>p(d,'none',s,w);
  const c=(x,y,r,f,s=ink,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const box=(x,y,w,h,r,f=silk,s=ink,a=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+a+'"/>';
  const at=(x,y,scale,body)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+body+'</g>';
  const mirror=body=>body+'<g transform="translate(100) scale(-1 1)">'+body+'</g>';
  const grad=(id,inks)=>'<linearGradient id="'+id+'">'+inks.map((s,i)=>'<stop offset="'+i/(inks.length-1)+'" stop-color="'+s+'"/>').join('')+'</linearGradient>';
  const definitions=(dark,white,black,trim,red)=>'<defs>'+
    grad('silk',dark?black:white)+grad('metal',trim)+grad('ruby',red)+
    '<pattern id="arches" patternUnits="userSpaceOnUse" width="10" height="14" y="82">'+
    line('M0-1Q9 7 0 15M10-1Q1 7 10 15',ink,1.8)+'</pattern>'+
    '<g id="seal">'+c(0,0,9,ruby,ink,1.3)+p('M7-1A7.1 7.1 0 1 0 7 1H2.7A3 3 0 1 1 2.7-1Z',milk,'none')+'</g></defs>';
  const seal=(x,y,z=1)=>'<use href="#seal" transform="translate('+x+' '+y+') scale('+z+')"/>';
  const base=(width=64,fill=metal)=>box(50-width/2,80,width,15,4,fill)+
    box(52-width/2,83,width-4,9,2,'url(#arches)','none')+
    line('M'+(54-width/2)+' 83h'+(width-8),milk,1.45)+seal(50,87,.96);
  const crown=(y=0)=>at(0,y,1,p('M23 7L38 19L50 3L62 19L77 7L70 30H30Z',metal)+
    line('M30 26H70',ink,2)+p('M50 10L55 18L50 24L45 18Z',ruby,ink,1.5));
  const cross=(y=0)=>at(0,y,1,p('M44 3H56V11H66V21H56V32H44V21H34V11H44Z',metal)+line('M47 6V26M37 14H61',milk,1.7));
  const horse=(mane=metal,face=silk)=>p('M40 23L52 9Q83 12 91 45L83 40L93 63L82 57L87 82H55Z',mane)+
    p('M26 81Q24 70 48 52L48 44L25 61L11 54L12 44L29 24L27 10L41 17L51 7L53 17Q76 26 74 52L81 81Z',face)+
    line('M20 36L35 53M52 17Q72 31 66 64',mane,5)+c(35,31,4,ink,milk,1.5)+c(19,48,2,ink,'none');
  const cuts=(y,dark)=>line('M63 '+(25+y)+'L47 '+(42+y),dark?milk:ink,5);
  const palette={
    draniki:[['#e99934','#fff7cc','#ffc866'],['#35170c','#804224','#301207'],['#a65c15','#ffc139','#bd601d'],['#44831c','#8ad046','#27661a']],
    kupala:[['#84c4a8','#fffde0','#b9fae0'],['#0d1535','#134855','#0a112c'],['#e3520d','#ffef72','#fc8128'],['#02685a','#44df95','#004434']],
    storks:[['#bcbfb4','#fffff7','#e8f4e1'],['#101520','#345050','#0e101d'],['#c34b16','#ff9b32','#e54b12'],['#525633','#b29d58','#765533']],
    tea:[['#eed5c0','#fffaf2','#fad6c4'],['#290c21','#722744','#220c19'],['#b77329','#ffe790','#cb802a'],['#aa1539','#fc6e75','#b50e3e']],
    heroes:[['#c1b893','#ffffe9','#d9c7a6','#a2a19c'],['#191826','#55495b','#171729','#080712'],['#a16a21','#ffec93','#d89a35'],['#841d20','#e9461f','#8b0a23']],
    north:[['#a2e8ff','#fff','#d5fdff'],['#071434','#264171','#122443'],['#0f7f96','#a2ffeb','#35c3dd'],['#b71e26','#ff815e','#c63129']],
    tractors:[['#f5cb6a','#ffffdb','#ffe6ab'],['#111c10','#405122','#172317'],['#e2730f','#ffde25','#d97406'],['#981811','#ff5028','#ab190f']],
    train:[['#d5a974','#fff5d7','#fcdbb5'],['#152538','#344c5c','#071521'],['#ba6021','#ffdc6b','#be7838'],['#971520','#e9452a','#841627']],
    winter:[['#bce3ff','#fff','#d5faff'],['#0d143d','#374187','#0f1030'],['#ef8b0d','#ffed73','#db7008'],['#b7133c','#ff495d','#891d44']],
    honey:[['#ffd445','#ffffce','#ffe872'],['#211220','#50291b','#140b0b'],['#b86905','#ffe530','#ed8709'],['#7c3010','#ff6b20','#d44902']],
    flax:[['#fff2dc','#fff2dc'],['#211622','#211622'],['#ff5b39','#cc1e27'],['#a00715','#eb311e']],
    forest:[['#c8a576','#fff7db','#f6e1ab','#b59863'],['#241b17','#604536','#271915','#150f0e'],['#7c3d12','#fcd369','#aa6e27'],['#143c2d','#418058','#153922']],
    bulba:[['#ffeab2','#fff6cf','#ffdf84','#eca74d'],['#492719','#8d4921','#542513','#34170c'],['#f88e17','#fff460','#f9a12d'],['#d73213','#ff8349','#ae1c09']],
    gzhel:[['#a4cafb','#fff','#fff','#c8e5ff','#649ede'],['#051753','#1f5fbb','#0b3485','#071740'],['#3164b1','#d5edff','#376dbf'],['#082779','#297ac8','#001247']],
    berry:[['#ffdb93','#fffced','#fff5dc','#f9bd6c'],['#130a0b','#42322d','#160c0c','#050304'],['#ce590a','#ffdf72','#ff9900'],['#a10808','#ff362d','#940404']],
    folk:[['#bcb6af','#fffdf0','#ffecca','#c3b397'],['#27212a','#4a4453','#161420','#151019'],['#bb591d','#ffd887','#d06423'],['#981824','#f13827','#8a1315']],
    capitals:[['#b49671','#fff6d8','#fff0cf','#c69b72'],['#162629','#40595e','#0f2326','#071316'],['#ad582a','#ffde87','#c68c39'],['#8e1019','#de3940','#790911']],
    ice:[['#bfedff','#fff','#f9fdff','#9ab9d1'],['#081934','#21406a','#0d1932','#071329'],['#1ca2d3','#a3f4ff','#219fd3'],['#980f26','#e22434','#9a1322']],
    orbit:[['#9b93ec','#fffaff','#e9edff','#a191cd'],['#231658','#483178','#211338','#0a0a24'],['#ff8b25','#ffdf8c','#ff9d20'],['#580d5d','#fc3a91','#8721af']]
  };
  // Cross-stitch. The stepped silhouettes and the two-colour ornament
  // are intentionally separate from the shaded, turned sets.
  function flax(t,dark){
    const cloth=dark?'#251d23':'#fff4dd',accent=dark?'#ff7057':'#ce2026';
    const cuts={
      p:'M27 81V69H35V54H29V34H36V26H64V34H71V54H65V69H73V81Z',
      r:'M18 82V71H26V43H18V13H33V26H42V13H58V26H67V13H82V43H74V71H82V82Z',
      n:'M23 82V69H31V61H42V46H35V52H16V36H23V28H29V14H39V20H49V10H58V17H68V24H75V35H80V81Z',
      b:'M21 81V70H31V51H26V34H33V24H41V16H46V8H54V16H59V24H67V34H74V51H69V70H79V81Z',
      q:'M18 82V71H29V46H20V36H15V12H26V21H34V31H41V19H45V6H55V19H59V31H66V21H74V12H85V36H80V46H71V71H82V82Z',
      k:'M15 81V70H25V54H17V28H44V22H34V12H44V3H56V12H66V22H56V28H83V54H75V70H85V81Z'
    };
    return '<g stroke-linejoin="miter">'+p(cuts[t],cloth,ink,3.8)+
      (t==='n'?box(35,29,8,7,0,accent,'none')+line('M58 21V30H67V53',accent,6):'')+
      (t==='b'?line('M65 26H59V33H52V40H46V47',accent,6):'')+
      (t==='k'?line('M50 6V25M37 17H63',accent,4):'')+
      (t==='p'?line('M32 43H68M40 35H60',accent,5):t==='n'||t==='b'?'':line('M22 37H78',accent,6))+
      at(t==='n'?58:50,62,t==='p'?.72:1,
        p('M0-17L17 0L0 17L-17 0Z',accent,'none')+p('M0-9L9 0L0 9L-9 0Z',cloth,'none')+box(-3,-3,6,6,0,accent,'none'))+
      box(t==='p'?24:13,80,t==='p'?52:74,15,0,accent)+line('M29 88H72',milk,4)+seal(50,87,1.1)+'</g>';
  }
  function forest(t,dark){
    const fur=dark?'#b57c40':'#744424',eye=dark?'#ffda80':'#341d12';
    const eyes=mirror(c(38,51,3.7,eye,ink,1)+line('M30 42L43 47',ink,2.4));
    if(t==='p')return p('M34 61L27 79Q50 91 73 79L66 61Z')+
      p('M30 47C24 63 40 77 50 77C60 77 76 63 70 47Z')+
      p('M46 34L50 20L56 23L53 35Q77 38 75 51H25Q22 38 46 34Z',metal)+
      line('M30 43L36 48L42 42L48 48L54 42L60 48L66 42L72 45',fur,2)+line('M46 29Q22 33 22 17Q38 13 46 29Z','#235b37',5)+base(53);
    if(t==='r')return mirror(p('M2 57L15 34L28 57H23L33 71H4L11 57Z',ruby))+
      p('M18 82L25 45L19 42V16H32V28H43V16H57V28H68V16H81V42L75 45L82 82Z')+
      line('M24 42H76M32 48L29 75M68 48L71 75',fur)+p('M41 78V56L50 49L59 56V78Z',ruby)+base(72);
    if(t==='n')return p('M26 80Q17 64 26 35Q44 0 69 13L78 11L87 27L93 50L83 46L90 67L77 63L81 82Z')+
      p('M52 25L40 17L28 21L19 43L7 53L13 67L34 64L43 77L60 49Z')+
      p('M47 25Q65 26 76 8Q79 33 54 38Z',metal)+c(30,40,4,eye,ink,1)+p('M10 52L25 54L23 63L13 64Z',fur)+
      line('M70 45L62 63M79 47L73 57',fur,4)+base(70);
    if(t==='b')return p('M28 79L25 40L50 9L75 40L72 81Z')+
      p('M20 28L50 42L80 28L76 60L50 78L24 60Z')+
      mirror(c(37,51,10,metal)+c(37,51,4,ink,'none'))+
      p('M43 58L50 68L57 58Z',metal)+line('M61 23L47 36',dark?milk:ink,5)+base(60);
    return mirror(c(26,35,12,silk)+c(26,35,5,fur,'none'))+
      (t==='q'?p('M14 31L31 36Q50 25 69 36L86 31L74 67L65 82H35L26 67Z'):box(20,25,60,59,23))+
      eyes+c(50,66,14,fur,ink,1.7)+p('M40 60Q50 57 60 60L50 69Z',ink)+
      (t==='k'?cross():crown())+base(t==='k'?74:66);
  }
  // A hand-inked potato guard. Caps, expressions and profiles carry rank.
  function bulba(t,dark){
    const skin=dark?'#b3682c':'#d99a3f',brow=dark?'#ffe6a5':ink;
    const eye=mirror(c(40,47,6.6,milk)+c(42,48,3,ink,'none'));
    if(t==='n')return horse('#7bc043')+line('M47 13Q34 -1 28 7Q28 17 47 13Q55 -3 69 5Q64 16 47 13Z','#3e801f',4)+
      c(34,31,7,milk)+c(32,32,3.8,ink,'none')+c(55,59,3.2,skin,'none')+c(63,68,2,skin,'none')+base();
    const potato=p('M28 80Q17 76 22 49Q19 27 38 25Q67 17 73 37Q87 59 74 75Q67 87 28 80Z',silk,ink,3.8)+
      c(33,34,2,skin,'none')+c(63,71,3,skin,'none')+c(71,63,2,skin,'none')+c(29,60,2,skin,'none')+
      eye+line(t==='p'?'M42 60Q50 68 59 58':'M31 36L46 41M54 41L69 36M43 64Q50 58 57 64',brow,3.8);
    if(t==='p')return at(7,11,.86,potato+
      p('M49 28Q24 29 24 11Q43 8 49 23Q57 3 74 9Q73 25 49 28Z','#78ac32'))+base(52);
    const hat={
      r:p('M20 31L17 7H33V20H42V7H58V20H67V7H83L80 31Z')+box(17,26,66,8,2,ruby),
      b:p('M26 35Q13 30 25 21Q28 12 38 12Q46 -3 62 12Q83 14 74 33Z')+line('M61 13L46 28',brow,5),
      q:crown(2)+mirror(c(23,54,5,ruby)),
      k:cross()+box(21,23,58,9,3,metal)+p('M50 54Q40 52 35 59Q27 64 25 56Q24 75 50 64Q76 75 75 56Q73 64 65 59Q60 52 50 54Z',dark?milk:'#54280e')
    };
    return potato+hat[t]+base(t==='r'?76:64);
  }
  const porcelainFlower=(x,y,r,dark)=>at(x,y,r,
    Array.from({length:6},(_,i)=>'<ellipse rx="5.6" ry="9.5" cy="-9" transform="rotate('+60*i+')" fill="'+(dark?'#bfe4ff':ruby)+'"/>').join('')+
    c(0,0,5,dark?'#194298':milk,'none'));
  function gzhel(t,dark){
    const cobalt=dark?'#aad6ff':'#103fa2';
    if(t==='n')return horse(ruby)+porcelainFlower(54,63,.86,dark)+base(64,metal);
    const body=p('M34 38Q46 51 30 59Q15 70 27 83H73Q85 70 70 59Q54 51 66 38Z',silk,'#071c4f',3.3);
    const top={
      p:p('M34 50Q26 40 34 29Q50 16 66 29Q74 40 66 50Z')+line('M32 45Q50 53 68 45',cobalt,4),
      r:p('M20 45L17 13H31V25H43V13H57V25H69V13H83L80 45Z')+line('M22 35H78',cobalt,4),
      b:p('M32 45Q12 30 50 6Q88 30 68 45Z')+cuts(-4,dark)+c(50,9,5,metal),
      q:p('M30 46L24 25H76L70 46Z')+crown(3),
      k:p('M27 47Q10 19 50 28Q90 19 73 47Z')+line('M50 27V46',cobalt,5)+cross()
    };
    return body+top[t]+box(25,43,50,8,4,metal)+
      porcelainFlower(50,67,.85,dark)+mirror(line('M26 74Q23 65 33 64Q38 70 28 73',cobalt,2.4))+base(t==='p'?55:67);
  }
  function berry(t,dark){
    const vine=dark?'#ffd55c':'#993007';
    const fruit=at(0,0,1,mirror(line('M26 77Q20 57 38 59L45 79M27 69Q18 49 36 62',vine,2.7)+
      c(32,68,6,ruby,metal,1.7)+c(39,76,4.7,ruby,metal,1.4)));
    if(t==='n')return horse(ruby)+c(54,61,6,ruby,metal)+c(65,67,5,ruby,metal)+line('M49 55Q62 38 69 55Q62 63 55 53',metal,4)+base(70);
    const doll=p('M19 82Q9 64 27 47C12 4 88 4 73 47Q91 64 81 82Z')+
      c(50,40,16,'#ffdea6',dark?'#140e0b':milk,3)+p('M34 34Q50 9 66 35Q55 34 50 29Q45 34 34 34Z',ruby,ink,1.4)+
      mirror(c(43,40,2.4,ink,'none')+c(38,46,3,'#ea5b37','none'))+
      line('M46 48Q50 52 54 48','#a92217',2)+fruit+p('M50 55L57 63L50 71L43 63Z',ruby,metal,2);
    if(t==='p')return at(8,13,.84,doll)+base(56,silk);
    return doll+({
      r:p('M23 27L18 7H33V17H42V7H58V17H67V7H82L77 27Z',silk)+line('M25 25H75',metal,3),
      b:p('M23 29Q29 14 50 4Q71 14 77 29L50 24Z',silk)+line('M60 12L47 24',dark?milk:ink,4),
      q:crown(),
      k:cross(-1)+box(24,22,52,7,3,metal)+p('M50 43Q39 41 35 48Q38 55 50 48Q62 55 65 48Q61 41 50 43Z',ink)
    })[t]+base(t==='k'?73:68,silk);
  }
  function folk(t,dark){
    const tint=dark?'#8fdfcf':'#08715c';
    const guitar=p('M50 32L86 80H14Z')+line('M32 73H68',metal,4)+c(50,61,10,ruby)+line('M47 30V72M53 30V72',dark?milk:ink,1.8);
    const label=box(35,47,30,23,2,ruby)+p('M50 48L53 55L61 56L55 61L57 68L50 64L43 68L45 61L39 56L47 55Z',milk,'none');
    if(t==='n')return horse(ruby)+at(29,15,.8,guitar)+line('M69 43L80 19',metal,7)+box(76,11,10,14,2,ruby)+base(73);
    if(t==='p')return p('M26 31H74L67 80H33Z')+line('M31 44H69',ruby,5)+line('M37 50L39 70',milk,4)+
      p('M44 30Q54 10 69 17Q76 24 62 30Z','#69a348')+base(49);
    if(t==='r')return p('M19 80V15H33V28H43V15H57V28H67V15H81V80Z')+
      line('M23 38H77M30 48V74M43 48V74M57 48V74M70 48V74',metal,5)+base(74);
    if(t==='q')return line('M50 20V56',ink,14)+line('M50 20V56',metal,8)+guitar+crown()+base(79);
    return p('M22 81V46Q22 38 39 34V15H61V34Q78 38 78 46V81Z')+
      line('M32 73V43L40 39',tint,3)+label+(t==='k'?cross()+box(37,24,26,8,2,metal):
        box(37,8,26,12,2,ruby)+line('M67 28L35 44',ink,6)+line('M67 28L35 44',metal,2))+base(59,silk);
  }
  function capitals(t,dark){
    const window=dark?'#ffe5a0':'#163133';
    const tower=p('M23 82V40H77V82Z')+line('M28 45V78M72 45V78',metal,3)+
      p('M42 81V70Q50 58 58 70V81Z',window,'none');
    const dial=c(50,53,13,milk,ink,2.4)+line('M50 43V53L57 56',ink,3.8);
    const top={
      p:p('M33 43V33L50 20L67 33V43Z',ruby)+box(28,41,44,40,2)+p('M42 80V58Q50 48 58 58V80Z',window)+line('M27 44H73',metal,4),
      r:p('M16 41V14H31V26H42V14H58V26H69V14H84V41Z')+line('M19 36H81',ruby,5),
      b:p('M30 43Q13 30 39 17L50 6L61 17Q87 30 70 43Z')+cuts(-5,dark)+c(50,7,4.6,metal),
      q:mirror(p('M10 80V36L22 19L34 36V80Z')+box(18,44,7,22,1,window,'none'))+
        p('M34 40V24H66V40Z')+crown(2),
      k:cross()+p('M16 42L50 21L84 42Z',ruby)+line('M28 38L50 26L72 38',metal,3)
    };
    if(t==='p')return top.p+base(56);
    if(t==='n')return at(7,3,.86,horse(metal))+box(18,66,64,16,2)+line('M29 70V79M39 70V79M50 70V79M61 70V79M71 70V79',window,3.5)+base(74);
    return tower+top[t]+(t==='k'?dial:mirror(box(35,47,8,14,1,window,'none')))+base(t==='q'?86:70);
  }
  function ice(t,dark){
    const stripe=dark?'#ef3348':'#1276b1';
    const jersey=p('M13 81L16 62L34 51H66L84 62L87 81Z')+
      line('M19 68L29 62M81 68L71 62M33 56L50 70L67 56',stripe,6)+line('M29 72L26 81M71 72L74 81',ink,2);
    const visor=p('M25 35H75L68 50L50 55L32 50Z','#10202f')+line('M31 39L45 40M69 39L56 40','#85e9ff',3.3);
    const helmet=box(24,16,52,43,15)+visor+box(21,29,58,8,3,silk)+line('M44 21V27M56 21V27',stripe,4);
    const puck=box(18,80,64,14,6,'#162333')+line('M22 84H78',metal,3)+seal(50,86);
    if(t==='p')return at(9,12,.82,jersey+helmet)+puck;
    if(t==='r')return p('M18 82L9 42H91L82 82Z')+
      line('M18 48L78 78M39 46L83 67M64 46L85 55M22 65L46 78M82 48L22 78M61 46L18 67M35 46L15 55M77 65L54 78',metal,2.4)+
      p('M13 44V16H30V28H42V16H58V28H70V16H87V44Z')+line('M14 43H86M14 43L20 78M86 43L80 78',ruby,5)+puck;
    if(t==='n')return horse(stripe)+p('M19 30Q25 0 57 10Q75 13 74 35H53L49 28Z')+
      line('M20 25H69',stripe,5)+line('M20 34L14 56L43 62L52 37M17 43L45 51M31 40L28 58',metal,2.5)+puck;
    const hat={q:crown(),k:cross(-1),b:p('M25 32L50 5L75 32Z')+line('M62 15L46 30',dark?'#85e9ff':ink,5)}[t];
    return mirror(line('M22 78L8 16',metal,5))+jersey+helmet+hat+puck;
  }
  function orbit(t,dark){
    const glass='#13102c',beam='#5ffbff',panels=dark?'#8966c1':'#7950bb';
    const port=(x,y,r)=>c(x,y,r,glass,metal,3)+line('M'+(x-r*.58)+' '+y+'q2 -5 7 -6',beam,2.6);
    const pad=box(17,79,66,14,6,glass,ink)+line('M23 86H77',beam,3.5)+seal(50,86,1);
    const wings=mirror(p('M7 36H28V67H7Z',panels,ink,2)+line('M16 38V65M8 51H27',beam,1.8));
    if(t==='p')return box(26,53,48,30,9)+c(50,45,24,silk)+box(29,35,42,21,10,glass)+line('M34 44Q37 39 45 39',beam,3)+pad;
    if(t==='r')return wings+p('M24 81V14H38V25H45V14H55V25H62V14H76V81Z')+port(50,51,13)+line('M32 71H68',ruby,5)+pad;
    if(t==='n')return p('M25 81L37 53L11 56L9 43L33 23L32 8L52 16L69 13L84 44L76 59L88 81Z')+
      p('M45 42L66 38L79 48L57 74L33 75Z',panels)+line('M47 48L66 44L48 68',beam,3)+
      p('M18 39L39 26L47 34L35 42Z',glass)+line('M25 37L38 31',beam,2.8)+pad;
    if(t==='b')return mirror(p('M32 46L15 72L15 85L41 71Z',ruby))+
      p('M31 70Q22 38 50 6Q78 38 69 70Z')+p('M42 70H58L50 91Z',metal)+
      line('M61 24L45 36',dark?beam:ink,5)+port(50,50,10)+pad;
    if(t==='q')return p('M22 84L38 60H62L78 84Z',panels)+
      p('M24 52Q26 15 50 18Q74 15 76 52Z')+crown()+p('M8 54L28 44H72L92 54L77 66H23Z')+
      line('M18 55H82',ruby,6)+[30,50,70].map(x=>c(x,55,3.5,beam)).join('')+pad;
    return wings+cross()+p('M29 81L21 70L31 31L50 24L69 31L79 70L71 81Z')+
      port(50,51,16)+line('M31 73H69',ruby,4)+pad;
  }
  // Motifs shared across the second collection. All ranks are cut on the
  // same baseline, so a change of costume cannot shift a piece between cells.
  const slit=(d,dark)=>line(d,dark?milk:ink,5);
  const eyes=(y,dark,span=12)=>mirror(c(50-span,y,3.8,dark?milk:ink,'none'));
  const arch=(y=0)=>at(0,y,1,p('M20 33V10H33V21H44V10H56V21H67V10H80V33Z')+line('M23 32H77',metal,4));
  const top=(t,dark)=>t==='k'?cross():t==='q'?crown():t==='r'?arch():
    t==='b'?p('M26 31Q26 20 50 4Q76 18 74 31Z')+slit('M62 15L46 29',dark):'';
  const bead=(x,y,r=6)=>c(x,y,r,metal)+c(x-1,y-2,r*.4,milk,'none');
  const star=(x,y,r,color=metal)=>at(x,y,r/10,p('M0-11L3-4L11-3L5 2L7 10L0 6L-7 10L-5 2L-11-3L-3-4Z',color,ink,1.8));
  const wing=mirror(p('M43 49Q8 7 6 39Q8 61 38 62Q9 55 15 74Q23 88 43 62Z','#d4f8ff','#285461',2.4)+line('M13 39L33 52','#65aec3',2));
  function draniki(t,dark){
    const crust=dark?'#df8133':'#ab5017';
    const cake=y=>box(19,y,62,18,8)+line('M26 '+(y+6)+'l7 3m10-4 4 5m10-4 4 3m7-3 5 1',crust,3);
    const cream=at(0,t==='p'?16:0,1,p('M20 36Q19 27 33 26Q33 18 43 19Q52 20 55 12Q68 13 70 27Q85 31 79 42Q74 50 68 38Q57 33 47 40Q35 45 34 37Q22 45 20 36Z','#fffdf1',ink,2.4)+line('M40 28L56 22M50 30L61 29','#519333',3.4));
    if(t==='r')return cake(62)+cake(46)+cake(30)+arch()+base(75,silk);
    if(t==='n')return horse(metal)+at(11,7,.93,cream)+c(35,34,4,ink,milk,1)+line('M57 56l6 3M43 70l7-1M67 71l5-4',crust,4)+base(65);
    const body=box(19,28,62,47,19)+line('M27 57l4 4M65 64l4-1M41 33l6 2',crust,4)+eyes(49,dark)+
      line('M43 58Q50 64 57 58',dark?milk:ink,3.2);
    if(t==='p')return at(7.5,15,.85,body)+cream+base(56,silk);
    return cake(65)+body+(t==='b'?cream+slit('M63 16L48 34',false):top(t,dark))+
      (t==='k'?p('M50 54Q40 52 35 58Q26 65 24 55Q24 77 50 64Q76 77 76 55Q74 65 65 58Q60 52 50 54Z',dark?milk:ink):'')+base(69,silk);
  }
  function kupala(t,dark){
    const leaf=mirror(p('M49 84Q14 78 7 47Q28 54 42 73Q20 51 24 29Q44 43 49 84Z',ruby,ink,2.3));
    const flame=p('M50 82C23 82 9 57 28 31L36 42Q35 26 49 10Q75 29 70 44L78 36Q96 77 50 82Z');
    const blaze=p('M50 77Q26 68 43 47L48 55L53 39Q74 66 50 77Z',metal,ink,1.7);
    if(t==='p')return at(14,18,.72,flame+blaze)+base(46,ruby);
    if(t==='n')return horse(ruby)+at(15,9,.78,leaf)+line('M48 23Q63 34 63 44',metal,3)+star(49,62,10)+base(68,ruby);
    if(t==='r')return leaf+p('M25 81L28 30H72L75 81Z')+arch()+blaze+base(72,ruby);
    if(t==='b')return leaf+flame+slit('M65 24L48 39',dark)+blaze+base(54,ruby);
    const petals=Array.from({length:7},(_,i)=>'<g transform="rotate('+i*360/7+' 50 55)">'+p('M50 55Q28 35 50 24Q72 35 50 55Z',silk,ink,2.5)+'</g>').join('');
    return leaf+petals+c(50,55,12,metal)+star(50,55,7,ruby)+top(t,dark)+base(t==='q'?64:76,ruby);
  }
  function storks(t,dark){
    const head=c(43,31,16,silk)+p('M30 27L4 42L33 37Z',metal,ink,2.3)+c(39,29,3.5,dark?milk:ink,'none');
    const body=p('M54 33Q51 56 70 42L90 31Q86 61 71 69Q51 80 32 64Q22 54 37 37Z')+
      p('M44 58Q63 58 79 45Q63 76 44 58Z',dark?'#dce4d9':'#243032',ink,1.6)+
      line('M43 70L40 82M57 70L59 82','#d44e19',4);
    if(t==='p')return at(6,19,.86,body+head)+base(50,ruby);
    if(t==='r')return mirror(line('M26 84L20 49M21 57L11 45M23 72L8 62',ruby,5))+
      p('M30 82L25 33H75L70 82Z')+arch()+c(50,51,10,dark?milk:ink)+line('M36 69H64',metal,4)+base(70,ruby);
    if(t==='n')return p('M23 81Q24 63 47 52Q64 48 52 29L64 11L72 27Q91 47 75 82Z')+
      p('M58 25L47 10L49 22L37 15L36 24Z')+head+line('M39 78Q70 62 68 44',metal,5)+base(65,ruby);
    const pair=mirror(p('M52 82C22 78 12 60 8 34L31 50L26 32L49 59Z')+line('M18 53L32 68',dark?milk:ink,3));
    return pair+p('M40 82Q48 56 35 34L63 30Q54 59 65 82Z')+
      at(6,8,.95,head)+top(t,dark)+base(t==='b'?57:72,ruby);
  }
  function tea(t,dark){
    const steam=line('M39 33Q46 28 41 22Q37 17 42 12M55 32Q61 28 56 23Q52 19 58 12',dark?milk:'#8a4c24',3.7);
    const handle=p('M71 45Q99 32 93 55Q89 67 70 70L69 60Q86 60 84 48L71 53Z',metal);
    if(t==='p')return at(7,12,.84,handle+steam+p('M20 39H76Q76 79 50 79Q20 79 20 39Z')+line('M24 46H72',ruby,4)+
      p('M49 72Q23 51 49 56Q72 51 49 72Z',ruby,ink,1.5))+base(69);
    if(t==='n')return handle+horse(ruby)+p('M26 81Q11 55 38 58H74Q84 71 69 81Z')+seal(51,69,.85)+base();
    if(t==='r')return handle+box(18,30,58,51,4)+at(-3,4,.98,arch())+line('M29 43V73M45 43V73M61 43V73',metal,6)+base(71);
    if(t==='b')return p('M34 79Q24 75 28 56Q43 42 34 31Q34 16 50 6Q66 16 66 31Q57 42 72 56Q76 75 66 79Z')+
      slit('M64 20L47 34',dark)+box(28,38,44,7,3,metal)+seal(50,62,1.25)+base(54);
    const arms=t==='k'?mirror(p('M28 34H8L12 59L28 54L24 47L18 48L17 41H26Z',metal)):handle+p('M31 49L9 33L4 39L27 68Z');
    return arms+p('M24 30H76Q85 67 57 75L68 83H32L43 75Q15 67 24 30Z')+
      box(19,27,62,9,4,metal)+top(t,dark)+(t==='k'?p('M44 73V55H35V47H65V55H56V73Z',metal):seal(50,56,1.44))+base(66);
  }
  function heroes(t,dark){
    const beard=dark?'#c86c30':'#6e3426';
    const guard=p('M18 78L23 43Q19 27 50 14Q81 27 77 43L82 78Z')+
      p('M26 41H74L68 62L50 81L32 62Z',beard)+
      box(31,41,38,19,6,'#ffd7a0',ink,2)+eyes(50,false,9)+
      p('M50 54Q40 51 31 62L43 65L50 60L57 65L69 62Q60 51 50 54Z',beard,ink,2)+
      line('M25 42H75M50 22V47',metal,5);
    if(t==='p')return at(12,19,.76,guard)+base(54,silk);
    if(t==='n')return horse(ruby)+p('M23 27L35 13L50 16L55 30L42 25L33 35Z',metal)+
      p('M39 77L64 45L77 80Z')+star(62,67,8,ruby)+base(70);
    if(t==='r')return p('M20 82L24 25H76L80 82Z')+arch()+p('M27 43L50 38L73 43L68 65L50 78L32 65Z',ruby)+star(50,56,13)+base(79);
    if(t==='q')return p('M14 80Q19 45 14 31Q31 13 50 13Q69 13 86 31Q81 45 86 80Z')+
      c(50,48,21,'#ffd6a2',metal,4)+eyes(47,false,9)+line('M44 57Q50 62 56 57','#ae2828',3)+
      mirror(bead(24,62)+bead(23,75))+crown()+base(76);
    return guard+(t==='b'?top('b',dark):cross()+box(21,27,58,8,2,ruby))+base(t==='b'?63:76);
  }
  function north(t,dark){
    const eye=dark?milk:ink;
    const sealPup=p('M16 79Q20 59 28 54C20 19 80 19 72 54Q80 59 84 79Z')+
      eyes(47,dark)+p('M43 53H57L50 61Z',eye,'none')+mirror(line('M41 60L28 57M40 64L28 65',eye,1.8))+
      line('M30 71Q50 79 70 71',ruby,6);
    if(t==='p')return at(7,11,.86,sealPup)+base(56,metal);
    if(t==='r')return p('M9 81L19 17L33 12L37 32L43 28L46 8L58 11L61 29L69 33L73 14L86 21L92 81Z')+
      p('M21 73L27 36L40 55L51 32L63 57L78 45L83 75Z',metal,ink,1.6)+p('M32 81V66Q50 43 68 66V81Z','#153554')+base(82);
    if(t==='n')return at(0,12,.87,horse(metal))+line('M42 35Q70 19 64 6M57 25L56 10M62 19L77 10M42 35L33 7M35 21L23 11',ink,6)+
      line('M42 35Q70 19 64 6M57 25L56 10M62 19L77 10M42 35L33 7M35 21L23 11',metal,3)+c(16,54,6,ruby)+base(61);
    if(t==='b')return p('M50 6L68 26L81 20L76 49L72 81H28L24 49L19 20L32 26Z')+
      mirror(c(37,44,11,metal)+c(37,44,5,ink,'none')+line('M30 62L40 70',eye,3))+
      slit('M59 19L47 30',dark)+p('M42 51H58L50 63Z',ruby)+base(59);
    if(t==='q')return p('M19 81L27 59L13 19L42 33H58L87 19L73 59L81 81Z')+
      mirror(p('M25 52L50 69L35 73Z',metal,'none'))+eyes(46,dark)+p('M44 59H56L50 66Z',eye,'none')+crown()+base();
    return box(13,25,74,60,24)+eyes(42,dark,17)+
      mirror(p('M27 56Q24 78 35 82L40 56Z',milk)+c(41,56,12,'#ba744a'))+p('M40 45H60L50 54Z','#391c22')+cross()+base(73);
  }
  function tractors(t,dark){
    const tire=(x,y,r)=>c(x,y,r,'#232227',ink,3.8)+c(x,y,r*.54,metal)+c(x,y,r*.19,ink,'none');
    const cab=box(21,25,58,51,9)+box(28,32,44,18,4,dark?'#78b6c1':'#284551')+line('M36 44L43 37',milk,3);
    const bonnet=box(16,50,68,25,6)+mirror(c(28,61,6,metal))+line('M41 56V68M50 56V68M59 56V68',dark?milk:ink,3.4);
    if(t==='n')return p('M7 68V40H34V18H68V47H88V71Z')+p('M41 25H61V43H41Z','#347381')+
      box(30,14,43,9,3,ruby)+line('M20 39V23',ink,6)+line('M11 49H32M11 55H32',metal,3)+tire(23,69,13)+tire(65,61,21)+base(76);
    const wheels=mirror(box(7,52,16,30,4,'#211d21')+line('M10 58H20M10 66H20M10 74H20','#7c7877',2));
    if(t==='p')return at(9,18,.82,wheels+cab+bonnet+box(18,20,64,10,3,ruby))+base(57);
    const roof=t==='q'?crown():t==='k'?cross():top(t,dark);
    return (t==='k'?mirror(line('M15 61V21',ink,6)+c(15,18,6,ruby)):'')+wheels+cab+bonnet+
      (t==='r'?box(9,66,82,16,2,ruby)+line('M23 68L16 79M40 68L33 79M57 68L50 79M74 68L67 79',metal,5):'')+
      roof+base(t==='b'?55:72,silk);
  }
  function train(t,dark){
    const wheel=x=>c(x,70,10,ink)+c(x,70,6,ruby,'#dbac64')+c(x,70,2,metal,'none');
    const engine=box(18,26,64,49,10)+box(24,33,52,14,2,'#204458')+line('M50 34V46',metal,3)+
      p('M14 68L50 75L86 68L82 81H18Z',ruby)+mirror(bead(31,58,6));
    if(t==='p')return at(10,21,.8,engine+box(15,19,70,10,5,ruby))+base(55,silk);
    if(t==='n')return p('M13 68V37H24V16H38V37H53V19H83V67Z')+box(48,13,39,9,2,metal)+
      box(57,27,18,18,1,'#30607c')+box(19,10,23,10,2,ruby)+line('M14 55H83',ruby,6)+bead(13,46)+wheel(24)+wheel(50)+wheel(76)+base(78);
    if(t==='r')return p('M15 81V29H85V81Z')+arch()+box(22,39,56,18,0,'#366182')+
      line('M36 40V55M50 40V55M64 40V55',metal,4)+line('M18 65H82',ruby,6)+wheel(31)+wheel(69)+base(77);
    return (t==='k'?mirror(box(8,21,11,49,2,metal)+box(5,20,17,9,2,ruby)):'')+engine+top(t,dark)+
      (t==='b'?star(50,59,9,ruby):c(50,58,14,ink,metal,4)+star(50,58,10,t==='q'?ruby:metal))+base(74,silk);
  }
  function winter(t,dark){
    const snow=c(50,65,26,silk)+c(50,38,21,silk)+eyes(36,dark,9)+
      p('M47 41L69 46L47 49Z','#ff8a17',ink,1.6)+line('M31 55Q50 61 69 55L72 73',ruby,8)+
      c(49,70,3.5,dark?milk:ink,'none');
    if(t==='p')return at(14,17,.72,snow+box(27,16,46,9,4,ruby)+c(50,10,7,metal))+base(51);
    if(t==='r')return p('M18 81L22 23H78L82 81Z')+arch()+box(22,40,56,12,4,ruby)+mirror(c(36,62,4,dark?milk:ink,'none'))+
      p('M45 65L66 71L45 73Z',metal)+base(72);
    if(t==='n')return horse('#7f91dc')+line('M32 63L77 67L87 76',ruby,9)+mirror(bead(34,65,4))+base(66);
    if(t==='b')return p('M50 6L72 37H64L82 57H69L90 81H10L31 57H18L36 37H28Z')+slit('M62 25L48 39',dark)+
      line('M29 52L64 43M32 69L75 59',ruby,4)+star(50,11,8)+bead(51,60,5)+base(55);
    return snow+top(t,dark)+base(t==='q'?62:75);
  }
  function honey(t,dark){
    const bee=wing+p('M50 85Q16 62 36 40H64Q84 62 50 85Z')+
      line('M33 59H67M38 71H62',metal,6)+c(50,38,20,silk)+eyes(37,dark,9)+line('M45 45Q50 49 55 45',dark?milk:ink,2);
    const antenna=mirror(line('M42 21L32 9',ink,4)+bead(31,8,4));
    if(t==='p')return at(12,17,.76,bee+antenna)+base(48);
    if(t==='r')return box(17,26,66,55,12)+arch()+
      [[36,49],[64,49],[50,66]].map(([x,y])=>at(x,y,1,p('M-10 0L-5-9H5L10 0L5 9H-5Z',metal,ink,2))).join('')+base(69);
    if(t==='n')return at(36,14,.62,wing)+horse(metal)+line('M40 58L70 48M34 70L71 60',ruby,6)+antenna+base(64);
    return bee+top(t,dark)+base(t==='k'?74:62);
  }
  const styles={flax,forest,bulba,gzhel,berry,folk,capitals,ice,orbit,
    draniki,kupala,storks,tea,heroes,north,tractors,train,winter,honey};
  function atlas(id){
    const draw=styles[id];
    const rank=side=>{
      const defs=definitions(side,...palette[id]);
      const row=Array.from('prnbqk',(t,i)=>at(100*i,100*side,1,draw(t,!!side))).join('');
      // IDs are scoped to a document, including nested groups.
      return (defs+row).replace(/(id="|#)(seal|silk|metal|ruby|arches)/g,'$1s'+side+'-$2');
    };
    return '<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="800" viewBox="0 0 600 200" stroke-linecap="round" stroke-linejoin="round">'+rank(0)+rank(1)+'</svg>';
  }
  function install(){
    // Background images are shared by the table, menu, trophies and capture rails.
    // The default imperial set and the optional classic override use regalia.svg.
    const style=document.createElement('style');
    style.textContent=Object.keys(styles).map(id=>':root{--army-'+id+':url("data:image/svg+xml,'+
      encodeURIComponent(atlas(id))+'")} [data-skin="'+id+'"]{--army:var(--army-'+id+')}').join('\n');
    document.head.append(style);
  }
  return {install};
})();
