// Три двора · resource tokens, compact workshops and island weather.
// Same integer pixel primitives and hit masks as the original homesteads.
window.FarmIndustryArt=(()=>{
  'use strict';
  const ink='#392435',wood='#663432',bark='#89402c',oak='#b55e30',board='#d68739',
    beam='#ffbd60',gold='#ffd744',cream='#fff0ae',snow='#fffce3',red='#da3642',
    green='#227650',leaf='#72c534',lime='#cff054',jade='#184757',teal='#169290',ice='#89f3dd',
    steel='#45516a',slate='#6d8392',silver='#a6c5c6',mist='#d8f4e3';
  function glint(p,x,y){
    p.rect(x-2,y,5,1,snow);p.rect(x,y-2,1,5,snow);
  }
  function heart(p,x,y,s=1){
    const row=(i,w,c)=>p.rect(x-Math.floor(w*s/2),y+i*s,w*s,s,c);
    for(const d of [-1,1]){
      p.rect(x+d*2*s-s,y-3*s,3*s,s,'#972838');
      p.rect(x+d*2*s-s,y-2*s,3*s,s,'#ff7461');
    }
    for(let i=0;i<6;i++)row(i-2,[9,9,9,7,5,3][i],'#972838');
    row(4,1,'#972838');
    for(let i=0;i<5;i++)row(i-1,[7,7,5,3,1][i],i<2?'#ff4944':red);
    p.rect(x-3*s,y-s,2*s,s,'#ffb576');
  }
  function gem(p,x,y,s,hue){
    const [rim,shade,core,light,flash]=hue;
    const face=(c,...a)=>p.poly(a.map(([u,v])=>[x+u*s,y+v*s]),c);
    face(rim,[-1,-.28],[-.54,-.84],[.54,-.84],[1,-.28],[0,1]);
    face(core,[-.88,-.25],[-.48,-.75],[.49,-.75],[.88,-.25],[0,.79]);
    face(shade,[.28,-.25],[.88,-.25],[0,.81]);
    face(light,[-.88,-.25],[-.48,-.74],[-.28,-.25]);
    face(light,[-.28,-.25],[.28,-.25],[0,.79]);
    face(flash,[-.28,-.25],[0,-.74],[.28,-.25]);
    p.line(x-s*.85,y-s*.25,x+s*.84,y-s*.25,snow);
  }
  const violet=['#4a2464','#7824a3','#cd3adb','#ff8bef','#fff2ff'];
  function ingot(p,x,y,w,h,pal){
    const [edge,a,b,c,d]=pal;
    p.poly([[x-w-1,y],[x,y-h-1],[x+w+1,y],[x+w+1,y+6],[x,y+h+7],[x-w-1,y+6]],edge);
    p.poly([[x-w,y],[x,y+5-h],[x,y+5+h],[x-w,y+5]],a);
    p.poly([[x+w,y],[x,y+5-h],[x,y+5+h],[x+w,y+5]],b);
    p.poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],c);
    p.line(x-w,y,x,y+h,d);
    p.line(x-w+1,y,x,y-h,d);
  }
  function flame(p,x,y,s){
    for(const [factor,c] of [[1,'#b52e31'],[.82,'#ff6125'],[.6,gold],[.38,snow]]){
      const z=s*factor;
      p.poly([[-1,-.6],[-.85,-1.7],[-.56,-1.17],[-.2,-2.36],[.48,-1.56],[.46,-1.17],[.8,-1.54],[1,-.64],[.58,-.06],[0,.1],[-.58,0]].map(([u,v])=>[x+u*z,y+v*z]),c);
    }
  }
  function goods(p,key){
    const {rect,oval,poly,line}=p;
    switch(key){
      case 'ore':
        poly([[-12,6],[-10,-4],[-5,-10],[3,-11],[10,-5],[13,5],[5,11],[-5,11]],ink);
        poly([[-11,5],[-9,-4],[-5,-9],[3,-10],[9,-4],[11,5],[5,9],[-5,10]],steel);
        poly([[-9,-4],[-5,-9],[3,-10],[9,-4],[0,-2]],silver);
        poly([[-11,5],[-9,-4],[0,-2],[-4,8]],slate);
        for(const [x,y] of [[-5,-2],[3,3],[2,-7],[-8,4]]){
          poly([[x-3,y],[x-2,y-2],[x+2,y-3],[x+3,y],[x,y+4],[x-2,y+2]],wood);
          rect(x-2,y-1,4,3,'#e67232');rect(x-1,y-2,2,2,'#ffd57f');
        }
        break;
      case 'clay':
        for(const [x,y] of [[-5,4],[5,6],[1,-3]]){
          oval(x,y,7,5,'#873038');oval(x,y-2,6,5,'#d85837');oval(x,y-4,5,3,'#ff965a');
          line(x-4,y-5,x,y-6,'#ffd287',2);line(x+1,y-3,x+4,y-4,'#c94b32');
        }
        break;
      case 'flax':
        for(const [x,y] of [[-8,-4],[0,-9],[8,-6]]){
          line(-x*.43,10,x,y,oak,2);line(-x*.43,10,x,y,cream);
          for(const [u,v] of [[0,-3],[-3,-1],[-2,2],[2,2],[3,-1]]){
            oval(x+u,y+v,2,2,'#32499b');oval(x+u,y+v-1,2,1,'#549df5');
          }
          oval(x,y,1,1,gold);
        }
        rect(-4,3,9,4,wood);rect(-4,3,9,2,red);rect(-3,3,4,1,'#ff9e7a');
        break;
      case 'herb':
        for(const [x,y,u] of [[2,-12,1],[-11,-8,-4],[12,-5,2],[-12,1,-2],[12,3,1]]){
          const a=Math.sign(x);
          poly([[0,8],[x*.5-5*a,y*.6],[x,y],[x*.85+3*a,y*.48],[0,9]],'#164d44');
          poly([[0,6],[x*.5-4*a,y*.6],[x,y],[x*.8+2*a,y*.48],[0,7]],green);
          poly([[0,6],[x*.5-4*a,y*.6],[x,y]],leaf);
          line(u,10,x*.84,y*.84,lime);
        }
        rect(-4,5,9,3,bark);rect(-4,5,9,1,beam);
        break;
      case 'honey':
        oval(0,7,9,4,bark);rect(-9,-5,19,13,bark);oval(0,-5,9,4,bark);
        rect(-8,-5,17,13,'#dc741e');oval(0,7,8,2,'#dc741e');rect(-8,-4,14,11,'#ffb013');
        rect(-8,-11,17,5,oak);rect(-7,-11,15,3,cream);rect(-7,-6,15,2,gold);
        for(const x of [-6,-1,4])rect(x,-11,3,3,red);
        oval(1,2,5,4,wood);oval(1,2,4,3,gold);rect(-1,-1,2,7,bark);
        oval(0,-1,2,2,snow);rect(-7,-3,2,6,snow);rect(-7,4,2,2,cream);
        break;
      case 'fish':
        poly([[-9,0],[-13,-7],[-5,-5],[-2,-10],[4,-9],[1,-6],[8,-5],[13,1],[9,5],[1,8],[-1,11],[-4,7],[-6,4],[-13,8]],jade);
        poly([[-10,-5],[-4,-3],[3,-6],[8,-4],[12,1],[2,6],[-5,3],[-11,5],[-7,0]],teal);
        poly([[-6,2],[0,2],[6,-1],[11,1],[8,4],[2,6]],snow);
        line(-5,-1,2,-4,ice,2);rect(-4,2,4,2,ice);oval(6,-1,2,2,snow);oval(7,-1,1,1,ink);
        break;
      case 'salt':
        for(const [x,y,h] of [[-4,4,11],[4,2,13],[7,7,9],[-8,9,6],[0,11,12]]){
          poly([[x-5,y],[x-5,y-h+3],[x,y-h-2],[x+5,y-h+2],[x+5,y],[x,y+2]],'#437398');
          poly([[x-4,y-1],[x-4,y-h+3],[x,y-h],[x+4,y-h+2],[x+4,y-1],[x,y+1]],'#9edde8');
          poly([[x-4,y-1],[x-4,y-h+3],[x,y-h],[x,y]],'#f6ffff');
        }
        glint(p,-9,-9);break;
      case 'resin':
        for(const [w,c] of [[9,wood],[8,'#ce5b19'],[6,'#ff9912'],[4,gold]]){
          oval(0,3,w,w,c);poly([[-w,3],[1,3-w*1.78],[w,3]],c);
        }
        line(-4,0,-5,3,snow,2);rect(2,6,3,1,cream);glint(p,8,-7);break;
      case 'gem':
        gem(p,.5,-1,13,violet);glint(p,-6,-8);glint(p,7,4);break;
      case 'plank':
        for(const y of [5,0,-5]){
          poly([[-12,y],[-8,y-6],[13,y-6],[13,y-1],[9,y+6],[-12,y+6]],wood);
          poly([[-11,y],[-7,y-5],[12,y-5],[8,y]],beam);
          rect(-11,y,19,4,board);rect(-11,y,19,1,cream);
          rect(-10,y+2,7,1,oak);rect(3,y+1,4,1,oak);line(-6,y-2,5,y-3,board);
        }
        break;
      case 'iron':
        ingot(p,0,-4,12,6,[ink,slate,steel,silver,mist]);glint(p,-6,-7);
        line(1,6,10,1,slate);line(2,3,10,-1,silver);break;
      case 'brick':
        for(const [x,y] of [[-5,0],[5,1],[0,-6]])ingot(p,x,y,7,4,[wood,'#da482f','#a03630','#ff7542','#ffbc6a']);
        break;
      case 'cloth':
        for(const [y,c,d,a] of [[5,'#a13144','#e75253','#ffcd88'],[-2,'#206b80','#42b3b0','#f1ffb7']]){
          rect(-9,y-5,18,11,ink);oval(8,y,5,5,ink);oval(-8,y,5,5,ink);
          rect(-9,y-4,18,9,c);oval(8,y,4,4,c);rect(-8,y-4,16,6,d);oval(8,y-1,4,3,d);
          for(const x of [3,6])rect(x,y-4,1,8,a);
          oval(-8,y,4,4,a);oval(-8,y,3,2,c);rect(-9,y,4,1,a);
        }
        break;
      case 'kit':
        rect(-6,-11,13,7,ink);rect(-4,-9,9,4,beam);
        rect(-12,-7,25,17,wood);rect(-10,-8,21,19,wood);rect(-10,-6,21,15,'#e1bd8e');
        rect(-10,-6,19,13,snow);rect(-11,-4,23,4,'#ffe7bc');rect(-11,-1,23,2,oak);
        for(const x of [-9,7])rect(x,-5,3,13,bark);
        oval(0,1,6,6,snow);heart(p,0,1);break;
      case 'tonic':
        oval(0,3,9,9,jade);rect(-4,-10,9,8,jade);rect(-3,-8,7,8,ice);
        rect(-5,-12,11,5,bark);rect(-4,-12,9,3,beam);rect(-5,-8,11,2,snow);
        oval(0,3,8,8,ice);oval(0,4,7,6,green);oval(-1,3,6,5,leaf);oval(0,0,6,2,lime);
        rect(-6,0,2,5,snow);rect(-4,-2,2,2,snow);oval(2,4,1,1,snow);
        rect(-5,-6,11,2,red);rect(4,-5,3,4,red);break;
      case 'ration':
        rect(-8,-10,14,13,wood);rect(-6,-10,10,2,beam);
        oval(-5,-1,6,8,bark);oval(-5,-2,5,7,board);
        for(const y of [-7,-4,-1])line(-8,y,-5,y+1,cream);
        oval(5,-2,6,6,'#9b3341');oval(4,-3,5,5,'#ff5543');oval(8,-9,3,2,green);rect(1,-6,2,2,snow);
        poly([[-12,-1],[13,-1],[10,11],[-9,11]],wood);
        for(const y of [1,4,7])rect(-11+y*.3,y,23-y*.6,2,beam);
        rect(-2,-1,5,11,red);rect(-1,-1,1,11,cream);break;
      case 'jewel':
        for(const [w,c] of [[5,bark],[3,gold],[1,cream]])for(let i=0;i<64;i++){
          const a=i*Math.PI/32,d=(w-1)/2;
          rect(8*Math.cos(a)-d,2+8*Math.sin(a)-d,w,w,c);
        }
        gem(p,0,-6,7,violet);glint(p,-7,-4);glint(p,6,8);break;
      case 'tools':
        line(-9,-10,7,6,steel,5);line(-9,-9,7,7,silver,3);
        oval(7,7,5,5,steel);oval(7,7,4,4,silver);rect(6,6,4,4,steel);
        line(-10,6,4,-8,wood,5);line(-9,6,4,-7,board,3);line(-9,6,4,-7,cream);
        line(-1,-11,7,-4,ink,6);line(0,-10,7,-4,slate,4);line(0,-10,7,-4,mist,2);break;
      case 'heart':heart(p,0,-1,2.7);rect(-7,-5,3,3,snow);break;
      case 'fire':flame(p,0,10,10);break;
      case 'flood':
        poly([[-12,8],[-7,-1],[-3,-8],[3,-11],[10,-8],[12,-3],[5,-5],[4,0],[9,2],[13,2],[13,10],[-12,10]],jade);
        poly([[-11,8],[-6,-1],[-2,-7],[3,-10],[9,-8],[11,-4],[5,-6],[3,0],[9,3],[12,3],[12,9],[-11,9]],'#189acc');
        for(const x of [-11,-3,5]){line(x,7,x+4,5,ice,2);line(x+4,5,x+6,7,ice);}
        oval(3,-8,4,2,snow);oval(7,-7,2,2,ice);rect(-6,-8,2,2,ice);break;
      case 'storm':
        for(const [x,y,r] of [[0,-6,6],[-8,-3,5],[7,-3,6]]){
          oval(x,y,r,r,steel);oval(x,y-1,r-1,r-1,slate);oval(x-1,y-3,r-2,r-3,silver);
        }
        rect(-9,-4,18,6,slate);rect(-9,1,18,2,steel);
        poly([[0,-3],[6,-3],[2,3],[6,3],[-3,13],[-1,6],[-6,6]],bark);
        poly([[1,-3],[5,-3],[1,4],[5,4],[-2,12],[0,5],[-5,5]],gold);
        for(const x of [-9,8])line(x+1,4,x-2,9,'#409cc1',2);break;
      case 'help':
        oval(0,0,12,12,wood);oval(0,-1,11,11,snow);oval(0,-1,7,7,bark);oval(0,0,6,6,teal);
        for(const d of [-1,1]){
          rect(-3,9*d-3,7,5,red);rect(9*d-2,-4,5,7,red);
        }
        heart(p,0,0);break;
      default:return false;
    }
    return true;
  }
  // A workshop fits one 64 × 32 diamond. Foundations and roof edges
  // follow the 2:1 projection so even a row of shops has a readable silhouette.
  const buildings=new Set(['mine','lodge','kiln','loom','shop','pharmacy','hospital','dam','tower','shelter']);
  function building(p,key){
    const {rect,poly,oval,line,tile}=p;
    const post=(x,y,n)=>{
      rect(x-2,y,5,n,wood);rect(x-1,y+1,3,n-2,oak);rect(x-1,y+1,1,n-2,beam);
      rect(x-2,y+n-5,5,2,ink);rect(x-1,y+n-5,1,1,cream);
    };
    const flag=(x,y,c)=>{
      rect(x,y,2,16,wood);oval(x,y,2,2,bark);rect(x-1,y-2,3,2,gold);
      poly([[x+2,y],[x+15,y+2],[x+11,y+5],[x+15,y+9],[x+2,y+7]],c);
      line(x+2,y,x+13,y+2,cream);
      rect(x+4,y+2,3,3,snow);
    };
    const log=(x,y)=>{
      line(x-3,y-3,x+4,y-7,bark,7);line(x-2,y-3,x+5,y-7,board,2);
      oval(x,y,4,4,wood);oval(x,y,3,3,beam);oval(x,y,1,1,oak);
    };
    const stones=(x,y,r)=>{
      for(let j=0;j<3;j++){
        oval(x,y,r,r,steel);oval(x-1,y-1,r-2,r-2,slate);oval(x-2,y-r+2,r-4,1,silver);
        x+=r;y-=r-2;r=Math.max(r-2,4);
      }
    };
    const lantern=(x,y)=>{
      rect(x-3,y-1,7,9,wood);rect(x-2,y,5,6,'#ff801b');rect(x-1,y+1,3,4,cream);
      rect(x-3,y-2,7,1,gold);
    };
    const garden=(x,y)=>{
      rect(x-6,y-3,13,7,wood);rect(x-5,y-2,11,5,board);rect(x-6,y-2,13,1,cream);
      for(let j=-1;j<2;j++){
        const a=x+j*4,b=y-4-Math.abs(j)*2;
        oval(a,b,3,3,green);oval(a-1,b-2,2,2,leaf);oval(a,b-2,2,2,j?cream:red);rect(a,b-2,1,1,gold);
      }
    };
    const base=(h,c,d)=>{
      for(const dir of [-1,1]){
        const a=20*dir;
        poly([[0,11],[a,1],[a,1-h],[0,11-h]],ink);
        poly([[0,8],[a,-2],[a,1-h],[0,11-h]],dir<0?c:d);
        for(let i=3;i<h-3;i+=4)line(0,9-i,a,-1-i,dir<0?board:bark);
        line(0,9,a,-1,dir<0?silver:slate,2);
      }
      post(-20,-h,h+2);post(0,10-h,h+1);post(20,-h,h+2);
    };
    // Two slopes of a shingled gable. The dark edge faces away from the sun.
    const roof=(h,ridge,c,d,light)=>{
      const x=-12,y=5-h-ridge;
      poly([[-24,-h],[x,y],[0,12-h]],board);
      for(const a of [-1,1]){
        const u=x+12*a,v=y+ridge+6*a,k=a<0?light:c;
        poly([[x,y],[x+24,y-12],[u+24,v-12],[u,v]],d);
        for(let i=0;i<5;i++){
          const j=i*2.4*a,b=i*(ridge+6*a)/5;
          for(let t=0;t<24;t+=6){
            const sx=x+j+t,sy=y+b-t/2;
            line(sx,sy,sx+3,sy-1.5,(i+t/6)%3===1&&a>0?d:k,3);
            line(sx,sy,sx+4,sy-2,a>0?light:cream);
          }
        }
        line(u,v,u+24,v-12,wood,3);line(u,v,u+24,v-12,c);
        line(x-1,y,u-1,v,wood,4);line(x-1,y,u-1,v,beam,2);
      }
      line(x,y,x+24,y-12,wood,4);line(x,y-1,x+24,y-13,light,2);
    };
    const door=(x,y)=>{
      rect(x-5,y-15,11,15,wood);rect(x-4,y-13,9,12,oak);
      for(const d of [-3,0,3])rect(x+d,y-13,1,11,board);
      rect(x+2,y-8,2,2,gold);rect(x-6,y-1,13,2,bark);rect(x-6,y-2,13,1,beam);
    };
    const windowpane=(x,y)=>{
      rect(x-5,y-5,11,11,bark);rect(x-4,y-4,9,9,jade);rect(x-3,y-2,7,6,teal);
      rect(x-3,y,7,3,ice);rect(x,y-4,1,8,beam);rect(x-4,y,9,1,beam);rect(x-6,y+5,13,2,beam);
    };
    if(key==='mine'||key==='shelter'){
      const bunker=key==='shelter';
      if(bunker){
        tile(0,-2,25,steel);oval(0,-10,21,17,steel);oval(-1,-12,20,16,green);oval(-2,-15,18,14,leaf);
        for(const [x,y] of [[4,-25],[13,-16],[-13,-21],[-8,-24],[9,-19]]){
          oval(x,y,6,4,green);oval(x,y-2,6,4,leaf);rect(x-3,y-5,5,1,lime);
          rect(x,y-3,2,2,snow);
        }
        rect(10,-34,5,16,bark);rect(10,-31,2,11,beam);rect(8,-35,9,4,steel);rect(8,-35,9,1,silver);
      }else{
        oval(5,-16,16,14,steel);oval(5,-17,14,12,slate);
        stones(-17,-6,8);stones(-10,-13,13);stones(10,-7,7);
        poly([[-9,-25],[-7,-37],[1,-28],[6,-36],[8,-21]],'#c85f37');
        line(-7,-37,-5,-26,beam,2);line(6,-35,5,-27,beam,2);
      }
      stones(-17,-1,6);stones(14,-1,5);
      rect(-14,-18,25,22,ink);post(-14,-20,24);post(9,-20,24);
      rect(-18,-24,31,7,wood);rect(-17,-23,29,4,board);rect(-17,-23,29,1,cream);
      for(const x of [-15,8])rect(x,-22,2,2,steel);
      if(bunker){
        for(let i=0;i<5;i++)rect(-11+4*i,-17,3,19,oak);
        for(const y of [-15,-2])rect(-11,y,19,2,slate);
        line(-9,-12,5,-2,beam,2);line(5,-12,-9,-2,beam,2);rect(-3,-8,4,4,steel);
        for(let i=0;i<3;i++){rect(-11-i,3+i*3,20,3,steel);rect(-11-i,3+i*3,20,1,silver);}
        lantern(12,-13);
      }else{
        lantern(-10,-16);
        for(let y=-2;y<10;y+=4)rect(-6-y*.8,y,16,2,oak);
        for(const x of [-4,5]){line(x,-5,x-12,11,steel,3);line(x,-5,x-12,11,silver);}
        for(const x of [5,14]){oval(x,8,3,3,ink);oval(x,8,1,1,silver);}
        for(const x of [4,10,15]){oval(x,-2,4,4,wood);oval(x,-3,3,3,'#e88432');rect(x,-6,2,2,gold);}
        poly([[-1,-3],[21,-3],[18,7],[2,7]],steel);rect(0,-2,20,2,silver);rect(3,2,14,2,slate);
      }
    }else if(key==='kiln'){
      oval(0,0,19,10,wood);
      for(let i=0;i<10;i++){
        const y=-3-i*4,r=19-Math.min(11,Math.max(0,i-3)*3);
        oval(0,y,r,7,wood);oval(-1,y-1,r-1,6,'#b84428');oval(-r*.34,y-1,r*.48,5,'#ee6d35');
        for(let x=-r+3+i%2*4;x<r-1;x+=8)rect(x,y+5-x*x*3/(r*r),1,3,wood);
      }
      oval(0,-40,11,5,wood);oval(0,-42,11,5,beam);oval(0,-42,8,3,ink);oval(0,-41,6,2,red);
      oval(-5,-6,11,12,wood);oval(-5,-6,9,10,beam);oval(-5,-5,7,9,ink);
      flame(p,-5,2,6);rect(-15,3,21,2,bark);rect(-15,3,21,1,beam);
      for(const [x,y] of [[10,6],[16,5],[12,0]])log(x,y);
    }else if(key==='dam'){
      tile(0,0,26,jade);tile(0,-1,25,teal);tile(-2,1,21,'#2fbfd5');
      for(const x of [-14,3,18]){
        post(x,-22-x/2,24);rect(x-3,-23-x/2,7,3,beam);
      }
      for(let i=0;i<5;i++){
        line(-15,4-i*4,18,-12-i*4,wood,4);line(-15,4-i*4,18,-12-i*4,board,2);
      }
      for(const x of [-10,-6,-2,6,10]){
        const y=-x/2;
        line(x,y-8,x+4,y+2,'#2186bd',4);line(x,y-8,x+2,y+2,ice,2);oval(x+3,y+3,4,1,snow);
      }
      for(const x of [-15,16]){post(x,-15-x*.5,19);rect(x-3,-18-x*.5,7,4,beam);}
      line(-16,-9,16,-25,wood,3);line(-16,-10,16,-26,cream,2);
      oval(1,-17,7,8,bark);oval(1,-17,5,6,board);oval(1,-17,4,5,wood);
      line(-4,-17,6,-17,beam);line(1,-23,1,-11,beam);oval(1,-17,2,2,gold);
      stones(-18,1,6);stones(16,-3,6);
    }else if(key==='tower'){
      for(const d of [-1,1]){
        post(12*d,-32,34);
        line(12*d,-27,0,6,wood,3);line(12*d,-27,0,6,beam);
        line(12*d,-2,0,-21,bark,3);line(12*d,-2,0,-21,board);
      }
      post(0,-26,34);
      tile(0,-27,18,wood);tile(0,-30,18,board);
      for(const d of [-1,1])post(12*d,-44,16);
      rect(-1,-44,3,6,wood);oval(0,-37,5,5,gold);oval(0,-33,7,2,oak);
      rect(-6,-34,13,2,gold);rect(-3,-39,2,4,snow);oval(0,-30,2,2,wood);
      for(const d of [-1,1]){
        poly([[0,-55],[d*18,-43],[0,-36]],d>0?'#ab2c34':red);
        for(let i=1;i<4;i++)line(d*i*4,-55+3*i,0,-55+i*5,d>0?red:'#ff8452');
        line(d*18,-43,0,-36,wood,3);line(d*18,-43,0,-36,beam);
        line(d*15,-29,0,-22,wood,3);line(d*15,-29,0,-22,beam);
      }
      flag(0,-64,red);lantern(-13,-16);
    }else{
      const pale=key==='pharmacy'||key==='hospital',h=pale?25:20;
      base(h,pale?snow:beam,pale?'#edc399':oak);
      door(-10,6);windowpane(10,6-h/2);
      if(key==='loom'){
        for(let j=0;j<8;j++){
          const x=j*6-24,c=j%2?'#b74980':cream;
          poly([[x,-17],[x+6,-17],[x*.65+4,-34],[x*.65,-34]],c);
          rect(x,-17,6,3,c);oval(x+3,-14,3,2,j%2?'#853360':beam);
        }
        rect(-16,-35,33,3,wood);rect(-16,-35,33,1,beam);
        rect(-17,-11,20,19,'#9b2b50');
        for(let i=0;i<5;i++){rect(-17,-10+4*i,20,1,cream);rect(-15+4*i,-9,2,15,'#ed6282');}
        post(-18,-15,24);post(4,-15,24);rect(-19,-13,25,3,oak);rect(-19,-13,25,1,beam);
      }else{
        const roofColors={
          hospital:[red,'#8e2934','#ff8761'],pharmacy:[teal,jade,ice],
          lodge:[board,bark,gold],shop:[slate,steel,silver]
        };
        roof(h,pale?16:13,...roofColors[key]);
        if(pale){
          oval(-10,-24,9,9,wood);oval(-10,-24,8,8,cream);
          if(key==='hospital'){
            heart(p,-10,-25,1.5);flag(9,-54,red);
          }else{
            oval(-10,-22,5,5,jade);oval(-10,-22,4,4,leaf);rect(-12,-29,5,5,green);
            rect(-13,-29,7,2,bark);rect(-13,-23,2,3,snow);
          }
          garden(13,2);garden(-19,3);
        }else if(key==='shop'){
          for(let i=0;i<12;i++){
            const a=i*Math.PI/6;rect(10+8*Math.cos(a)-1,-9+8*Math.sin(a)-1,3,3,steel);
          }
          oval(10,-9,8,8,steel);oval(10,-9,7,7,silver);oval(10,-9,3,3,slate);oval(10,-9,1,1,ink);
          for(const [x,y] of [[2,8],[10,6],[6,2]])log(x,y);
        }else{
          for(const x of [3,9,15]){
            const y=-10-(x-3)/2;
            line(x,y-5,x,y+7,wood);oval(x,y+3,3,6,x===9?bark:jade);oval(x-1,y+4,2,4,x===9?beam:ice);
            rect(x-1,y+5,1,1,ink);
          }
          lantern(-21,-11);garden(11,5);
        }
      }
    }
  }
  // Anchored to the island, not the viewport. No particles are stored in the save.
  function weather(c,event,t){
    const flood=event==='flood',fire=event==='fire';
    c.save();
    for(let i=0;i<76;i++){
      const n=i*283,phase=(n*.071+t*(fire?.54:flood?.88:1.55))%1;
      const u=n%632-316,v=(n%313/313-.5)*(398-Math.abs(u));
      const x=Math.round(u+(fire?Math.sin(i+t*5)*8:flood?0:-66)*(phase-.5));
      const y=Math.round(v+(fire?-88:flood?2:78)*(phase-.5));
      c.globalAlpha=Math.sin(phase*Math.PI)*.84;
      if(fire){
        c.fillStyle='#ff7528';c.fillRect(x-1,y,5,5);c.fillStyle=gold;c.fillRect(x,y-2,3,5);
      }else if(flood){
        const r=Math.round(14*phase);
        c.fillStyle='#219ede';c.fillRect(x-r,y,r*2+4,3);
        c.fillStyle=snow;c.fillRect(x-r,y,4,2);c.fillRect(x+r,y,4,2);
        c.fillStyle=ice;c.fillRect(x-6,y+2,12,2);
      }else{
        c.fillStyle=mist;
        for(let q=0;q<5;q++)c.fillRect(x-q*2,y+q*2,3,2);
      }
    }
    c.restore();
  }
  return {buildings,building,goods,weather};
})();
