// Island trees. Each sprite sits on the same origin as the original orchard.
// Palette entries run from the contact shadow to the sunlit edge.
window.FarmGroves=(()=>{
  'use strict';
  const palettes=[
    '17493d 237242 56ab31 9ada38 dcff76',
    '863365 d35a87 ff8ca7 ffbdc8 fff4de',
    '104c54 007e71 0fba89 6ee89e cfff87',
    '472858 713e9f 9160da c799fd fde1ff',
    '8c3d21 cc6225 ee9821 ffd13e fff798',
    '1c445e 286d88 5d96ba b0dcf3 fffeff',
    '912559 d9415a ff684d ff9f74 ffe2a6',
    '241446 462892 7050cb 9a91fb 7effff',
    '22482b 477428 83ab2b bfd64a f1fe9b',
    '213d49 286850 399c59 77d26e d3ec78',
    '254e96 398ce9 50c6ff 98eaff edffff',
    '325029 447b41 76ad48 b5d765 fbf899',
    '182f3a 225052 247766 55a48c b0dcb0',
    '741f36 ae2822 e34a15 ff841b ffc458',
    '104e4e 197765 0caa76 66dc79 bef785',
    '701f42 ab183b e93237 ff6740 ffb347',
    '8b410d d16e10 ffa00b ffdf1b fff789',
    '3b1a6f 7231b5 ae61e8 e797fc fff5fc',
    '20325d 215393 2086af 53c7dd bcffff',
    '851637 c82329 ff4335 ff8052 ffc381'
  ].map(row=>row.split(' ').map(color=>'#'+color));
  const bark='#572f39',wood='#974e32',light='#dd8d45',cream='#fff9ce',leaf='#468f3e';
  function paint(p,themeId,variant){
    const {rect,oval,line,poly}=p;
    const [dark,shade,mid,lit,shine]=palettes[themeId];
    const lean=[-4,2,5,-2][variant],top=[-55,-50,-53,-57][variant];
    let seed=21+1477*themeId+547*variant;
    const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296);};
    function sparkle(x,y,c){
      rect(x-2,y,5,1,c);rect(x,y-2,1,5,c);rect(x,y,1,1,cream);
    }
    function trunk(){
      const birch=themeId===4;
      oval(0,0,9,3,bark);
      for(const d of [-1,1]){
        line(-1,-8,d*8-2,-1,bark,3);line(0,-8,d*7,-1,wood,2);
        line(-2,-12,d*16-2,-31,bark,4);line(-1,-12,d*16-1,-31,wood,2);
      }
      line(-5,-1,lean-4,-35,bark,9);line(-4,-2,lean-3,-36,birch?'#edccb2':wood,6);
      line(-3,-2,lean-2,-35,birch?cream:light,2);
      for(let j=0;j<5;j++)rect(-4+rnd(5),-2-j*3,2+rnd(3),1,birch?bark:wood);
    }
    function tuft(x,y,w,h){
      oval(x,y,w,h,dark);oval(x,y-2,w-1,h-1,shade);
      oval(x-2,y-3,w-3,h-2,mid);oval(x-w/4,y-h/2,w/2,h/2,lit);
      for(let j=0;j<w*2;j++){
        const a=rnd(2*w)-w,b=rnd(2*h)-h;
        if((a*a)/(w*w)+(b*b)/(h*h)>.86)continue;
        const c=b+a*.5+rnd(6)-3;
        rect(x+a-1,y+b-1,2+rnd(3),1+rnd(2),c<-h*.8?shine:c<-h*.3?lit:c>h*.55?shade:mid);
      }
      rect(x-w/2,y-h,w/2,1,shine);
    }
    function canopy(){
      trunk();
      const blossom=themeId===1,willow=themeId===7,autumn=themeId===4,maple=themeId===13;
      const stretch=blossom?4:autumn?-5:0;
      for(const d of [-1,1]){
        const x=d*(15+stretch),y=-30+rnd(9)-4;
        tuft(x,y,12,10);tuft(x*.75+lean,y-11,12,11);
      }
      tuft(lean,top+5,13,11);tuft(1,-32,15,12);tuft(-6,-36,9,7);
      if(willow){
        for(let x=-23;x<25;x+=4){
          const end=-11-rnd(13),start=-35-rnd(8);
          line(x,start,x,end,shade,2);
          for(let y=start;y<end;y+=3)rect(x-1,y,2,2,rnd(4)?lit:shine);
          if(rnd(2))sparkle(x,end,shine);
        }
        oval(lean,top+6,6,6,cream);oval(lean+2,top+4,5,5,mid);
      }else if(blossom||autumn||maple){
        for(let j=0;j<21;j++){
          const x=rnd(40)-20,y=rnd(25)-48;
          if(blossom){sparkle(x,y,shine);rect(x,y,1,1,'#ed4d6e');}
          else{rect(x-1,y,4,2,lit);rect(x,y-2,1,5,shine);}
        }
        for(let i=0;i<8;i++)rect(rnd(44)-22,-rnd(8),3,1,i%2?mid:lit);
      }else{
        const apple=themeId===0;
        for(const [x,y] of [[-16,-28],[0,-24],[13,-39],[-8,-46],[18,-29],[4,-34]]){
          const u=x+rnd(5)-2;
          for(let j=0;j<(apple?1:3);j++){
            const a=u+j%2*4,b=y+Math.floor(j/2)*4;
            oval(a,b,apple?3:2,apple?3:2,apple?'#9f2724':'#701c60');
            oval(a,b-1,apple?2:1,apple?2:1,apple?'#f33824':'#ff3488');
            rect(a-1,b-2,1,1,cream);
          }
          rect(u-1,y-5,1,2,bark);rect(u,y-5,3,1,lit);
        }
      }
    }
    function conifer(){
      trunk();
      const snow=themeId===5;
      for(let j=0;j<4;j++){
        const y=-13-j*10,w=(snow?24:20)-j*3,x=lean*j/3;
        const jagged=[[x,y-19],[x-w,y],[x-w*.44,y-1],[x-w*.5,y+2],[x,y+5],[x+w*.48,y+2],[x+w*.4,y-1],[x+w,y]];
        poly(jagged,dark);
        poly([[x,y-19],[x-w+2,y-2],[x,y+2],[x+w-3,y-2]],shade);
        poly([[x,y-19],[x-w+4,y-3],[x-3,y],[x+5,y-6]],mid);
        for(let i=0;i<14;i++){
          const a=rnd(2*w-6)-w+3,b=y-4-Math.floor((1-Math.abs(a)/w)*rnd(9));
          line(x+a,b,x+a+(a<0?-3:3),b+3,a<0?lit:mid,2);
        }
        if(snow){
          for(let k=-2;k<=2;k++){
            const u=x+k*w*.32,v=y+Math.abs(k)-6;
            oval(u,v,w*.23,3,lit);oval(u-1,v-2,w*.22,2,shine);
          }
        }
      }
      if(snow)oval(lean,-60,3,3,shine);
    }
    function fan(){
      trunk();
      for(const i of [-3,3,-2,2,-1,1,0]){
        const a=i*.46,x=lean*.5,y=-14,h=39-Math.abs(i)*5+rnd(7);
        const point=(r,w)=>[x+Math.sin(a)*r+Math.cos(a)*w,y-Math.cos(a)*r+Math.sin(a)*w];
        poly([point(1,0),point(h*.66,-10),point(h,-5),point(h+3,0),point(h,5),point(h*.66,10)],dark);
        poly([point(4,0),point(h*.66,-8),point(h+1,0),point(h*.66,8)],mid);
        poly([point(8,0),point(h*.66,-7),point(h+1,0)],lit);
        line(...point(3,0),...point(h,0),shine);
        for(let j=0;j<4;j++)line(...point(h*.46+j*3,0),...point(h*.49+j*3,5),shade);
      }
      for(const [x,y] of [[-5,-16],[5,-16],[0,-13]]){
        oval(x,y,4,4,dark);oval(x,y-1,3,3,'#ec9324');rect(x-1,y-3,2,2,cream);
      }
    }
    function palm(){
      for(let i=0;i<9;i++){
        const x=lean*Math.sin(i*.27)*2,y=-i*5;
        oval(x,y,5,4,bark);oval(x,y-1,4,3,wood);rect(x-3,y-3,3,3,light);
      }
      const x=lean*1.6,y=-42;
      for(const d of [-1,1])for(const [w,h,bend] of [[15,-11,11],[25,-3,10],[21,12,13],[10,18,8]]){
        const u=x+w*d,v=y+h+rnd(4)-2;
        for(let j=0;j<=12;j++){
          const f=j/12,a=x+(u-x)*f,b=y+(v-y)*f-4*bend*f*(1-f);
          const z=2+(1-Math.abs(2*f-1))*(j%3?7:4);
          line(a,b,a+d*2,b+z,dark,2);line(a,b,a+d*2,b+z-2,j%2?mid:shade,2);
          rect(a,b-1,3,2,j<6?shine:lit);
        }
      }
      for(const i of [-1,1,0]){
        const u=x+i*5,v=y+4-Math.abs(i)*3;
        oval(u,v,4,4,bark);oval(u,v-1,3,3,wood);rect(u-2,v-3,3,2,light);
      }
    }
    function spires(){
      const lavender=themeId===3;
      for(const i of [-2,2,-1,1,0]){
        const x=i*9+lean*.6,y=top+Math.abs(i)*10+rnd(7)-4,w=lavender?7:10;
        line(i*4,0,x,y,dark,3);
        for(let j=0;j<4;j++){
          const a=x-i*j*.7,b=y+8+j*6;
          tuft(a,b,w-(j===0?2:0),7);
          if(lavender)for(let k=0;k<5;k++)rect(a+rnd(8)-5,b-rnd(9),2,3,rnd(2)?shine:lit);
        }
      }
    }
    function reeds(){
      for(const i of [-2,2,-1,1,0]){
        const x=i*4,u=i*9+lean,y=top+Math.abs(i)*9+rnd(7)-5;
        line(x-3,0,u-3,y,dark,6);line(x-2,0,u-2,y,mid,4);line(x-1,0,u-1,y,lit);
        for(let j=0;j<4;j++){
          const b=y+j*10,a=x+(u-x)*b/y;
          rect(a-3,b,7,3,shade);rect(a-3,b,6,1,shine);
          if(j%2)continue;
          for(const d of [-1,1]){
            const w=d*(7+rnd(6)),h=rnd(12)-4;
            poly([[a,b],[a+w*.6,b-4],[a+w,b+h],[a+w*.5,b+1]],shade);
            line(a,b-1,a+w*.65,b-3,lit,2);
          }
        }
      }
    }
    function branch(){
      const coral=themeId===6;
      function arm(x,y,u,v,r){
        line(x-r,y-r,u-r,v-r,dark,2*r);
        oval(u,v,r,r,dark);line(x-r+1,y-r,u-r+1,v-r,mid,2*r-2);
        line(x-r+1,y-1,u-r+1,v-1,lit,2);oval(u,v-1,r-1,r-1,lit);
        rect(u-r+1,v-r,3,2,shine);
        if(!coral)for(let i=v+3;i<y;i+=5)rect(u+r-2,i,2,1,shine);
      }
      arm(0,-4,lean,top,6);
      for(const d of [-1,1]){
        const y=-13-rnd(18),x=d*(15+rnd(5));
        arm(0,y,x,y-4,4);arm(x,y-4,x,y-20,5);
        if(coral){
          arm(x,y-11,x+d*9,y-19,3);arm(x+d*9,y-19,x+d*9,y-24,3);
          arm(lean,-35,lean+d*9,-43,3);arm(lean+d*9,-43,lean+d*8,top,3);
          for(let j=0;j<3;j++)oval(x-3+rnd(6),y-6-rnd(8),1,1,shine);
        }else{
          oval(x,y-26,4,3,'#ec2861');rect(x-2,y-29,3,3,'#ffb080');
        }
      }
      oval(0,0,8,2,shade);
    }
    function crystals(){
      for(const i of [-2,2,0,-1,1]){
        const x=i*11+lean,y=top+Math.abs(i)*(themeId===10?7:13)+rnd(7),u=i*6;
        const w=i===0?10:7,h=y+12;
        poly([[u-w,0],[x-w,h],[x,y],[x+w,h],[u+w,0]],dark);
        poly([[u-w+1,-2],[x-w+1,h],[x,y+2],[x+w-1,h],[u+w-1,-1]],shade);
        poly([[u-w+1,-2],[x-w+1,h],[x,y+1],[u,-3]],mid);
        poly([[x-w+1,h],[x,y+1],[x+w-1,h],[x-1,h+6]],lit);
        poly([[x-w+1,h],[x,y+1],[x-1,h+6]],shine);
        line(x-1,h+6,u-1,-4,lit,2);
        if(themeId===10)for(let k=0;k<3;k++){
          const v=h+9+k*3,a=x+(u-x)*(v-h)/-h;
          line(a-4,v,a+4,v-5,k===1?lit:shine);
        }
        if(i<=0)sparkle(x-4,h,cream);
      }
      for(let j=0;j<7;j++)oval(rnd(28)-14,-rnd(5),4,2,j%2?lit:mid);
    }
    function mushrooms(){
      for(const [x,y,w] of [[lean,top+20,23],[-16,-16,11],[15,-12,9]]){
        line(x-5,-7,x-5,y,bark,10);line(x-4,-6,x-4,y,'#eda578',8);
        line(x-3,-4,x-3,y,cream,4);oval(x,y+5,w,5,bark);oval(x,y+4,w-1,5,'#ffbf95');
        for(let k=-3;k<=3;k++)line(x,y+8,x+k*w/4,y+3,wood,1);
        for(let i=0;i<4;i++){
          const a=w-i*1.5,b=w*.86-i;
          for(let j=0;j<b;j++){
            const l=a*Math.sqrt(1-j*j/(b*b));
            rect(x-l,y+4-i*2-j,l*2,2,[dark,shade,mid,lit][i]);
          }
        }
        for(const [a,b] of [[-.67,-.23],[-.25,-.61],[.48,-.38],[.08,-.13]]){
          const u=x+a*w,v=y+b*w;
          oval(u,v,w*.14,w*.11,cream);rect(u-1,v-2,2,2,'#ffffff');
        }
      }
    }
    function flowers(){
      const sunflower=themeId===16;
      for(const i of [0,-1,1]){
        const x=lean+i*16,y=top+8+Math.abs(i)*18+rnd(7)-3,w=i===0?13:9;
        line(i*6-1,0,x-1,y,'#214738',4);line(i*6,0,x,y,leaf,2);
        for(const d of [-1,1]){
          const a=i*6,b=-5+(d<0?-5:0),u=a+d*(11+rnd(6)),v=b-10;
          poly([[a,b],[a+d*4,v],[u,v],[u-d*3,b-3]],'#255935');
          poly([[a,b],[a+d*4,v],[u,v]],'#84bd32');line(a,b,u,v,leaf,2);
        }
        const n=sunflower?15:6;
        for(let k=0;k<n;k++){
          const a=k*Math.PI*2/n,u=x+Math.sin(a)*w*.67,v=y+Math.cos(a)*w*.67,z=(sunflower?.32:.58)*w;
          oval(u,v,z+1,z+1,shade);oval(u,v-1,z,z,mid);oval(u-1,v-2,z-1,z-1,lit);rect(u-1,v-3,2,2,shine);
        }
        const size=w*(sunflower?.62:.41);
        oval(x,y,size,size,bark);oval(x-1,y-1,size-1,size-1,sunflower?wood:'#281d38');
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6;
          rect(x+Math.cos(a)*size*.7,y+Math.sin(a)*size*.7,1,2,sunflower?light:cream);
        }
      }
    }
    switch(themeId){
      case 2:palm();break;
      case 3:case 18:spires();break;
      case 5:case 12:conifer();break;
      case 6:case 11:branch();break;
      case 8:reeds();break;
      case 10:case 17:crystals();break;
      case 14:fan();break;
      case 15:mushrooms();break;
      case 16:case 19:flowers();break;
      default:canopy();
    }
  }
  return {paint};
})();
