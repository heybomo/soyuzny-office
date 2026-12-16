// СОЮЗНЫЙ ОФИС · Hand-pixelled cast. All coordinates are relative to the soles.
window.OfficeCast=(()=>{
  'use strict';
  const ink='#242037', cream='#fff8e4', white='#f5fbff', gold='#ffbd36', lemon='#fff195',
    scarlet='#f74e50', denim='#314363', night='#1b2b4a', ice='#a4dffc', aqua='#49fcdf';
  // Shadow, midtone, lit edge, glint.
  const skin=[
    ['#b5634c','#eb9863','#ffca8a','#ffe2ad','#f38a6b'],
    ['#a6594e','#f2a270','#ffcd9d','#ffe4be','#fa8976'],
    ['#81433f','#bd6743','#e59a62','#ffc686','#d67456'],
    ['#5b3241','#8c4840','#be6a4c','#f19b67','#b44c4e']
  ];
  const navy=['#1b213e','#2f3963','#475787','#768bc2'],
    cocoa=['#502d37','#773739','#b05c39','#e59450'],
    blond=['#963f36','#db7437','#ffb844','#ffeb89'],
    plum=['#442856','#85428d','#c46ad1','#ffa9eb'],
    raven=['#282038','#3e2e4a','#674059','#955462'];
  const silver=['#464464','#716b8c','#bbb4c3','#f7f1df'],
    ginger=['#743034','#bc3923','#f57732','#ffb947'],
    pink=['#832864','#ca3d7e','#fa8cb0','#fedcdd'],
    sea=['#24376b','#2372b2','#489df2','#83e1fd'],
    teal=['#11305a','#154f6c','#138899','#6ad9e3'],
    jade=['#21465f','#177263','#54b77e','#b3e893'],
    mint=['#34656e','#68b1a2','#97ddd5','#ebfff9'],
    berry=['#622442','#bf374f','#fc675e','#ffa883'],
    denimCoat=['#182447','#334778','#5879ab','#8faee2'],
    cobalt=['#1b2082','#353ccb','#5a74ff','#accdff'],
    mango=['#883b32','#d96c29','#ffae28','#ffea70'];
  // Complexion, hair, coat, trim. Optional tailoring, haircut and prop rigs.
  const types={
    player:  [0,navy,['#004771','#008898','#0cdac9','#77fff0'],white],
    editor:  [1,['#62526d','#95879b','#d9c8bf','#fff2db'],['#492449','#852748','#d34465','#ff8580'],cream],
    producer:[2,cocoa,['#302344','#373d76','#5066b4','#8ba2ed'],gold],
    reporter:[1,['#7b2c37','#c1432f','#f67429','#ffb443'],['#8e432d','#e97818','#ffbd27','#ffec80'],aqua],
    operator:[2,raven,['#27383f','#32605b','#6c9663','#a9ce69'],scarlet],
    artist:  [0,plum,['#76363a','#c3672c','#ee9f49','#ffdc79'],white],
    montage: [3,['#281e39','#3c2946','#593659','#98565c'],['#321e65','#6b40b4','#a476ff','#d9acff'],'#ceff40'],
    host:    [1,blond,['#761a42','#c12959','#ff4b74','#ff95a4'],cream],
    makeup:  [2,raven,['#6d3259','#ac5087','#f68eaf','#ffc4c9'],aqua],
    sound:   [0,['#19223b','#253e59','#316e84','#62b2bd'],['#82343d','#bf4935','#ef713e','#ffb969'],aqua],
    copy:     [1,cocoa,sea,lemon,'host','artist','editor'],
    field:    [2,navy,berry,gold,'reporter','montage'],
    anchor:   [1,silver,teal,white,'producer','producer','host'],
    stylist:  [1,pink,navy,lemon,'makeup','host'],
    design:   [0,teal,cobalt,'#ffb254','montage','player','artist'],
    cut:      [0,blond,berry,'#fff484','montage','reporter'],
    driver:   [1,cocoa,denimCoat,gold,'operator','operator','keys'],
    crew:     [2,plum,mango,'#f9d1ff','operator','makeup'],
    producer2:[3,navy,jade,cream,'editor','reporter','producer'],
    coord:    [2,blond,plum,lemon,'producer','sound','editor'],
    archive:  [1,raven,mango,white,'editor','editor'],
    fact:     [1,cocoa,jade,cream,'player','producer','editor'],
    sound2:   [1,pink,teal,'#70ff96','sound','artist'],
    light:    [0,ginger,cobalt,gold,'operator','montage','lamp'],
    shoot:    [3,raven,mint,ice,'operator','player'],
    plan:     [1,ginger,plum,cream,'host','makeup','editor'],
    intern:   [0,blond,sea,gold,'player','montage'],
    stage:    [2,cocoa,berry,lemon,'artist','reporter','slate']
  };
  // The demo cast is fictional. Its stable permutations don't need a directory or a seed.
  const rigs=[
    ['editor','stylist','reporter','copy','artist','crew','host','cut','makeup','producer2','plan','stage','archive','sound2'],
    ['producer','montage','driver','coord','operator','intern','anchor','design','field','sound','light','shoot','fact']
  ];
  const hairTones=[cocoa,ginger,navy,blond,raven,plum,silver,types.editor[1],types.reporter[1],types.sound[1],pink];
  const outfits=[sea,types.host[2],jade,berry,teal,denimCoat,mango,cobalt,types.montage[2],mint,types.editor[2],plum,types.producer[2],types.operator[2],types.makeup[2]];
  const complexions=[0,1,1,2,0,2,1,3,2],demoRigs={};
  for(let i=0;i<90;i++){
    const n=i>>1,pool=rigs[i%2],base=pool[n%pool.length];
    const [,,,trim,jacket=base,cut=jacket,prop=jacket]=types[base];
    demoRigs['demo'+i]=base;
    types['demo'+i]=[complexions[i*5%complexions.length],hairTones[i%hairTones.length],
      outfits[i*7%outfits.length],trim,jacket,cut,prop];
  }
  // Visitors have their own wardrobe and portraits, independent of the staff roster.
  Object.assign(types,{
    // Fictional guests and hosts. Tailoring and hair are independent from job props.
    guest0:[1,['#562947','#91353e','#cf5732','#ffb76a'],teal,gold,'producer','part','folder'],
    guest1:[2,raven,mango,ice,'producer','montage','tablet'],
    guest2:[3,['#71415d','#c98662','#f7c28e','#fff4ba'],types.host[2],aqua,'host','artist','book'],
    guest3:[0,silver,['#422949','#603659','#855881','#cf88ac'],cream,'producer','producer','script'],
    guest4:[0,['#241d46','#503877','#7a50a3','#e095f8'],mint,lemon,'editor','reporter','tablet'],
    guest5:[1,types.sound[1],berry,white,'producer','player','script'],
    presenter0:[0,['#392231','#57293a','#8e4533','#e38d55'],['#48162b','#732039','#a3314f','#e86272'],ice,'producer','wave','cue'],
    presenter1:[2,navy,['#222055','#363585','#514fde','#8996ff'],gold,'producer','part','tablet'],
    presenter2:[1,['#654237','#93603e','#bc8651','#efbe80'],['#643126','#9f5128','#d18b2d','#fabe51'],jade[2],'producer','crop','book'],
    presenter3:[1,['#621f40','#a02d46','#d75039','#ff965c'],['#063a58','#007779','#00c4b8','#74ffe2'],cream,'host','host','script'],
    // Two adult theatre performers. These are separate from the newsroom and its visitors.
    show0:[2,['#6d1f42','#a03351','#de5461','#ffa661'],['#481957','#89227c','#cf45a1','#ff99dc'],gold,'host','host'],
    show1:[1,raven,['#17152f','#292844','#38426b','#657bad'],aqua,'producer','producer']
  });
  const tools={
    editor:'script',reporter:'reporter',producer:'tablet',studio:'operator',montage:'montage',
    design:'artist',archive:'book',tech:'laptop',social:'phone',management:'folder',
    admin:'editor',finance:'calculator',network:'phone',hr:'badge',law:'book'
  };
  const rates={typing:7,talk:5,dance:7,drink:2,play:6,eat:2.5,sleep:1.2,live:4,podcast:1.6,speaking:4,
    cards:2.5,board:3,stroll:3.5,dj:5,cabaret:7};
  const sprites=new Map(), demoSprites=new Map(), phases=Object.keys(types), round=Math.round;
  function paint(person,back,moving,working,f,avatar,activity,prop){
    const c=document.createElement('canvas');
    const show=activity==='cabaret',fan=person==='show0',act=show?f:0;
    const beat=Math.min(15,Math.max(0,act-4));
    if(show)f%=4;
    const typing=activity==='typing',vacant=activity==='vacant';
    c.width=show||typing?72:44;c.height=show?72:typing?60:52;
    const g=c.getContext('2d');
    g.translate(c.width/2,c.height-4);
    function r(x,y,w,h,color){g.fillStyle=color;g.fillRect(round(x),round(y),w,h);}
    function dot(x,y,color){r(x,y,1,1,color);}
    function line(x,y,a,b,color,s=1){
      const n=Math.max(Math.abs(a-x),Math.abs(b-y),1);
      for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,s,s,color);
    }
    function oval(x,y,a,b,color){
      for(let i=-b;i<=b;i++){
        const w=round(a*Math.sqrt(1-(i/(b+.2))**2));
        r(x-w,y+i,2*w+1,1,color);
      }
    }
    // Pixel chamfers on clothing, glasses and the equipment.
    function box(x,y,w,h,color){
      r(x+1,y,w-2,h,color);r(x,y+1,w,h-2,color);
    }
    const reading=prop==='bulletin';
    const costume=types[person];
    person=demoRigs[person]||person;
    const [tone,hair,jacket,accent,id=person,cut=id,baseItem=id]=reading?
      [costume[0],costume[1],navy,aqua,person==='host'?'host':'producer',person==='host'?'host':'producer']:costume, [shade,skinMid,face,light,blush]=skin[tone],
      item=prop||baseItem,sleep=activity==='sleep',dance=activity==='dance',play=activity==='play',
      eat=activity==='eat',drink=activity==='drink',talk=activity==='talk'||activity==='stroll',live=activity==='live',
      speaking=activity==='speaking',podcast=speaking||activity==='podcast',
      cards=activity==='cards',board=activity==='board',dj=activity==='dj',
      history=person==='presenter2'&&podcast,
      seated=sleep||play||eat||(podcast&&!history)||cards||board,
      [dark,mid,lit,shine]=hair, [deep,low,cloth,high]=jacket,
      brisk=['intern','crew','field','stage','cut'].includes(person),
      steady=['anchor','driver','coord','copy','archive'].includes(person),
      female=['editor','host','artist','makeup','reporter'].includes(cut), step=moving?[0,2,3,2,0,-2,-3,-2][f]:0,
      bob=moving?(brisk?[-2,0,0,-1,-2,0,0,-1]:steady?[0,0,1,0,0,0,1,0]:[-1,0,0,-1,-1,0,0,-1])[f]:
        show||dance||dj?[0,-2,0,-1][f]:seated?(sleep?6:3)+(f===2?1:0):working?[0,0,1,0][f]:f===1?-1:0,
      blink=sleep||(!moving&&!working&&!talk&&f===2&&!speaking),
      lean=sleep?3:show?[-1,-1,0,1,1,1,0,-1][beat%8]:dj?[0,-1,0,1][f]:dance?[-2,0,2,0][f]:speaking?[0,1,2,1][f]:working&&f===2?1:0,
      skirt=id==='editor'||id==='host', phones=['montage','sound','cut','sound2','coord','shoot'].includes(person);
    const armMove=working?[0,1,3,1][f]:0;
    function legs(){
      if(seated){
        // Bent knees and a visible seat edge keep the feet on the same tile.
        box(-10,-8,20,8,ink);box(-9,-7,18,6,'#374974');r(-8,-7,16,2,'#6784b1');
        for(const d of [-1,1]){
          const x=d*5+(back?-1:1)*2;
          box(x-4,-7,9,7,ink);r(x-3,-6,7,4,denim);r(x-2,-6,5,1,'#768bc2');
          box(x-3,-3,8,5,ink);r(x-2,-2,6,2,low);r(x-2,0,6,1,high);
        }
        return;
      }
      const chino=(id==='producer'||id==='operator')&&!person.startsWith('guest')&&!person.startsWith('presenter');
      for(const side of [1,-1]){
        const phase=(f+(side===1?0:4))%8;
        const lift=dance||show?(f===(side===1?1:3)?4:0):moving?Math.max(0,[3,2,0,0,0,0,1,2][phase]-(steady?1:0)):0;
        const x=side*3+(back?-1:1)*round(step*side*.6)+(show?side*lift:0);
        line(side*3-3,-11,x-3,-7-lift,ink,6);
        line(side*3-2,-10,x-2,-6-lift,chino?'#84544c':denim,4);
        r(x-2,-7-lift,2,3,chino?'#d1905c':'#5578a1');
        if(skirt)r(x-2,-7-lift,4,3,skinMid);
        const y=-4-lift;
        box(x-3,y,7,5,ink);
        r(x-2,y+1,4,2,skirt?deep:night);
        if(!back)r(x+1,y+2,2,1,skirt?cloth:high);
        if(!skirt)r(x-2,y+3,5,1,id==='player'||id==='artist'||id==='montage'?white:'#9c8e86');
      }
    }
    function torso(){
      // Common tailoring. Different panels on the front and back.
      box(-7,-22,15,14,ink);
      box(-6,-21,13,12,deep);r(-5,-19,11,8,low);
      r(-4,-19,9,7,cloth);r(-4,-18,1,5,high);
      r(-5,-11,11,1,deep);
      if(skirt){
        box(-7,-12,15,6,ink);r(-6,-11,13,4,deep);r(-5,-11,9,3,low);
        r(-4,-10,2,3,cloth);
      }
      if(back){
        if(id==='player'){
          box(-4,-17,9,4,low);r(-3,-17,7,3,cloth);
          logo(0,-14,white);
        }else if(id==='montage'||id==='reporter'){
          box(-5,-19,11,6,deep);box(-5,-19,11,5,low);r(-3,-15,6,1,high);
        }else if(id==='operator'||id==='artist'||id==='makeup'){
          line(-4,-19,4,-12,deep,2);line(4,-19,-4,-12,deep,2);r(-5,-13,11,2,low);
        }else if(id==='sound')r(-5,-14,11,2,deep);
        return;
      }
      const m=avatar?0:1;
      g.save();g.translate(m,0);
      if(id==='player'){
        r(-1,-18,2,8,deep);r(0,-16,1,6,ice);
        r(-5,-12,10,1,low);
        line(-4,-19,-2,-14,night);line(2,-19,-2,-14,night);
        box(-5,-15,5,6,deep);r(-4,-14,3,4,white);r(-4,-14,3,1,gold);dot(-3,-12,denim);
        box(2,-17,4,4,white);r(4,-15,2,1,low);
      }else if(skirt||id==='producer'){
        r(-3,-19,7,6,cream);r(-2,-14,5,3,ice);
        for(const d of [-1,1]){
          line(d*4-1,-18,d-1,-11,low,2);
          line(d*4,-18,d,-13,high);
        }
        if(id==='producer'){
          r(-1,-18,3,2,'#dc511b');r(0,-16,1,4,gold);
          r(-4,-14,2,1,white);
        }else if(id==='editor'){
          box(-2,-18,5,3,deep);r(-1,-18,3,2,gold);
        }else{
          r(-2,-18,5,5,deep);r(-1,-16,3,3,cream);
          for(const d of [-1,1])dot(d*2,-17,white);
          dot(0,-16,white);dot(0,-14,gold);
        }
        r(-5,-11,11,2,ink);r(-1,-11,3,2,gold);dot(0,-11,lemon);
      }else if(id==='reporter'){
        r(0,-18,1,8,low);
        r(-4,-17,9,2,'#046680');r(-4,-18,9,2,aqua);r(-3,-16,2,4,'#0eb4b6');
        r(-2,-16,1,3,aqua);dot(1,-14,cream);dot(1,-12,cream);
      }else if(id==='montage'){
        box(-5,-19,10,4,deep);r(-4,-18,9,2,low);
        for(const x of [-2,2]){r(x,-17,1,4,white);dot(x,-14,accent);}
        r(-3,-12,7,1,low);
      }else if(id==='sound'||id==='operator'){
        r(-2,-19,5,9,night);r(-2,-18,5,2,denim);
        for(const x of [-5,3]){r(x,-15,3,4,deep);r(x,-15,3,1,high);dot(x+1,-14,gold);}
        if(id==='sound')for(let x=-2;x<=2;x++)r(x,-14+(x&1),1,(x&1)?1:3,aqua);
      }else{
        r(-5,-18,11,4,id==='artist'?navy[1]:deep);
        r(-3,-18,2,5,high);r(3,-18,2,5,high);
        r(-3,-15,8,5,cloth);r(-3,-15,8,1,high);
        r(-2,-13,6,3,low);dot(-2,-12,white);dot(2,-13,scarlet);dot(0,-11,aqua);
      }
      if(person==='show1'||person==='show0'){
        for(const d of [-1,1]){
          box(d*3-2,-19,5,4,ink);r(d*3-1,-18,3,2,fan?gold:scarlet);
          line(4*d,-15,2*d,-12,fan?gold:ice);
        }
        r(-1,-18,3,3,fan?aqua:gold);dot(-1,-18,white);dot(0,-13,lemon);
        if(fan){
          const x=-2*lean;
          for(let j=0;j<7;j++){
            const w=j+6,v=round(j*x/6);
            r(v-w,-11+j,2*w+1,2,ink);r(v-w+1,-11+j,2*w-1,1,j===6?gold:low);
            for(let k=-1;k<=1;k++)r(v+round(w*k*.64)-1,-11+j,3,1,j===6?lemon:cloth);
          }
          for(let j=0;j<4;j++)dot(x-7+5*j,-8+(f+j)%3,white);
        }
      }else if(person.startsWith('guest')||person.startsWith('presenter')){
        // Woven lapels and the visible top of the shirt sit above the studio table.
        if(!skirt){
          r(-2,-19,5,8,white);r(-1,-18,3,2,accent);r(0,-16,1,5,accent);
          r(-5,-16,3,1,cream);dot(-4,-17,white);
          for(const d of [-1,1])line(4*d,-19,2*d,-14,high);
        }
        switch(person){
          case 'guest0':r(-1,-18,3,5,'#ec643d');r(-1,-17,3,1,gold);r(-1,-14,3,1,gold);break;
          case 'guest1':r(-2,-18,5,7,teal[1]);r(-2,-16,5,1,ice);r(3,-15,3,1,cream);dot(4,-16,white);break;
          case 'guest2':line(-3,-18,0,-15,cream);line(3,-18,0,-15,cream);box(-1,-15,3,3,low);dot(0,-14,aqua);break;
          case 'guest3':box(-4,-18,4,4,ink);box(1,-18,4,4,ink);r(-3,-17,7,2,scarlet);dot(0,-17,gold);break;
          case 'guest4':box(-5,-16,5,5,deep);r(-3,-16,1,5,lemon);r(-5,-14,5,1,gold);dot(-3,-14,white);break;
          case 'guest5':r(-1,-18,3,6,teal[1]);r(-1,-15,3,1,aqua);r(3,-16,2,2,gold);break;
          case 'presenter0':r(-1,-18,3,6,night);line(-1,-14,1,-16,ice);r(-5,-16,3,1,gold);break;
          case 'presenter1':r(-1,-18,3,6,gold);r(-1,-16,3,1,lemon);r(3,-16,2,3,ice);break;
          case 'presenter2':r(-2,-18,5,7,'#3b3448');r(-3,-19,7,2,night);dot(-4,-16,gold);dot(4,-16,gold);break;
          case 'presenter3':r(-2,-18,5,6,cream);line(-2,-18,0,-15,low);line(2,-18,0,-15,low);box(-1,-15,3,3,gold);dot(0,-14,white);break;
        }
      }
      g.restore();
    }
    function logo(x,y,color){
      box(x-2,y-2,5,5,color);r(x,y,3,1,low);
    }
    // The near hand and its prop must overlap the face, the far one sits behind it.
    let nearHand;
    // The top hat follows a 16-frame outward arc and its brim stays in the raised hand.
    // Opposite colour capes sweep aside before the hat tip and fan flourish.
    function cape(){
      const gap=[0,0,1,3,7,10,14,18,22][Math.min(act,23-act,8)];
      const lining=fan?teal:berry;
      if(gap<22){
        for(const d of [-1,1]){
          for(let j=0;j<16;j++){
            const u=round(gap*(.76+j/48)),w=10+Math.floor(j/4)-round(gap/3);
            const x=d*(u+1),y=-21+j-round(gap*.42);
            const l=d<0?x-w:x;
            r(l,y,w+1,1,ink);
            r(l+1,y,w-1,1,j===14?gold:lining[1]);
            r(l+2,y,2,1,j===14?lemon:lining[2]);
            if(j%5===1)dot(l+w-2,y,lining[3]);
            dot(x,y,gold)
          }
        }
        if(gap<4){box(-2,-18,5,4,gold);r(-1,-17,3,2,aqua)}
      }else{
        const x=[-5,4,-3,6][f],y=[-13,-15,-9,-11][f];
        r(x-1,y,3,1,gold);r(x,y-1,1,3,white);
        dot(-x,-12,lemon);dot(x-2,-17,aqua)
      }
    }
    const arc=Math.min(beat,16-beat);
    const hatX=[0,0,0,0,5,12,18,23,24][arc], hatY=[-38,-38,-38,-40,-44,-46,-43,-39,-36][arc];
    function hat(x,y){
      box(x-8,y-10,17,11,ink);r(x-7,y-9,15,8,night);
      r(x-6,y-9,3,7,denim);r(x-6,y-9,1,6,ice);
      r(x-7,y-3,15,3,scarlet);r(x-7,y-3,15,1,gold);
      box(x-10,y,21,3,ink);r(x-8,y+1,17,1,navy[2]);dot(x-5,y-2,lemon);
    }
    function plumes(x,y,d){
      const swing=[-2,-1,0,2,2,0,-1,-2][beat%8];
      for(let j=0;j<5;j++){
        const u=x+d*(j*3+swing-2),v=y-13+Math.abs(j-2)*2;
        const col=j%2?pink:plum;
        line(x-1,y-1,u-2,v,deep,3);
        oval(u,v,3,5,deep);oval(u,v,2,4,col[2]);
        line(x,y,u,v-3,col[3]);r(u-d,v-3,2,2,white);
      }
      oval(x,y-1,2,2,gold);dot(x,y-2,lemon);
    }
    function arm(d){
      const hold=!avatar&&d===1&&(working||drink||eat||(!activity&&!back&&(item==='reporter'||item==='producer')));
      const swing=(back?-1:1)*round(step*(brisk?.88:steady?.45:.65));
      let x=hold?9+lean:d*8-swing*d;
      let y=hold?-14-armMove:(working?-12-armMove:-11+Math.min(swing*d,0));
      if(reading){
        x=d>0?[7,9,10,9][f]:-8;
        y=d>0?[-13,-15,-17,-14][f]:[-12,-13,-12,-12][f];
      }else if(show&&fan){
        const t=(beat+(d===1?4:0))%8;
        x=d*[14,17,19,19,18,17,16,14][t];y=[-30,-26,-21,-17,-14,-16,-20,-25][t];
        plumes(x,y,d);
      }else if(show){
        if(d>0){
          x=[12,13,11,10,12,15,16,16,16][arc];
          y=[-15,-24,-36,-38,-42,-44,-41,-37,-34][arc]
        }else{x=-14-f;y=[-16,-21,-22,-19][f]}
      }else if(dj){
        if(d<0){x=-12;y=[-27,-28,-26,-21][f]}
        else{x=[11,7,9,13][f];y=-10}
      }else if(cards||board){
        x=d<0?-9:[8,11,15,12][f];y=d<0?-11:[-11,-9,-8,-10][f];
      }else if(dance){
        const beat=(f+(d<0?2:0))%4;
        x=d*[14,14,12,13][beat];y=[-19,-26,-20,-14][beat];
      }else if(history){
        // The solo presenter holds the spine with one hand and gestures with the other.
        if(d<0){x=-9;y=(speaking?[-13,-14,-13,-12]:[-13,-13,-14,-13])[f]}
        else{
          x=(speaking?[11,15,16,13]:[9,11,13,10])[f];
          y=(speaking?[-14,-19,-25,-19]:[-12,-15,-17,-14])[f];
        }
      }else if(speaking){
        x=d>0?[10,13,16,14][f]:[-9,-10,-11,-10][f];
        y=d>0?[-13,-18,-22,-17][f]:[-12,-14,-13,-12][f];
      }else if(podcast){x=d*8;y=-12}
      else if(sleep){x=d*6;y=-11}
      else if(play){x=d*7;y=-13+f%2}
      else if(eat&&d===1){x=[11,8,6,9][f];y=[-14,-17,-20,-16][f]}
      else if(drink&&d===1){x=[11,14,13,12][f];y=[-15,-19,-22,-18][f]}
      else if(talk&&d===1){x=[10,13,14,12][f];y=[-13,-19,-17,-15][f]}
      line(d*6-3,-20,x-3,y-3,ink,6);
      line(d*6-2,-19,x-2,y-2,low,4);
      line(d*6-2,-19,x-2,y-3,cloth,3);
      r(d*6-2,-19,3,2,high);
      if(id==='artist'||id==='makeup'){
        line(d*6-2,-18,x-2,y-3,cream,3);
        r(x-2,y-4,4,1,id==='artist'?deep:blush);
      }
      r(x-2,y-2,4,2,deep);
      if(id==='player'||skirt)r(x-2,y-2,4,1,white);
      function hand(){
        if(history&&d<0)historyBook(x,y);
        else if(hold&&!reading)tool(x,y);
        box(x-2,y-1,5,5,ink);r(x-1,y,3,3,show?ice:skinMid);r(x-1,y,2,2,show?white:light);
      }
      if((hold||show&&!fan&&d===1||history&&d<0)&&!back)nearHand=hand;
      else hand();
    }
    function historyBook(x,y){
      box(x-8,y-7,17,9,ink);
      for(const d of [-1,1]){
        const left=x+(d<0?-7:1);
        r(left,y-6,7,7,teal[0]);r(left,y-6,7,6,jade[1]);
        r(left,y-7,7,2,cream);r(left,y-5,7,1,gold);
        r(left+2,y-3,3,1,lemon);dot(left+3,y-4,gold);
      }
      r(x,y-6,1,6,teal[0]);r(x+4,y-7,2,4,scarlet);dot(x+4,y-4,cream);
    }
    function tool(x,y){
      if(drink){
        // A sparkling, stemmed glass raised for a toast.
        r(x-1,y-6,3,7,ink);r(x,y-5,1,6,ice);
        box(x-4,y-11,9,8,ink);box(x-3,y-10,7,6,ice);
        r(x-3,y-9,7,3,'#ec9330');r(x-2,y-6,5,2,gold);
        r(x-2,y-9,1,4,lemon);r(x-3,y-10,7,1,white);
        dot(x+1,y-6-f%3,cream);dot(x+2,y-11-f,lemon);
        if(f===2){r(x+3,y-13,5,1,lemon);r(x+5,y-15,1,5,white)}
      }else if(eat){
        box(x-5,y-7,11,8,ink);r(x-4,y-5,9,5,'#c1612c');r(x-4,y-5,9,1,jade[2]);
        r(x-4,y-3,9,1,lemon);r(x-4,y-6,9,2,gold);r(x-3,y-7,7,1,gold);
        dot(x-2,y-6,cream);dot(x+1,y-6,cream);
      }else if(item==='calculator'){
        box(x-3,y-8,8,10,ink);r(x-2,y-7,6,2,aqua);
        for(let i=0;i<6;i++)r(x-2+i%3*2,y-4+(i>2?2:0),1,1,i===5?gold:white);
      }else if(item==='book'||item==='folder'){
        box(x-3,y-8,10,9,ink);r(x-2,y-7,8,7,item==='book'?berry[1]:gold);
        r(x-1,y-7,1,7,item==='book'?gold:'#bf651d');r(x,y-6,5,2,cream);
        if(item==='book')r(x+3,y-3,2,3,lemon);
      }else if(item==='laptop'){
        box(x-5,y-9,14,9,ink);r(x-4,y-8,12,7,denim);
        for(let i=0;i<4;i++)r(x-2+i*2,y-3-(f+i)%4,1,2+(f+i)%4,aqua);
        r(x-6,y,16,2,ink);r(x-5,y,14,1,ice);
      }else if(item==='phone'||item==='tablet'||item==='badge'){
        const w=item==='tablet'?9:6;
        box(x-2,y-9,w+2,11,ink);r(x-1,y-8,w,8,item==='badge'?cream:denim);
        box(x,y-7,4,4,item==='badge'?cobalt[2]:aqua);
        r(x,y-2,w-2,1,item==='badge'?denim:gold);
      }else if(item==='keys'){
        oval(x+2,y-5,3,3,ink);oval(x+2,y-5,2,2,ice);oval(x+2,y-5,1,1,night);
        line(x+4,y-4,x+7,y,ink,3);line(x+4,y-4,x+7,y,gold,2);r(x+5,y,3,2,gold);
      }else if(item==='lamp'){
        box(x-3,y-9,11,9,ink);r(x-2,y-8,9,7,'#ffb432');
        box(x-1,y-7,7,5,f===2?white:lemon);r(x,y-6,5,3,white);
        r(x+1,y-1,2,2,ink);r(x-1,y-10,7,1,denim);
      }else if(item==='slate'){
        box(x-3,y-6,12,8,ink);r(x-2,y-5,10,5,denim);
        for(let i=0;i<3;i++){
          const u=x-3+i*4,v=y-8-(f===2?i:0);
          r(u,v,4,3,ink);line(u+1,v+2,u+3,v,cream);
        }
        r(x,y-4,6,1,ice);r(x,y-2,3,1,white);
      }else if(item==='reporter'||item==='sound'){
        r(x,y-7,3,9,ink);r(x+1,y-6,1,8,denim);
        box(x-2,y-9,7,6,ink);r(x-1,y-8,5,3,denim);r(x,y-8,3,1,ice);
        r(x-1,y-5,5,3,'#0064df');r(x,y-4,3,1,white);
        if(live)r(x+3,y-7,2,2,scarlet);
      }else if(item==='operator'){
        box(x-4,y-8,10,9,ink);r(x-3,y-7,8,4,denim);
        r(x-2,y-6,3,2,night);dot(x+3,y-6,f===0?'#752e40':scarlet);
        r(x+5,y-6,4,5,ink);r(x+8,y-7,3,7,ink);
        r(x+9,y-6,1,5,ice);r(x,y-10,6,2,ink);r(x,y-9,2,3,ink);
      }else if(item==='artist'||item==='makeup'){
        line(x,y,x+4,y-6,ink,2);line(x+1,y-1,x+4,y-6,gold);
        oval(x+5,y-7,2,2,ink);oval(x+5,y-8,2,2,item==='artist'?scarlet:blush);
        r(x+4,y-9,2,1,cream);
      }else{
        const screen=item==='montage'||item==='player';
        box(x-2,y-7,8,10,ink);r(x-1,y-6,6,7,screen?denim:cream);
        r(x,y-5,4,1,screen?aqua:'#527194');r(x,y-3,3,1,screen?gold:ice);
        if(!screen)r(x,y-8,4,2,'#aa6c41');
        if(item==='script')line(x+2,y-1,x+6,y-5,gold,2);
      }
    }
    function pastime(){
      if(cards){
        // A three-card fan in one hand, sliding a chip off the stack with the other.
        const spread=[2,4,5,3][f];
        for(let i=-1;i<=1;i++){
          const x=-10+i*spread,y=-18+Math.abs(i)*2;
          box(x-3,y-1,8,10,ink);r(x-2,y,6,8,cream);
          const suit=i===0?night:scarlet;
          r(x-1,y+1,2,2,suit);r(x,y+3,2,3,suit);r(x-1,y+4,4,1,suit);
        }
        r(-11,-10,5,2,skinMid);r(-11,-10,3,1,light);
        for(let j=0;j<3;j++){
          const x=j<2?6:[7,12,16,16][f],y=j<2?-6-2*j:[-11,-10,-6,-6][f];
          box(x-3,y-1,8,4,ink);r(x-2,y,6,2,j?scarlet:gold);dot(x-1,y,white);dot(x+2,y,white);
        }
      }else if(board){
        box(-13,-11,25,9,ink);
        for(let j=0;j<3;j++)for(let i=0;i<6;i++)r(-12+4*i,-10+2*j,4,2,(i+j)%2?denim:cream);
        for(const [x,y,t] of [[-11,-10,scarlet],[-7,-6,scarlet],[6,-10,ice],[1,-7,aqua]]){
          box(x-1,y-2,5,4,ink);r(x,y-1,3,2,t);dot(x,y-1,white);
        }
        const x=[9,12,15,14][f],y=[-14,-21,-16,-11][f];
        box(x-4,y-4,9,9,ink);r(x-3,y-3,7,7,cream);r(x-3,y+3,7,1,gold);
        for(const [u,v] of [[-2,-2],[2,2],[0,0],[-2,2],[2,-2]].slice(0,[1,5,2,3][f]))dot(x+u,y+v,ink);
      }else if(dj){
        box(-17,-13,35,12,ink);r(-16,-12,33,8,denim);
        r(-16,-4,33,2,night);
        for(const d of [-1,1]){
          const x=d*10,y=-9;
          oval(x,y,6,4,d>0?aqua:pink[2]);oval(x,y,5,3,ink);r(x-1,y-1,3,2,gold);
          r(x+[-3,0,3,1][f],y+[-1,-2,0,2][f],2,1,white);
          for(let i=0;i<4;i++)r(x-5+i*3,-4,2,1,i===f?gold:aqua);
        }
        for(let i=0;i<3;i++)r(-3+i*2,-6-(i+f)%5,1,2+(i+f)%5,i===2?scarlet:aqua);
        box(5+f,-11,5,4,ink);r(6+f,-10,3,2,light);
      }else if(play&&!back){
        const y=-15+f%2;
        for(const d of [-1,1]){
          box(d*5-2,y,5,8,ink);
          r(d*5-1,y+2,3,5,'#7485b5');
        }
        box(-7,y-1,15,7,ink);box(-6,y,13,5,white);
        r(-5,y+2,4,1,night);r(-4,y+1,1,3,night);
        r(3,y+1,2,2,f%2?scarlet:gold);dot(2,y+3,'#0077ff');
        dot(0,y+1,teal[2]);
      }else if(sleep){
        box(-10,-13,22,10,ink);box(-9,-12,20,8,low);
        r(-8,-11,18,3,cloth);r(-7,-12,14,1,high);
        for(let i=-6;i<=6;i+=4){r(i,-11,2,6,deep);r(i,-10,2,1,accent)}
        r(-8,-6,18,1,cloth);r(-7,-5,16,1,high);
      }
    }
    function hairBehind(){
      if(cut==='reporter'){
        const wave=step>0?1:0;
        for(let i=3;i>=0;i--){
          const x=-8-i+wave,y=-34+i*3;
          oval(x,y,4,5,ink);oval(x,y,3,4,mid);r(x-2,y-1,2,3,lit);
        }
        r(-13,-34,5,2,aqua);
      }
      if(cut==='makeup'||cut==='editor'){
        for(const d of cut==='makeup'?[-1,1]:[-1]){
          const x=d*8;
          oval(x,-38,5,5,ink);oval(x,-38,4,4,mid);
          oval(x-1,-40,2,1,lit);r(x-2,-41,2,1,shine);
          r(x-3,-36,6,2,cut==='editor'?scarlet:cloth);
        }
      }
      if(cut==='host'||cut==='artist'){
        box(-11,-33,23,16,ink);box(-10,-31,21,13,mid);
        r(-8,-27,17,9,dark);r(-10,-25,2,5,lit);
      }
    }
    function eyes(){
      const glasses=['editor','copy','design','archive','fact','intern','guest0','guest3','presenter1'].includes(person);
      for(const d of [-1,1]){
        const x=d*4;
        if(!blink){
          r(x-1,0,3,4,ink);r(x-1,0,1,1,white);
          dot(x+1,3,id==='player'?'#38b9ea':'#986074');
          if(female)r(x+2*d,0,1,1,ink);
          r(x-1,-2,3,1,dark);
        }else r(x-1,2,3,1,ink);
        r(x-1+d,4,3,1,blush);
        if(glasses){
          const frame=person==='editor'?'#9b2743':person==='archive'?'#973e26':person==='guest0'?plum[0]:person==='guest3'?'#68402c':night;
          r(x-3,-1,7,1,frame);r(x-3,0,1,4,frame);r(x+3,0,1,4,frame);
          r(x-2,4,5,1,frame);dot(x-2,0,white);dot(x+3*d,-1,scarlet);
        }
      }
      if(glasses)r(0,0,1,1,night);
      if(['cut','plan','field','intern','copy','guest4'].includes(person))for(const d of [-1,1]){dot(d*3,4,shade);dot(d*5,5,shade);}
      dot(0,3,skinMid);
      if(['producer','operator','light','fact','guest1'].includes(person)){
        for(const d of [-1,1]){
          r(6*d-1,3,2,4,dark);r(5*d-1,5,3,3,mid);r(4*d-1,6,3,3,dark);
          r(2*d-1,5,3,2,dark);
        }
        r(-3,7,7,3,dark);r(-2,8,5,1,mid);r(-1,6,3,1,ink);dot(2,5,cream);
      }else{
        if(['sound','shoot','design','guest5'].includes(person)){r(-2,8,5,2,dark);r(-1,8,3,1,lit);}
        r(-1,6,3,1,female?'#b53e4a':'#853e40');
        if(!blink&&id!=='sound')dot(2,5,shade);
        if(['driver','coord','guest3','show1'].includes(person)){
          r(-4,5,9,1,mid);r(-3,4,7,1,dark);r(-5,5,2,2,dark);r(4,5,2,2,dark);
        }
      }
      if(person==='presenter2'){
        // A close beard with a broken, light cheek line and a short chin.
        for(const d of [-1,1]){
          line(7*d,3,4*d,7,mid,1);line(5*d,6,3*d,8,dark,1);
          r(d*2-1,5,3,1,mid);dot(d*5,5,mid);dot(d*4,7,lit);
        }
        r(-3,8,7,2,dark);r(-2,8,5,1,mid);r(-1,7,3,1,lit);
      }
      if((talk||live||speaking)&&f%2){r(-1,5,4,3,ink);r(-1,5,3,1,cream);r(0,7,2,1,scarlet)}
      if(podcast&&f===2){r(-2,6,5,2,ink);r(-1,6,3,1,white);dot(-3,5,shade);dot(3,5,shade);}
      if(dance||drink||show||dj){r(-2,5,5,2,ink);r(-1,5,3,1,cream);r(-1,7,3,1,scarlet)}
    }
    // Local to the eye line. Each fringe and crown has its own silhouette.
    function fringe(){
      switch(cut){
        case 'wave':
          oval(-3,-9,7,5,ink);oval(-3,-9,6,4,mid);
          line(-8,-9,-3,-12,lit,2);r(-5,-12,4,1,shine);
          line(2,-10,-4,-5,lit,3);r(-7,-6,5,2,lit);r(-6,-6,3,1,shine);
          r(-9,-5,2,7,dark);r(-9,-4,1,4,lit);line(4,-9,8,-4,mid,2);break;
        case 'part':
          line(-3,-8,6,-5,mid,3);line(-2,-10,6,-7,lit,2);r(-2,-9,4,1,shine);
          line(-4,-10,-7,-5,lit,2);line(-4,-9,-3,-6,dark);
          r(-9,-5,2,7,mid);r(8,-5,2,5,mid);break;
        case 'crop':
          r(-7,-8,15,3,lit);r(-6,-8,5,1,shine);
          for(let x=-7;x<8;x+=3){r(x,-6,2,2,mid);dot(x+1,-7,shine);}
          r(-9,-4,2,5,mid);r(-8,-5,1,4,lit);r(8,-4,2,4,mid);break;
        case 'player':
          line(-8,-2,-1,-9,dark,3);line(-8,-3,-1,-9,lit,2);
          line(2,-8,-3,-4,dark,3);line(2,-9,-3,-5,mid,3);
          line(3,-9,0,-6,lit,2);r(-6,-5,2,1,shine);r(-2,-8,2,1,shine);
          line(4,-8,8,-3,mid,3);r(7,-5,2,1,lit);
          r(-8,-2,2,4,dark);r(-6,-1,1,2,mid);break;
        case 'reporter':
          for(let i=0;i<4;i++){const x=-6+4*i,y=-5-(i%2);oval(x,y,3,3,dark);oval(x,y-1,3,3,lit);r(x-1,y-2,2,1,shine);}
          r(-9,-4,3,7,mid);r(-9,-2,1,4,lit);break;
        case 'editor': case 'host':
          line(3,-9,-6,-3,dark,3);line(2,-10,-6,-4,mid,3);
          line(1,-10,-7,-5,lit,3);line(-3,-8,-6,-6,shine);
          line(4,-8,8,-3,mid,2);r(5,-8,2,2,lit);
          r(-9,-4,2,7,lit);r(-9,-3,1,4,shine);
          if(cut==='host'){r(-10,1,2,8,lit);r(-10,5,1,4,shine);r(8,1,2,8,lit);}
          break;
        case 'producer':
          line(4,-8,-6,-5,lit,2);r(-8,-6,3,4,mid);
          r(-9,-3,2,8,mid);r(-6,-7,4,1,shine);
          r(6,-6,3,3,mid);r(7,-5,2,2,lit);break;
        case 'operator':
          r(-8,-5,2,8,dark);r(-7,-5,1,5,mid);break;
        case 'montage':
          for(let i=0;i<5;i++){
            const x=-7+i*4,y=-6+i%2;
            oval(x,y,3,3,dark);oval(x-1,y-1,2,2,mid);r(x-2,y-2,2,1,lit);
          }
          break;
        case 'artist':
          r(-8,-7,17,4,mid);r(-8,-6,17,2,lit);
          r(-8,-5,2,10,lit);r(-10,-1,1,8,shine);
          r(-4,-6,1,2,shine);r(-2,-6,3,1,shine);
          r(3,-4,1,2,skinMid);r(8,-5,2,10,lit);
          break;
        case 'makeup':
          for(let i=0;i<3;i++){oval(-6+i*6,-7,4,4,dark);oval(-6+i*6,-8,3,3,mid);}
          r(-9,-4,2,6,mid);r(-8,-2,1,2,lit);break;
        case 'sound':
          line(-6,-7,1,-2,dark,2);line(-6,-8,1,-3,lit,2);
          line(-5,-9,-1,-7,shine);line(-4,-9,5,-4,mid,2);r(6,-6,2,4,dark);
      }
    }
    function accessories(){
      if(!back){
        if(person==='presenter0'){line(2,-9,5,-11,lit,2);dot(5,-11,shine);}
        if(person==='presenter1'){line(5,-7,8,-4,silver[2]);r(-9,-5,2,3,silver[2]);dot(-8,-4,white);}
        if(person==='presenter3'){
          for(let i=0;i<3;i++){oval(-10,1+i*4,2,3,mid);r(-11,i*4,2,2,lit);}
          r(4,-8,5,1,lemon);r(6,-10,1,5,lemon);dot(6,-8,white);
          box(-10,5,3,4,gold);dot(-9,6,white);
        }
        if(person==='guest0'){line(-5,-10,-4,-7,shine);dot(-5,-10,lemon);}
        if(person==='guest1'){line(2,-10,5,-11,ginger[2],2);dot(4,-11,gold)}
        if(person==='guest2'){
          line(-4,-6,-2,-6,cream);line(-3,-7,-3,-5,cream);
          box(-11,5,4,5,gold);r(-10,6,2,3,aqua);dot(-10,6,cream);
        }
        if(person==='guest3'){line(-5,-4,1,-9,shine,2);r(5,-9,2,4,mid);r(7,-7,1,3,lit)}
        if(person==='guest4'){box(4,-9,5,5,gold);r(6,-10,1,7,lemon);r(3,-7,7,1,lemon);dot(6,-7,white)}
        if(person==='guest5'){line(-4,-6,0,-10,'#16d5d9',2);line(-4,-6,-2,-8,aqua)}
      }
      if(person==='show1'&&avatar)hat(0,-7);
      if(person==='show0'){
        r(-8,-6,17,2,gold);r(-8,-6,16,1,lemon);
        for(let j=0;j<3;j++){
          const x=-9+j*3,y=-11-j-(show?f%2:0);
          oval(x,y,2,4,deep);oval(x,y,1,3,j%2?aqua:pink[2]);dot(x,y-2,white)
        }
        box(-8,-8,5,5,gold);r(-7,-7,3,3,aqua);dot(-7,-7,white);
      }
      if((podcast&&!history)||dj){
        // Padded headband, brushed steel yokes, and two full-size isolating ear cups.
        box(-8,-15,17,5,ink);r(-6,-14,13,2,denim);r(-5,-14,10,1,ice);
        for(const d of [-1,1]){
          const x=d*12;
          line(d*7-1,-14,x-1,-8,ink,3);line(d*7,-13,x,-7,ice);
          r(x-1,-8,3,8,ink);r(x,-7,1,5,white);
          box(x-3,-4,7,11,ink);box(x-2,-3,5,9,denim);
          r(x-1,-3,3,1,ice);r(x-1,4,3,1,night);
          box(x-2,-1,5,5,night);box(x-1,0,3,3,speaking?gold:dj&&f%2?pink[2]:aqua);dot(x,1,white);
        }
        return;
      }
      if(!reading&&['operator','driver','artist','stage'].includes(person)){
        const cap=id==='operator',red=person==='driver'?low:cap?'#b02a3b':'#9e205d',pink=person==='driver'?cloth:cap?scarlet:'#fc4583';
        oval(cap?0:-1,-8,11,5,ink);
        oval(cap?0:-1,-8,10,4,red);oval(-3,-9,7,3,pink);
        r(-7,-11,5,1,cap?'#ff9b67':'#ffafae');
        if(cap){
          if(!back){
            r(-9,-5,22,2,ink);r(-8,-6,22,2,red);r(0,-6,13,1,pink);
            box(2,-11,5,5,cream);r(4,-9,3,1,red);
          }else{box(-4,-8,9,4,night);r(-5,-6,11,1,red);}
        }else{
          r(-2,-14,3,2,red);
          if(!back){box(-10,-8,4,4,gold);r(-9,-8,2,3,lemon);}
        }
      }
      if(person==='field'||person==='light'){
        const col=person==='field'?deep:'#bd4b2d', rim=person==='field'?cloth:gold;
        box(-8,-14,17,5,ink);box(-10,-12,21,5,ink);
        box(-7,-13,15,4,col);r(-9,-11,19,3,col);
        r(-9,-10,19,3,rim);r(-6,-10,3,1,lemon);
        if(!back){r(-6,-10,4,3,white);r(-5,-9,2,1,col);}
      }
      if(person==='stylist'||person==='plan'||person==='producer2'||person==='copy'){
        const x=person==='copy'?-8:7, y=person==='plan'?-8:-5;
        if(!back){
          if(person==='stylist'||person==='producer2'){
            box(x-4,y-2,4,5,deep);box(x+1,y-2,4,5,deep);
            r(x-3,y-1,2,3,accent);r(x+1,y-1,3,3,accent);r(x-1,y,3,2,cloth);
          }else if(person==='copy'){
            line(x-2,y+2,x+2,y-2,gold,2);dot(x+2,y-2,lemon);
          }else{
            for(const d of [-1,1]){box(x+2*d-1,y-1,3,3,cream);box(x-1,y+d*2-1,3,3,cream);}
            box(x-1,y-1,3,3,gold);
          }
        }
      }
      if(person==='anchor'&&!back){
        line(-8,-6,-8,0,shine);line(7,-7,9,-2,shine);
        r(-1,-10,5,1,lit);
      }
      if(person==='archive'&&!back){
        line(-10,-3,-9,-11,gold,2);dot(-9,-11,scarlet);
      }
      if(phones){
        r(-6,-12,13,2,ink);r(-5,-12,11,1,accent);
        for(const d of [-1,1]){
          line(d*6-1,-11,d*10-1,-6,ink,2);r(d*10-1,-6,2,7,ink);
          const x=d*10;
          box(x-3,-3,6,9,ink);box(x-2,-2,4,7,denim);
          r(x-1,-2,2,6,accent);r(x-2,-1,1,4,accent);r(x-1,0,1,2,white);
        }
      }
    }
    function head(){
      // Tilting the work pose doesn't change the soles or the pathing anchor.
      g.save();g.translate(lean,sleep?-27:podcast?-30+(speaking?[0,-1,0,0][f]:[0,0,1,-1][f]):play||eat?-29:-30);
      oval(0,0,11,10,ink);oval(0,-2,11,10,ink);
      oval(0,-1,10,10,dark);oval(0,-3,10,8,mid);
      oval(-2,-6,7,5,lit);r(-5,-10,5,1,shine);
      if(cut==='player'||cut==='producer'||cut==='host'){
        box(-7,-13,10,5,ink);box(-5,-12,9,4,lit);r(-5,-12,4,1,shine);
        if(cut==='player'){r(-3,-14,5,2,ink);r(-2,-13,3,1,lit);r(-9,-10,5,2,ink);}
      }
      if(cut==='montage')for(let i=0;i<5;i++){
        const x=-8+i*4,y=-7-Math.floor((4-Math.abs(x)/2)*.8);
        oval(x,y,3,4,ink);oval(x,y+1,3,4,mid);oval(x-1,y,2,2,lit);
      }
      if(!back){
        const off=avatar?0:1;
        oval(off,2,8,7,shade);oval(off,1,8,7,skinMid);oval(off,1,7,7,face);
        r(off-5,-2,10,4,face);
        r(off-2,-2,3,1,light);
        for(const d of [-1,1]){
          if(d===1&&off)continue;
          oval(d*9,3,2,3,ink);r(d*9-1,1,3,4,skinMid);r(d*9-1,2,2,2,blush);
        }
        g.save();g.translate(off,0);eyes();g.restore();
        fringe();
        if(cut==='host'||cut==='makeup'||cut==='editor'){
          r(-10,5,2,2,cut==='host'?white:gold);dot(-10,5,cream);
        }
      }else{
        oval(-1,-3,9,7,mid);oval(-2,-6,7,4,lit);
        r(-6,-8,3,1,shine);r(-2,-9,2,1,shine);
        if(cut==='host'||cut==='artist'){
          r(-9,-2,19,13,mid);r(-9,-2,16,11,lit);
          for(const x of [-7,-2,3]){r(x,0,2,5,shine);r(x+1,6,1,4,mid);}
        }else{
          for(let i=0;i<5;i++)r(-7+i*3,2,2,4+i%2,mid);
          if(cut==='player'){
            line(-7,1,-1,-4,lit,2);line(3,-1,7,-4,lit,2);
            r(-9,-5,3,2,lit);r(-6,-5,3,1,shine);
          }
          if(cut==='reporter'){
            oval(-5,1,5,5,dark);oval(-6,1,4,4,lit);r(-10,4,6,2,aqua);
          }
        }
      }
      if(typing){
        // A sliver of profile turned towards the monitor, with a cool screen rim.
        r(8,-3,2,8,skinMid);r(9,-2,2,6,face);r(10,-1,1,2,ink);
        r(11,1,1,2,light);r(9,4,2,1,blush);r(7,3,2,3,skinMid);
        r(7,3,1,2,light);line(6,-8,9,-5,shine);
        if(['editor','copy','design','archive','fact','intern','guest0','guest3','presenter1'].includes(person)){
          r(7,-1,5,1,ink);r(11,0,1,2,ice);
        }
      }
      accessories();
      g.restore();
    }
    // The host keeps the blue programme notes in his left hand, leaving the other hand free.
    function cueCards(){
      const x=-9+(moving?round(step*.45):0);
      const y=reading?[-12,-13,-12,-12][f]:speaking?[-13,-15,-14,-13][f]:podcast?-13:-11;
      box(x-6,y-8,11,8,ink);r(x-5,y-7,9,6,cream);r(x-5,y-7,6,1,gold);
      box(x-5,y-6,12,8,ink);r(x-4,y-5,10,6,'#176bec');
      r(x-4,y-5,10,1,ice);r(x+1,y-3,4,1,aqua);r(x+1,y-1,3,1,ice);
      box(x-3,y-4,4,4,white);r(x-1,y-2,2,1,teal[1]);
      box(x-3,y-1,5,4,ink);r(x-2,y,3,2,skinMid);r(x-2,y,2,1,light);
    }
    // The operator and the empty chair use the same local origin and upholstery.
    // The keyboard on an adjacent desk is centred about (+26,-36) in this view.
    function atDesk(occupied){
      const edge='#22223e',cushion='#465980',piping='#6582aa',panel='#3e4c78';
      oval(7,-3,13,5,'rgba(19,27,64,.28)');
      for(const [x,y] of [[12,-7],[-3,-4],[15,-4],[3,-1],[11,-1]]){
        line(5,-9,x-1,y-2,edge,2);line(6,-8,x,y-2,piping);
        box(x-2,y-2,5,4,edge);r(x-1,y-1,2,1,piping);
      }
      r(3,-15,6,9,edge);r(4,-13,4,6,panel);r(5,-12,1,5,ice);
      oval(6,-14,10,5,edge);oval(6,-16,10,5,edge);
      oval(6,-15,9,4,panel);oval(6,-16,9,4,piping);oval(6,-17,8,3,cushion);
      if(occupied){
        for(const [x,y] of [[12,-10],[17,-6]]){
          const pants=skirt?deep:denim;
          line(6,-20,x-3,y-12,ink,6);line(6,-19,x-2,y-11,pants,4);
          box(x-3,y-12,6,11,ink);r(x-2,y-11,4,8,skirt?skinMid:denim);
          r(x+1,y-10,1,6,skirt?face:'#526da5');
          box(x-3,y-4,9,5,ink);r(x-2,y-3,6,2,pants);r(x-1,y-1,5,1,skirt?high:ice);
        }
        // Elbows stay below the hands, alternating finger taps on two rows.
        function keyArm(far){
          const tap=(f+(far?2:0))%4;
          const x=(far?23:29)+[0,1,0,-1][tap];
          const y=(far?-37:-34)+[-1,0,1,0][tap];
          const ex=far?15:19,ey=far?-29:-25;
          const sx=far?7:12,sy=-27;
          for(const [n,col] of [[6,ink],[4,low],[2,cloth]]){
            const u=n/2;
            line(sx-u,sy-u,ex-u,ey-u,col,n);
            line(ex-u,ey-u,x-u-3,y-u+2,col,n);
          }
          line(ex-1,ey-2,x-4,y,high);
          line(x-5,y+1,x-3,y+3,deep,2);line(x-4,y+1,x-2,y+3,ice);
          box(x-3,y-2,7,5,ink);r(x-2,y-1,5,3,skinMid);r(x-2,y-1,4,2,light);
          r(x+1,y-2,2,2,face);dot(x+2,y,light);dot(x+1,y+1,shade);dot(x+3,y+1,light);
          if(tap===2)r(x+3,y+1,2,1,aqua);
        }
        keyArm(true);
        g.save();g.translate(8,-6);torso();g.restore();
        g.save();g.translate(9+(f===2?1:0),-7+(f===0?-1:0));
        hairBehind();head();g.restore();
        keyArm(false);
      }
      // A low angled backrest keeps the shoulders, sleeves and hair visible.
      line(-2,-18,0,-13,edge,3);line(4,-17,6,-13,edge,3);
      for(let x=-6;x<=7;x++){
        const j=x+6, y=-30+Math.floor(j/2), trim=j===0||j===13?2:0;
        r(x,y+trim,1,13-2*trim,edge);
        if(!trim){
          r(x,y+1,1,10,panel);r(x,y+1,1,2,piping);
          r(x,y+3,1,2,cushion);r(x,y+9,1,1,'#2b365c');
          if(j>2&&j<11)r(x,y+5,1,2,'#30324e');
        }
      }
      r(-5,-28,1,7,piping);r(-4,-28,1,1,ice);
    }
    if(typing||vacant){atDesk(typing);return c}
    if(!avatar)legs();
    g.translate(dance||show?lean:0,bob);
    hairBehind();
    if(!back)arm(1);
    torso();
    if(back)arm(1);
    arm(-1);
    if(show)cape();
    head();
    if(show&&!fan)hat(hatX,hatY);
    if(nearHand)nearHand();
    if(!avatar&&!back&&(reading||person==='presenter0'&&(moving||podcast||talk||!activity)))cueCards();
    pastime();
    return c;
  }
  function frame(id,back,moving,working,f,avatar=false,activity='',prop=''){
    if(!phases.includes(id))id='player';
    const key=id+':'+(+back)+(moving?'m':working?'w':avatar?'a':'i')+f+activity+':'+prop;
    const cache=demoRigs[id]||id.startsWith('guest')||id.startsWith('presenter')?demoSprites:sprites;
    let sprite=cache.get(key);
    if(!sprite){
      sprite=paint(id,back,moving,working,f,avatar,activity,prop);
      // Keep at most one full two-direction walk cycle per demo employee plus portraits.
      if(cache===demoSprites&&cache.size>=1024)cache.delete(cache.keys().next().value);
      cache.set(key,sprite);
    }
    return sprite;
  }
  // A station may reuse an actor ID for multiple guests in one day.
  function appearance(actor){
    if(typeof actor==='string')return actor;
    return phases.includes(actor?.look)?actor.look:actor?.id;
  }
  function draw(ctx,actor,x,y,t=0){
    const who=appearance(actor);
    const moving=!!actor.moving||actor.activity==='walk';
    const activity=moving?'':actor.activity||'';
    const onSet=(activity==='speaking'||activity==='podcast')&&/^(presenter|guest)/.test(who);
    const back=activity==='typing'||(actor.dy<0&&!onSet&&!['cabaret','dj','cards','board'].includes(activity));
    const working=!moving&&(activity?activity==='work'||activity==='live':!!actor.working);
    const prop=working&&activity?(actor.onCamera&&activity==='live'?'bulletin':actor.jobProp||tools[actor.team]||''):'';
    const index=Math.max(0,phases.indexOf(who));
    const phase=Math.max(0,t)+index*.237;
    const f=moving?Math.floor(phase*(index<10?12:10+index%5))%8:
      rates[activity]?Math.floor(phase*rates[activity])%(activity==='cabaret'?24:4):working?Math.floor(phase*6)%4:
      phase%3.6>3.48?2:phase%2.1>1.3?1:0;
    const s=frame(who,back,moving,working,f,false,activity,prop);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.translate(round(x),round(y));
    if(actor.dx<0)ctx.scale(-1,1);
    if(activity!=='typing'){
      ctx.fillStyle='rgba(25,27,64,.28)';
      ctx.fillRect(-5,-3,11,1);ctx.fillRect(-9,-2,19,1);ctx.fillRect(-11,-1,23,3);
      ctx.fillRect(-9,2,19,1);ctx.fillRect(-5,3,11,1);
    }
    ctx.drawImage(s,-s.width/2,4-s.height);
    // Occasional marks above heads stay readable even for mirrored sprites.
    if((activity==='sleep'||activity==='dance')&&phase%6<1.6){
      if(actor.dx<0)ctx.scale(-1,1);
      const u=actor.dx<0?-19:13,v=(activity==='sleep'?-35:-39)-Math.floor(phase%6*5);
      ctx.fillStyle=ink;
      ctx.fillRect(u-1,v-1,8,8);
      if(activity==='sleep'){
        ctx.fillStyle=ice;ctx.fillRect(u,v,6,1);ctx.fillRect(u,v+5,6,1);
        for(let i=1;i<5;i++)ctx.fillRect(u+4-i,v+i,2,1);
      }else{
        ctx.fillStyle=lemon;ctx.fillRect(u,v+4,4,2);ctx.fillRect(u+3,v,1,5);ctx.fillRect(u+3,v,3,2);
      }
    }
    ctx.restore();
  }
  function portrait(ctx,id,x,y,size){
    const s=frame(appearance(id),false,false,false,0,true);
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(s,7,2,30,30,x,y,size,size);
    ctx.restore();
  }
  function chair(ctx,x,y,dx=1){
    const s=frame('player',true,false,false,0,false,'vacant');
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.translate(round(x),round(y));if(dx<0)ctx.scale(-1,1);
    ctx.drawImage(s,-s.width/2,4-s.height);ctx.restore();
  }
  return {draw,portrait,chair};
})();
