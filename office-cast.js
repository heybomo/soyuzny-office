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
  const sprites=new Map(), phases=Object.keys(types), round=Math.round;
  function paint(person,back,moving,working,f,avatar){
    const c=document.createElement('canvas');
    c.width=44;c.height=52;
    const g=c.getContext('2d');
    g.translate(22,48);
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
    const [tone,hair,jacket,accent,id=person,cut=id,item=id]=types[person], [shade,skinMid,face,light,blush]=skin[tone],
      [dark,mid,lit,shine]=hair, [deep,low,cloth,high]=jacket,
      brisk=['intern','crew','field','stage','cut'].includes(person),
      steady=['anchor','driver','coord','copy','archive'].includes(person),
      female=['editor','host','artist','makeup','reporter'].includes(cut), step=moving?[0,2,3,2,0,-2,-3,-2][f]:0,
      bob=moving?(brisk?[-2,0,0,-1,-2,0,0,-1]:steady?[0,0,1,0,0,0,1,0]:[-1,0,0,-1,-1,0,0,-1])[f]:working?[0,0,1,0][f]:f===1?-1:0,
      blink=!moving&&!working&&f===2,lean=working&&f===2?1:0,
      skirt=id==='editor'||id==='host', phones=['montage','sound','cut','sound2','coord','shoot'].includes(person);
    const armMove=working?[0,1,3,1][f]:0;
    function legs(){
      const chino=id==='producer'||id==='operator';
      for(const side of [1,-1]){
        const phase=(f+(side===1?0:4))%8;
        const lift=moving?Math.max(0,[3,2,0,0,0,0,1,2][phase]-(steady?1:0)):0;
        const x=side*3+(back?-1:1)*round(step*side*.6);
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
      g.restore();
    }
    function logo(x,y,color){
      box(x-2,y-2,5,5,color);r(x,y,3,1,low);
    }
    // The near hand and its prop must overlap the face, the far one sits behind it.
    let nearHand;
    function arm(d){
      const hold=!avatar&&d===1&&(working||(!back&&(item==='reporter'||item==='producer')));
      const swing=(back?-1:1)*round(step*(brisk?.88:steady?.45:.65));
      const x=hold?9+lean:d*8-swing*d;
      const y=hold?-14-armMove:(working?-12-armMove:-11+Math.min(swing*d,0));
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
        if(hold)tool(x,y);
        box(x-2,y-1,5,5,ink);r(x-1,y,3,3,skinMid);r(x-1,y,2,2,light);
      }
      if(hold&&!back)nearHand=hand;
      else hand();
    }
    function tool(x,y){
      if(item==='keys'){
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
      const glasses=['editor','copy','design','archive','fact','intern'].includes(person);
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
          const frame=person==='editor'?'#9b2743':person==='archive'?'#973e26':night;
          r(x-3,-1,7,1,frame);r(x-3,0,1,4,frame);r(x+3,0,1,4,frame);
          r(x-2,4,5,1,frame);dot(x-2,0,white);dot(x+3*d,-1,scarlet);
        }
      }
      if(glasses)r(0,0,1,1,night);
      if(['cut','plan','field','intern','copy'].includes(person))for(const d of [-1,1]){dot(d*3,4,shade);dot(d*5,5,shade);}
      dot(0,3,skinMid);
      if(['producer','operator','light','fact'].includes(person)){
        for(const d of [-1,1]){
          r(6*d-1,3,2,4,dark);r(5*d-1,5,3,3,mid);r(4*d-1,6,3,3,dark);
          r(2*d-1,5,3,2,dark);
        }
        r(-3,7,7,3,dark);r(-2,8,5,1,mid);r(-1,6,3,1,ink);dot(2,5,cream);
      }else{
        if(['sound','shoot','design'].includes(person)){r(-2,8,5,2,dark);r(-1,8,3,1,lit);}
        r(-1,6,3,1,female?'#b53e4a':'#853e40');
        if(!blink&&id!=='sound')dot(2,5,shade);
        if(['driver','coord'].includes(person)){
          r(-4,5,9,1,mid);r(-3,4,7,1,dark);r(-5,5,2,2,dark);r(4,5,2,2,dark);
        }
      }
    }
    // Local to the eye line. Each fringe and crown has its own silhouette.
    function fringe(){
      switch(cut){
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
      if(['operator','driver','artist','stage'].includes(person)){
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
      g.save();g.translate(lean,-30);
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
      accessories();
      g.restore();
    }
    if(!avatar)legs();
    g.translate(0,bob);
    hairBehind();
    if(!back)arm(1);
    torso();
    if(back)arm(1);
    arm(-1);
    head();
    if(nearHand)nearHand();
    return c;
  }
  function frame(id,back,moving,working,f,avatar=false){
    if(!phases.includes(id))id='player';
    const key=id+':'+(+back)+(moving?'m':working?'w':avatar?'a':'i')+f;
    if(!sprites.has(key))sprites.set(key,paint(id,back,moving,working,f,avatar));
    return sprites.get(key);
  }
  function draw(ctx,actor,x,y,t=0){
    const moving=!!actor.moving, working=!moving&&!!actor.working, back=actor.dy<0;
    const index=Math.max(0,phases.indexOf(actor.id));
    const phase=Math.max(0,t)+index*.237;
    const f=moving?Math.floor(phase*(index<10?12:10+index%5))%8:working?Math.floor(phase*6)%4:
      phase%3.6>3.48?2:phase%2.1>1.3?1:0;
    const s=frame(actor.id,back,moving,working,f);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.translate(round(x),round(y));
    if(actor.dx<0)ctx.scale(-1,1);
    ctx.fillStyle='rgba(25,27,64,.28)';
    ctx.fillRect(-5,-3,11,1);ctx.fillRect(-9,-2,19,1);ctx.fillRect(-11,-1,23,3);
    ctx.fillRect(-9,2,19,1);ctx.fillRect(-5,3,11,1);
    ctx.drawImage(s,-22,-48);
    ctx.restore();
  }
  function portrait(ctx,id,x,y,size){
    const s=frame(id,false,false,false,0,true);
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.drawImage(s,7,2,30,30,x,y,size,size);
    ctx.restore();
  }
  return {draw,portrait};
})();
