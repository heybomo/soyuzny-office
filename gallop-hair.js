// All dimensions are local to the head joint. In the saddle this frame is
// independent of the forward lean of the torso and the angle of the reins.
window.GallopHair=(id,knight,head,kit,mounted)=>{
  'use strict';
  const {grid,solid,tube,bead}=kit;
  const {sin,cos,PI}=Math,tau=2*PI;
  const blonde=id==='rebizova',dark=id==='dudulina',bald=id==='gasilin';
  const long=blonde||dark;
  const skin=bald?[.86,.52,.36]:long?[.94,.63,.44]:[.83,.5,.34];
  const base=blonde?[.64,.405,.20]:dark?[.126,.077,.055]:[.29,.15,.075];
  const gold=[.96,.68,.32];

  // Sculpted helix curling around a recessed ear. The helmet has cheek
  // guards in the same space, so only model the parts seen under a cap.
  if(!knight)for(const s of [-1,1]){
    const rings=[[0,26,.54],[.39,28,.61],[.62,29,.77],[.78,31,.99],[.93,30,.97],[1,27,.73],[.78,24,.6]];
    grid(rings.length-1,mounted?8:16,(u,v,i)=>{
      const [r,a,k]=rings[i],t=tau*v,c=r*cos(t),w=r*sin(t);
      return solid(...head((a+c*1.6)*s,40-9.4*c,-1+4.8*w*(1+.24*c)-1.4*c),skin,k+.07*c);
    });
    if(bald){
      // The glass rims are in the face texture. Continue their hinges
      // along the temples with slender metal arms behind each ear.
      tube([[24.6,34,11,.65],[27.2,34,7,.64],[28,33,1,.54],
        [28,32,-4,.56],[27,36,-7,.67],[26,39,-7,.28]].map(([x,y,z,r])=>[...head(s*x,y,z),r]),
        [.59,.42,.29],mounted?4:7,.76);
    }
    if(dark&&!mounted){
      bead(...head(28*s,48,1),1.6,1.8,1.5,gold,.5,7);
      bead(...head(28*s,51,1.7),1.65,2.4,1.65,[1,.89,.73],.52,7);
    }
  }
  if(bald)return;

  // Section profiles run from beneath the band to the nape, then spread
  // over the cape. On the track long hair sweeps back above the shoulders.
  // Rows specify height, half-width, front and back depths.
  const crown=[[19,26,-2,-30],[24,28,-1,-34],[30,29,-1,-36],[38,28,-5,-35]];
  const rows=crown.concat(!long?
    [[45,26,-6,-32],[52,23,-7,-28],[58,19,-8,-22],[61,12,-10,-15]]:
    mounted?[[47,31,-7,-43],[54,33,-12,-56],[58,34,-23,-69],
      [59,35,-39,-84],[57,33,-58,-102],[59,29,-77,-116],[64,27,-99,-139],[65,24,-132,-133]]:
    [[48,31,-4,-38],[58,33,-5,-39],[66,36,-9,-45],[75,41,-14,-52],
      [84,44,-21,-57],[94,46,-28,-64],[106,45,-39,-67],[117,42,-47,-71],
      [128,40,-54,-73],[137,39,-61,-74],[145,36,-68,-69]]);
  grid(rows.length-1,mounted?36:66,(u,v,i)=>{
    const [y,a,f,b]=rows[i],t=v*tau;
    const drift=long?(blonde?1.8:1.2)*sin(11*u+sin(5*t))*u:0;
    const wave=16*t+1.25*sin(8*u+3*t),ripple=sin(wave)+.52*cos(2*wave+15*u);
    const relief=(long?1.1:.51)*ripple;
    const fringe=u**5*(7+5*cos(9*t)+4*sin(15*t));
    const x=(a+relief)*sin(t)+drift;
    const z=(f+b)/2+((f-b)/2+relief*(1-u**6))*cos(t);
    const edge=(long?1:.32)*fringe;
    const gloss=.85+.16*ripple+.12*sin(7*t+u*5)+.07*sin(31*t);
    return solid(...head(x,y+(mounted&&long?drift:-edge),z+(mounted&&long?edge:0)),base,gloss,dark?.18:.10);
  });

  // Tapered individual locks follow a transported frame. Tone changes are
  // continuous along each lock so highlights wrap as the model turns.
  function lock(path,s,strength,fine=false){
    // Smooth the curve around the cheek and shoulders without adding rings.
    const strand=path.map(([x,y,z,r],i)=>{
      if(!i||i===path.length-1)return [...head(s*x,y,z),r];
      const a=path[i-1],b=path[i+1];
      return [...head(s*(2*x+a[0]+b[0])/4,(2*y+a[1]+b[1])/4,(2*z+a[2]+b[2])/4),r];
    });
    const sections=mounted?6:fine?6:16;
    tube(strand,base,sections,.1,(x,y,z,k,i,v)=>{
      const q=i/(path.length-1),t=tau*v;
      const light=.98+.20*cos(t*7+q)+.17*sin(t*3)+.09*sin(3*tau*q+t);
      return solid(x,y,z,base,strength*(.22+k)*light,.14);
    });
  }
  for(const s of [-1,1]){
    if(!long){
      if(!knight){
        lock([[24,21,6,3],[26,27,6,3.8],[26,32,5,3],[26,36,5,2],[25,40,4,.2]],s,.93);
        lock([[26,21,-4,2.4],[27,27,-7,3.5],[26,31,-10,2.9],[25,37,-12,.2]],s,1.1);
      }
      continue;
    }
    // Under the helmet the front sweep starts behind the cheek plate.
    const root=knight?[[20,21,-16,3],[22,29,-20,5],[25,40,-19,6],[28,51,-13,7]]:
      [[24,21,5,3],[27,29,6,4.6],[29,40,5,5],[30,51,4,6]];
    if(mounted){
      for(let j=0;j<3;j++){
        const d=j*6;
        lock((j?[[22,26,-12-d*.5,4],[25,36,-13-d*.5,5]]:root).concat([[32,61-d*1.6,-7-d,7],[34,66-d*1.4,-24-d,8],[36,62-d,-45-d,7],
          [35,63-d,-70-d,6],[31,58-d,-91-d,5],[33,56-d,-109-d,4],[32,61-d,-120-d+7*s,.2]]),
          s,1.13-.1*j);
      }
      lock([[24,26,-13,3],[30,40,-14,5],[32,46,-22,5],[32,47,-46,6],[36,42,-61,5],
        [34,39,-75,4],[31,46,-92,3.8],[29,43,-110,2],[31,38,-124+5*s,.15]],s,1.3);
      continue;
    }
    const curl=blonde?4+s:1.7+s,fall=(blonde?9:0)+4*s;
    lock(root.concat([[32,60,8,7.5],[38,68,17,8],[41,76,27,8],[39,84,38,7.9],
      [39-curl,94,46,7.3],[37-curl,105,49,6.6],[36,114,49,5.6],
      [37+curl,125,47,4],[39+curl,135+fall+s*4,42,2.4],[35,143+fall+s*4,39,.2]]),s,1.09);
    lock([[23,21,-12,3],[26,31,-14,5],[30,42,-13,6],[31,54,-8,7.5],
      [35,64,-4,8],[43,72,8,8.4],[48,81,18,8.5],[49,91,27,7.6],
      [45,103,36,7],[45+curl,114,39,5],[47,125+fall,38,3],[41,135+fall+s,34,.2]],s,.88);
    lock([[19,22,-18,3],[23,33,-21,5],[26,45,-23,6],[29,56,-23,7],
      [36,65,-23,7],[43,77,-27,8],[47,85,-37,8],[46,97,-49,7.2],
      [46-curl,110,-55,6.5],[44,120,-58,5],[44+curl,131+fall,-62,3],[44,137+fall,-64,.1]],s,.96);
    lock([[30,51,knight?-6:5,3],[31,58,14,3.5],[34,66,23,3.4],[36,77,34,3],[33,85,42,2.9],
      [31-curl,95,49,2.5],[30-curl,104,50,2],[32,113,49,1.4],[33+curl,118+fall,48,.15]],s,1.15);
    lock([[23,24,-15,2],[27,33,-11,5],[31,42,-7,5.5],[32,50,-6,6],[36,61,1,7.2],
      [44,70,3,7],[49,77,6,6],[52,84,20,5],[52+curl,92,27,5],
      [54,104,35,3.7],[51,113+fall,33,1.8],[48,120+fall,35,.15]],s,.86);
    lock([[27,29,knight?-12:6,1],[32,45,knight?-9:9,1.1],[33,55,7,1.5],[37,62,14,1.6],
      [40,69,26,2],[44,77,34,2.4],[43,86,43,2.3],[42-curl,94,52,1.8],[41-curl,105,54,1.4],
      [40,115,53,.9],[42+curl,123+fall,50,.12]],s,1.26,true);
  }
};
