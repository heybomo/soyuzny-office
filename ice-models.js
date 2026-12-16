// Союз на льду. Coordinates in board-square units, front of the jersey at +Z.
const IceModels=(m,t,s)=>{
  const pawn=t==='p',white=!s;
  const shell=[white?'#f5fbff':'#11274d',.79];
  const cloth=[white?'#e7f5ff':'#122548',.32];
  const inset=[white?'#8aacc9':'#060e23',.48];
  const dark=['#080f21',.44],rubber=['#101925',.23],glass=['#08182b',.96];
  const accent=[white?'#008bd6':'#ff2a42',.68],tape=[white?'#005497':'#ab1028',.36];
  const frost=['#bdfbff',.85],chrome=['#5fcee8',.89],steel=['#6289a5',.78];
  const red=['#e81c30',.65],snow=['#fff9e6',.53],light=['#f5ffff',.95];
  const pi=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs;
  const both=fn=>{fn(-1);fn(1);};
  const edge=(mat,a,b,r,n=8)=>m.rod(mat,...a,...b,r,r,n);
  const line=(mat,path,r,n=8)=>path.slice(1).forEach((p,i)=>edge(mat,path[i],p,r,n));
  const stud=(mat,p,r)=>m.ball(mat,...p,r,r,r,8);
  const diff=(a,b)=>a.map((v,i)=>v-b[i]);
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  // Sweep a patch around the helmet. Shared vertex normals keep the glass
  // reflection smooth over the curved face and across the side of the mask.
  function patch(mat,point,from,to,columns,rows=1){
    const vert=(a,h)=>{
      const du=diff(point(a+.0001,h),point(a-.0001,h));
      const dv=diff(point(a,h+.0001),point(a,h-.0001));
      const raw=cross(du,dv),length=Math.hypot(...raw)||1;
      return [point(a,h),raw.map(v=>v/length)];
    };
    const col=a=>Array.from({length:rows+1},(_,i)=>vert(a,i/rows));
    let l=col(from);
    for(let i=1;i<=columns;i++){
      const r=col(from+(to-from)*i/columns);
      for(let j=0;j<rows;j++){
        const [a,na]=l[j],[b,nb]=r[j],[c,nc]=r[j+1],[d,nd]=l[j+1];
        m.tri(mat,a,b,c,na,nb,nc);m.tri(mat,a,c,d,na,nc,nd);
      }
      l=r;
    }
  }
  // Closed elliptical shells with an optional lateral offset for the knight.
  function loft(mat,profile,segments=22){
    const pos=(i,a)=>{
      const [y,rx,rz,x=0,z=0]=profile[i];
      return [x+sin(a)*rx,y,z+cos(a)*rz];
    };
    const n=profile.length-1;
    const col=a=>profile.map(([y,rx,rz],i)=>{
      const v=diff(pos(Math.min(n,i+1),a),pos(Math.max(0,i-1),a));
      const normal=cross([cos(a)*rx,0,-sin(a)*rz],v);
      return [pos(i,a),normal.map(u=>u/(Math.hypot(...normal)||1))];
    });
    const center=i=>[profile[i][3]||0,profile[i][0],profile[i][4]||0];
    let l=col(0);
    for(let k=1;k<=segments;k++){
      const r=col(k*2*pi/segments);
      for(let j=0;j<n;j++){
        const [a,na]=l[j],[b,nb]=r[j],[c,nc]=r[j+1],[d,nd]=l[j+1];
        const band=profile[j][5]||mat;
        m.tri(band,a,b,c,na,nb,nc);m.tri(band,a,c,d,na,nc,nd);
      }
      m.tri(mat,center(0),r[0][0],l[0][0]);
      m.tri(mat,center(n),l[n][0],r[n][0]);
      l=r;
    }
  }
  // A black vulcanised puck with a narrow metal edge and enamel club pin.
  const R=pawn?.285:t==='r'?.329:.313;
  m.lathe(rubber,[[.001,R-.038],[.008,R-.014],[.025,R],[.113,R],[.137,R-.012],[.147,R-.029]],28);
  m.lathe(steel,[[.022,R+.001],[.032,R+.002]],28);
  m.lathe(accent,[[.109,R+.002],[.123,R-.003]],28);
  m.lathe(dark,[[.142,R-.024],[.157,R-.043]],28);
  for(let i=1;i<20;i++)m.turn(i*pi/10,()=>{
    m.box('#314157',0,.071,R,.012,.048,.004,0,0,0,-.23);
  });
  const badge=.081;
  edge(dark,[0,badge,R-.011],[0,badge,R+.013],.077,22);
  edge(red,[0,badge,R+.012],[0,badge,R+.025],.068,22);
  const arc=[];
  for(let i=0;i<=15;i++){
    const a=.17+(2*pi-.34)*i/15;
    arc.push([cos(a)*.052,badge+sin(a)*.052]);
  }
  for(let i=15;i>=0;i--){
    const a=.38+(2*pi-.76)*i/15;
    arc.push([cos(a)*.021,badge+sin(a)*.021]);
  }
  m.prism(snow,arc,R+.027,.009);

  if(t==='r'){
    // Double-sided goal tower. The lattice sits in front of the body and
    // behind the tubular red posts, with a second goal on the far side.
    m.lathe(cloth,[[.14,.244],[.195,.25],[.446,.236],[.514,.269],[.537,.272]],24);
    m.lathe(inset,[[.513,.279],[.545,.309],[.556,.31]],24);
    m.lathe(shell,[[.551,.302],[.575,.317],[.651,.317],[.677,.303]],24);
    m.lathe(dark,[[.673,.222],[.681,.224]],24);
    m.lathe(accent,[[.565,.317],[.586,.32]],24);
    for(let i=0;i<8;i++)m.turn(i*pi/4,()=>{
      m.box(shell,0,.717,.247,.135,.145,.12,.014);
      m.box(inset,0,.709,.307,.08,.019,.005);
    });
    for(const angle of [0,pi])m.turn(angle,()=>{
      const front=(x,h)=>[x*(.233+.04*h),.164+.35*h,.269-.06*x*x-h*.012];
      for(const d of [-1,1]){
        for(let i=-4;i<=4;i++){
          const x=i*.49,start=Math.max(0,(-1-d*x)/1.44),end=Math.min(1,(1-d*x)/1.44);
          if(end-start<.05)continue;
          const grid=[];
          for(let k=0;k<=3;k++){
            const h=start+(end-start)*k/3;
            const p=front(x+d*h*1.44,h);p[2]+=d*.005;
            grid.push(p);
          }
          line(white?accent:chrome,grid,.008,5);
        }
      }
      both(d=>{
        edge(red,front(d,0),front(d,1),.027,10);
        stud(red,front(d,1),.027);
      });
      for(const h of [0,1]){
        const rail=Array.from({length:9},(_,i)=>front(i/4-1,h));
        line(h?red:steel,rail,h?.026:.014);
      }
    });
    return;
  }

  if(t==='n'){
    // Horse-shaped goalie with a swept mane, bridle and metal nose cage.
    const outline=[[-.236,.151],[-.211,.245],[-.079,.407],[-.076,.465],
      [-.222,.361],[-.308,.384],[-.335,.463],[-.221,.634],[-.126,.707],
      [.018,.725],[.126,.649],[.19,.522],[.234,.324],[.267,.151]];
    m.prism(accent,[[.015,.716],[.112,.728],[.211,.671],[.304,.535],[.224,.569],
      [.34,.364],[.243,.405],[.301,.182],[.115,.186],[.019,.499]],0,.153,.009);
    m.prism(shell,outline,0,.236,.024);
    loft(cloth,[[.135,.24,.207,.007],[.197,.236,.203,.015],[.251,.193,.162,.042],
      [.38,.117,.127,.096]],20);
    loft(accent,[[.182,.243,.208,.013],[.212,.233,.202,.021]],20);
    m.ball(shell,-.237,.461,0,.108,.103,.119,14);
    both(d=>{
      // Ears are genuinely separated in depth, visible from high camera angles.
      const x=d>0?-.035:-.173;
      m.prism(shell,[[x-.049,.714],[x-.025,.857],[x+.037,.79],[x+.048,.723]],d*.061,.058,.007);
      m.prism(tape,[[x-.027,.751],[x-.017,.824],[x+.019,.763]],d*.092,.009);
    });
    loft(shell,[[.618,.224,.165,-.078],[.652,.235,.17,-.078],[.711,.199,.156,-.077],
      [.76,.132,.11,-.071],[.774,.058,.06,-.07]],24);
    loft(accent,[[.611,.238,.174,-.079],[.648,.238,.176,-.079]],24);
    loft(dark,[[.596,.232,.17,-.079],[.612,.241,.179,-.079]],24);
    both(d=>{
      const rail=(x,y,z)=>[x,y,z*d];
      m.ball(inset,-.022,.522,.119*d,.079,.077,.034,12);
      m.ball(accent,-.022,.522,.15*d,.05,.05,.011,10);
      line(accent,[rail(.041,.61,.151),rail(.098,.504,.124),rail(.133,.318,.142)],.022);
      m.ball(dark,-.164,.555,.12*d,.046,.039,.017,12);
      m.ball(frost,-.177,.558,.134*d,.024,.021,.009,10);
      m.ball(dark,-.29,.463,.101*d,.021,.015,.013,8);
      const cage=[rail(-.265,.604,.137),rail(-.339,.391,.128),rail(-.122,.336,.143),rail(-.024,.513,.154)];
      line(chrome,cage,.012);
      for(const p of cage)stud(frost,p,.014);
      line(chrome,[rail(-.31,.497,.136),rail(-.078,.425,.153)],.009);
      edge(chrome,rail(-.195,.376,.151),rail(-.22,.466,.144),.009);
      edge(steel,rail(-.319,.486,.133),rail(-.319,.486,0),.009);
    });
    return;
  }

  const w=pawn?.844:1;
  const chin=pawn?.325:.399;
  // The royal line carries two tapered hockey sticks with wrapped handles.
  if(!pawn)both(d=>{
    const stick=u=>[d*(.215+.116*u),.213+.663*u,-.095+.056*u];
    m.rod(chrome,...stick(0),...stick(1),.025,.022,10);
    edge(accent,stick(.805),stick(.991),.024);
    for(const h of [.822,.887,.952])edge(frost,stick(h),stick(h+.019),.025);
    stud(steel,stick(1),.024);
  });
  const J=(u,rx,rz)=>[.142+(chin-.104)*u,w*rx,w*rz];
  loft(cloth,[J(0,.301,.212),J(.17,.305,.217),J(.49,.298,.212),
    J(.714,.259,.18),J(.92,.17,.15),J(1,.123,.119)],24);
  loft(accent,[J(.04,.305,.217),J(.12,.308,.22)],24);
  // Cut panels are built on the surface of the jersey rather than on a flat billboard.
  const torso=(a,h,offset)=>{
    const k=Math.max(0,h-.49),j=J(h,.3-.229*k,.216-.14*k);
    return [sin(a)*(j[1]+offset),j[0],cos(a)*(j[2]+offset)];
  };
  for(const yaw of [0,pi])m.turn(yaw,()=>{
    patch(tape,(a,h)=>torso(a,.23+.52*abs(a)+.21*h,.006),-.864,.864,20,2);
    patch(accent,(a,h)=>torso(a,.258+.52*abs(a)+.15*h,.01),-.864,.864,20,2);
    patch(white?dark:frost,(a,h)=>torso(a,.455+.52*abs(a)+.036*h,.016),-.684,.684,16);
  });
  both(d=>{
    const padX=.221*w,padY=chin-.124*w;
    // One continuous shoulder with contrasting inset rings at shared vertices.
    const pad=(h,r,mat)=>[padY+h*w,r*.103*w,r*.155*w,padX*d,0,mat];
    loft(cloth,[pad(-.10,.19,shell),pad(-.083,.56,shell),pad(-.05,.86,shell),
      pad(-.012,.98,shell),pad(.014,1,accent),pad(.046,.963,accent),
      pad(.058,.921,cloth),pad(.092,.705,cloth),pad(.116,.392,cloth),pad(.124,.12,cloth)],18);
    const seam=[d*.204*w,.179,.168*w];
    edge(inset,seam,[.193*w*d,padY+.03,.164*w],.009);
  });
  m.lathe(dark,[[chin-.016,.15*w],[chin+.025,.154*w],[chin+.056,.128*w]],20);

  // The smoked lens projects past the shell and wraps around both temples.
  const Y=h=>chin+h*w;
  const helmet=(mat,profile)=>loft(mat,profile.map(([h,x,z,d=0])=>[Y(h),x*w,z*w,0,d*w]),26);
  helmet(shell,[[0,.095,.102,.031],[.025,.147,.152,.025],[.085,.185,.189,.022],
    [.164,.206,.195,.016],[.249,.217,.202,.009],[.307,.215,.203,.003],
    [.364,.19,.181],[.414,.153,.147],[.446,.089,.092],[.455,.029,.03]]);
  const lens=(a,h,dr=0)=>{
    const bottom=.042+.072*abs(a)/1.31,r=.174+.049*h+.021*sin(h*pi);
    return [sin(a)*w*(r+dr),Y(bottom+(.246-bottom)*h),w*(.049-.03*h+cos(a)*(r+dr))];
  };
  patch(glass,(a,h)=>lens(a,h,.012),-1.31,1.31,24,5);
  patch('#23507a',(a,h)=>lens(a,.072+.145*h,.014),-1.30,1.30,24);
  patch(steel,(a,h)=>lens(a,.034*h,.016),-1.305,1.305,24);
  both(d=>{
    const glint=(a,h)=>lens(a,.548+.069*abs(a)+.145*h,.019);
    const limits=d<0?[-.82,-.093]:[.093,.82];
    patch(frost,glint,...limits,9);
    patch(chrome,(a,h)=>lens(a,.47+.076*abs(a)+.05*h,.019),...limits,9);
    m.ball(inset,.197*w*d,Y(.161),0,.031*w,.075*w,.075*w,12);
    m.ball(accent,.216*w*d,Y(.162),0,.018*w,.047*w,.048*w,10);
    stud(steel,[.234*w*d,Y(.167),0],.014*w);
    if(pawn||t==='k'){
      m.box(accent,d*.058*w,Y(.358),.183*w,.031*w,.106*w,.022*w,.006,-.55);
      m.box(dark,d*.057*w,Y(.423),.118*w,.032*w,.067*w,.016*w,.005,-1.02);
    }
  });
  helmet(dark,[[.229,.223,.227,.009],[.253,.235,.235,.012]]);
  helmet(shell,[[.251,.233,.232,.012],[.262,.241,.239,.01],[.294,.232,.231,.01],[.304,.219,.216,.009]]);
  helmet(inset,[[.294,.231,.232,.01],[.301,.227,.229,.009]]);
  if(pawn)return;

  if(t==='b'){
    // A diagonal channel through the mitre with a recessed contrasting inlay.
    const hood=[[-.2,.696],[-.188,.753],[-.13,.822],[0,.918],[.083,.86],
      [-.057,.742],[-.035,.719],[.116,.831],[.188,.753],[.2,.696]];
    m.prism(shell,hood,0,.346,.012);
    m.prism(white?dark:frost,[[-.061,.742],[.083,.855],[.115,.832],[-.035,.719]],0,.331,.005);
    for(const d of [-1,1]){
      m.prism(white?dark:frost,[[-.067,.744],[.083,.86],[.118,.832],[-.035,.716]],d*.191,.051,.003);
    }
    m.lathe(accent,[[.694,.22],[.712,.219]],24);
  }
  if(t==='q'){
    m.lathe(dark,[[.715,.204],[.769,.197]],24);
    m.lathe(chrome,[[.734,.215],[.782,.222]],24);
    m.lathe(frost,[[.779,.222],[.791,.225]],24);
    // Six separately faceted ice points, flared out from the coronet.
    for(let i=0;i<6;i++)m.turn(i*pi/3,()=>{
      const y=i%3===0?.978:.946;
      const a=[-.113,.759,.186],b=[.113,.759,.186],c=[.115,.848,.199],
        d=[-.115,.848,.199],e=[0,y,.269],f=[0,.811,.251],g=[0,.812,.166];
      m.tri(steel,a,b,f);m.tri(chrome,b,c,f);m.tri(frost,c,e,f);
      m.tri(chrome,e,d,f);m.tri(steel,d,a,f);
      m.tri(steel,d,e,g);m.tri(chrome,e,c,g);m.tri(steel,c,b,g);
      m.tri(steel,b,a,g);m.tri(chrome,a,d,g);
      stud(frost,e,.019);
      if(i%3===0){
        m.prism(dark,[[0,.78],[.054,.848],[0,.925],[-.054,.848]],.252,.023,.004);
        m.prism(red,[[0,.797],[.036,.849],[0,.902],[-.036,.849]],.267,.014,.005);
      }
    });
  }
  if(t==='k'){
    m.lathe(accent,[[.706,.21],[.727,.211]],24);
    m.lathe(chrome,[[.768,.186],[.801,.157],[.816,.138]],24);
    const crossPath=(w,h)=>[[-w,.773],[w,.773],[w,.923-w],[h,.923-w],[h,.923+w],[w,.923+w],
      [w,.923+h],[-w,.923+h],[-w,.923+w],[-h,.923+w],[-h,.923-w],[-w,.923-w]];
    m.prism(white?dark:steel,crossPath(.058,.136),0,.174,.008);
    both(d=>{
      m.prism(frost,crossPath(.042,.121),.095*d,.026,.004);
      m.prism(light,crossPath(.022,.098),.11*d,.009,.002);
      m.ball(accent,0,.923,d*.116,.027,.027,.014,10);
    });
  }
};
