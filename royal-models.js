// The same mounted scale is used for a square and for the rotating collection.
// One Y-up unit is the height of the queen. +Z points toward the medallion.
const RoyalModels=(()=>{
  'use strict';
  // Ivory / ebony, metal, enamel, polish, number of facets on the turned wood.
  const sets={
    empire:   ['#ffefd1','#252231','#edb458','#ad152e',.69,32],
    flax:     ['#fff3d4','#2e2228','#ec432f','#be1a20',.27,8],
    forest:   ['#f3d9a8','#553723','#c78545','#207854',.31,20],
    bulba:    ['#ffdc86','#844521','#e89d29','#5ca31b',.26,20],
    gzhel:    ['#effbff','#0c3895','#7db7ff','#1244b2',.88,32],
    berry:    ['#ffe6ac','#291a22','#f7a930','#df1c25',.72,24],
    folk:     ['#fff5dc','#35293b','#efb758','#d6272b',.56,12],
    capitals: ['#ffebc6','#15383f','#efbd79','#b93732',.45,12],
    orbit:    ['#efeaff','#322258','#ff9c4a','#39ecff',.85,20],
    draniki:  ['#ffd179','#6b3422','#c98324','#69a62e',.23,20],
    kupala:   ['#dcfff0','#103744','#ff9a19','#2adba1',.58,16],
    storks:   ['#fff9e7','#21383e','#ed8b2a','#bc4020',.38,24],
    tea:      ['#ffeae2','#562039','#f7c165','#ca2448',.8,28],
    heroes:   ['#fbeac2','#43374a','#e8b254','#c83125',.79,16],
    north:    ['#dcffff','#11295e','#42dfe2','#fc513c',.84,10],
    tractors: ['#fff3ab','#334424','#ffbc24','#eb3d27',.53,12],
    train:    ['#ffebc6','#203348','#f1b34f','#cc2a2a',.67,16],
    winter:   ['#e7faff','#203371','#ffd160','#ee3941',.57,24],
    honey:    ['#fff294','#4b261d','#ffae12','#9f4819',.62,12]
  };
  const tau=Math.PI*2;
  const white='#fff7e2',black='#16141d',red='#c11a27';
  const gem=(s,x,y)=>[[x,y+s],[x-s,y],[x,y-s],[x+s,y]];
  const arc=(r,from,to,n)=>Array.from({length:n+1},(_,i)=>{
    const a=from+(to-from)*i/n;
    return [Math.cos(a)*r,Math.sin(a)*r+.082];
  });
  const seal=arc(.038,.37,tau-.37,13).concat(arc(.018,tau-.37,.37,11));
  function model(m,t,s,id){
    const [light,dark,metal,accent,shine,facets]=sets[id]||sets.empire;
    const body=[s?dark:light,shine],gold=[metal,.9],ink=s?white:black;
    const color=[id==='gzhel'&&s?'#b8e4ff':accent,.55];
    const sides=fn=>{fn(-1);fn(1);};
    const around=(n,fn,offset=0)=>{for(let i=0;i<n;i++)m.turn(offset+tau*i/n,()=>fn(i));};
    const spin=(c,...p)=>m.lathe(c,p,facets);
    const ball=(c,x,y,z,w,h=w,d=w,n=10)=>m.ball(c,x,y,z,w,h,d,n);
    const bead=(c,x,y,z,r)=>ball(c,x,y,z,r,r,r,8);
    const line=(c,a,b,w=.012,r=w,n=8)=>m.rod(c,...a,...b,w,r,n);
    const trim=(c,y,r,h=.022)=>spin(c,[y-h/2,r-.008],[y-h*.22,r],[y+h*.22,r],[y+h/2,r-.008]);
    const drop=(c,y,z,w,h=w)=>m.prism(c,[[0,y+h],[-w,y],[0,y-h],[w,y]],z,.021,.005);
    const radius={p:.249,n:.304,b:.274,r:.314,q:.31,k:.329}[t];
    const r=radius;
    spin(body,[0,r-.024],[.013,r-.006],[.026,r],[.078,r],[.117,r-.009],
      [.134,r-.026],[.156,r-.079],[.17,r-.083]);
    trim(gold,.035,r+.005,.022);
    trim(gold,.119,r-.003,.019);
    // Inlaid red seal on every plinth, with a raised ivory C.
    line(gold,[0,.082,r-.017],[0,.082,r+.012],.061,.058,20);
    line(red,[0,.082,r+.011],[0,.082,r+.018],.053,.052,20);
    m.prism(white,seal,r+.021,.009);
    if(id==='flax'||id==='empire'||id==='heroes'||id==='gzhel'){
      around(16,i=>{if(i)drop(id==='empire'?gold:color,.077,r-.007,.038,.03);});
    }
    function leaf(c,x,y,z,dx,dy){
      m.prism(c,[[x,y],[x+dx*.7-dy*.18,y+dy*.7+dx*.18],
        [x+dx,y+dy],[x+dx*.32+dy*.21,y+dy*.32-dx*.21]],z,.035,.005);
    }
    function flower(y,z){
      for(let i=0;i<6;i++){
        const a=i*tau/6;
        ball(color,.052*Math.cos(a),y+.052*Math.sin(a),z,.028,.028,.017,8);
      }
      bead(s?'#284bae':gold,0,y,z+.01,.034);
    }
    function visor(y,z,w){
      m.box(['#161735',.92],0,y,z,w,.135,.089,.039);
      line(color,[-w*.36,y+.018,z+.046],[-w*.13,y+.036,z+.046],.009);
      bead(white,-w*.31,y+.028,z+.048,.012);
    }
    function eyes(y,z){
      sides(d=>{
        ball(ink,d*.061,y,z,.022,.028,.015);
        bead(s?black:white,d*.061-.004,y+.008,z+.012,.007);
      });
    }
    function handles(y,r){
      sides(d=>{
        const pts=[[r-.02,y+.075],[r+.076,y+.089],[r+.098,y+.059],
          [r+.087,y+.007],[r+.034,y-.053],[r-.009,y-.066]];
        for(let i=1;i<pts.length;i++){
          const [a,b]=pts[i-1],[x,h]=pts[i];
          line(gold,[d*a,b,0],[d*x,h,0],.022,.022);
        }
      });
    }
    function rollingStock(){
      const train=id==='train',y=t==='p'?.614:.532,w=train?.164:.151;
      m.box(body,0,(y+.15)/2,0,w*2,y-.15,.321,.042);
      m.box(color,0,y+.016,0,2*w+.064,.056,.373,.02);
      m.box('#152638',0,y-.094,.155,2*w-.058,.127,.027,.014);
      m.box(gold,0,y-.094,.173,.018,.13,.02,.004);
      m.box(body,0,.285,.169,2*w+.021,.17,.128,.03);
      sides(d=>{
        m.box('#264558',d*w,y-.094,0,.01,.111,.202,.003);
        line(black,[d*w,.25,0],[d*(w+.084),.25,0],.117,.117,16);
        line(gold,[d*(w+.08),.25,0],[d*(w+.092),.25,0],.057,.052,12);
        bead(color,d*(w+.092),.25,0,.031);
        line(gold,[d*.112,.295,.221],[d*.112,.295,.243],.035,.035,12);
        bead(white,d*.112,.295,.243,.023);
        if(train)line(color,[0,.207,.236],[d*.158,.24,.221],.017);
      });
      if(train){
        bead(gold,0,.294,.215,.061);
        bead(red,0,.294,.232,.053);
      }else{
        m.box(black,0,.289,.231,.136,.092,.012,.005);
        for(let i=-1;i<=1;i++)m.box(gold,i*.033,.289,.24,.012,.09,.01);
        line(black,[-.195,.35,.129],[-.195,y+.036,.129],.016);
      }
    }
    function bee(y,z){
      sides(d=>{
        ball('#a2e8ef',d*.195,y+.008,z-.117,.116,.085,.044);
        ball('#dbf8e9',d*.178,y-.091,z-.11,.076,.056,.035);
      });
      trim(gold,y-.054,z+.005,.032);
      trim(gold,y+.014,z+.01,.032);
    }
    function pawn(){
      if(id==='tractors'||id==='train'){rollingStock();return;}
      if(id==='storks'){
        sides(d=>line(color,[.03*d,.14,.04*d],[.025*d,.239,.04*d],.017));
        ball(body,.036,.331,0,.189,.147,.147,16);
        line(body,[-.07,.33,0],[-.09,.554,0],.084,.062);
        ball(body,-.098,.574,0,.116,.109,.106,16);
        line(color,[-.182,.574,0],[-.348,.526,0],.05,.006);
        sides(d=>{
          bead(ink,-.139,.595,.099*d,.021);
          m.prism(ink,[[-.03,.371],[.077,.355],[.258,.412],[.189,.303],[.085,.27]],d*.109,.052,.017);
        });
        return;
      }
      if(id==='tea'||id==='folk'){
        spin(body,[.156,.116],[.221,.129],[.265,.174],[.41,.206],[.554,.227],[.579,.215]);
        trim(color,.5,.228,.045);
        trim(gold,.563,.234);
        spin(['#773b23',.95],[.58,.206],[.586,.207]);
        if(id==='tea')handles(.38,.206);
        else line('#74b743',[.052,.58,.021],[.129,.666,.02],.041,.035);
        drop(gold,.359,.197,.053,.064);
        return;
      }
      if(id==='forest'){
        spin(body,[.15,.095],[.232,.119],[.323,.181],[.404,.198],[.503,.185]);
        spin(gold,[.469,.207],[.497,.222],[.548,.192],[.599,.12],[.616,.043]);
        line('#6e4323',[0,.60,0],[.035,.688,.022],.032,.023);
        leaf(color,.009,.632,0,-.157,.054);
        return;
      }
      if(id==='draniki'){
        for(let i=0;i<3;i++){
          const h=.14+.127*i;
          spin(body,[h,.165],[h+.024,.215],[h+.077,.219],[h+.126,.176]);
          trim(gold,h+.031,.22);
        }
        ball(white,0,.542,0,.169,.069,.154,16);
        ball(white,.024,.591,0,.097,.06,.098,12);
        line(color,[-.077,.592,.076],[.072,.637,.04],.012);
        eyes(.344,.212);
        return;
      }
      if(id==='winter'||id==='honey'||id==='berry'||id==='bulba'||id==='north'){
        ball(body,0,.303,0,.195,.165,.188,18);
        ball(body,0,.493,0,.163,.144,.158,18);
        eyes(.52,.144);
        if(id==='winter'){
          trim(color,.41,.178,.057);
          line('#f47717',[0,.48,.147],[.061,.455,.265],.034,.004);
          bead(ink,0,.267,.18,.019);
          trim(color,.605,.132,.047);
          bead(gold,0,.663,0,.039);
        }else if(id==='honey'){
          bee(.282,.19);
          sides(d=>{
            line(ink,[d*.044,.582,0],[d*.109,.661,0],.011);
            bead(gold,d*.109,.661,0,.031);
          });
        }else if(id==='berry'){
          trim(color,.409,.166,.041);
          ball(red,.019,.61,0,.052,.05,.05);
          sides(d=>bead(red,d*.051,.279,.176,.045));
          leaf(gold,-.037,.313,.183,-.074,.039);
        }else if(id==='bulba'){
          sides(d=>leaf(color,0,.612,.005,d*.14,.087));
          for(const [x,y] of [[-.08,.278],[.072,.32],[.042,.243]])bead(gold,x,y,.164,.024);
        }else{
          trim(color,.394,.174,.039);
          bead(ink,0,.471,.152,.025);
          sides(d=>ball(body,d*.155,.277,0,.078,.099,.063));
          sides(d=>line(ink,[d*.046,.459,.159],[d*.16,.437,.145],.008));
        }
        return;
      }
      if(id==='capitals'){
        m.box(body,0,.302,0,.343,.315,.312,.019);
        trim(gold,.442,.254,.046);
        line(color,[0,.443,0],[0,.693,0],.279,.018,4);
        m.box(ink,0,.243,.158,.131,.146,.021,.01);
        bead(ink,0,.317,.15,.066);
        return;
      }
      spin(body,[.139,.19],[.177,.179],[.238,.131],[.32,.1],[.389,.104],[.417,.141]);
      trim(gold,.419,.158,.035);
      if(id==='kupala'){
        spin(body,[.398,.102],[.455,.151],[.523,.156],[.6,.103],[.713,.005]);
        leaf(gold,-.069,.458,.133,.113,.124);
      }else{
        ball(body,0,.553,0,.153,.149,.153,20);
        if(id==='orbit')visor(.549,.108,.299);
        if(id==='flax')drop(color,.549,.154,.064,.071);
        if(id==='gzhel')flower(.548,.147);
        if(id==='heroes'){
          trim(gold,.569,.169,.049);
          m.box(gold,0,.534,.147,.034,.119,.026,.008);
          eyes(.522,.136);
        }
      }
    }
    // The slot through the bishop's mitre is a cut between two planes.
    // Revolve the two remaining arcs and close the exposed inner faces.
    function bishop(){
      const rows=[[.554,.121],[.592,.151],[.628,.17],[.66,.178],[.692,.179],
        [.731,.168],[.772,.14],[.8,.1],[.837,.067],[.878,.02]];
      const ring=(j,right)=>{
        const [y,a]=rows[j],x=Math.min(a,Math.max(-.04,(y-(right?.66:.724))/.8));
        const angle=Math.asin(x/a),start=right?angle:-Math.PI-angle;
        const span=right?Math.PI-2*angle:Math.PI+2*angle;
        const [y0,r0]=rows[Math.max(j-1,0)],[y1,r1]=rows[Math.min(j+1,rows.length-1)];
        const count=right?10:20;
        return Array.from({length:count+1},(_,i)=>{
          const u=start+span*i/count,sn=Math.sin(u),cs=Math.cos(u);
          return [[a*sn,y,a*cs],[sn,(r0-r1)/(y1-y0),cs]];
        });
      };
      for(const right of [false,true]){
        let prev=ring(0,right);
        for(let j=1;j<rows.length;j++){
          const next=ring(j,right);
          for(let i=1;i<next.length;i++){
            const [a,n]=prev[i-1],[b,v]=prev[i],[c,w]=next[i],[d,h]=next[i-1];
            m.tri(body,a,b,c,n,v,w);m.tri(body,a,c,d,n,w,h);
          }
          if(j>2){
            const a=prev.at(-1)[0],b=prev[0][0],c=next[0][0],d=next.at(-1)[0];
            m.tri(ink,a,b,c);m.tri(ink,a,c,d);
          }
          prev=next;
        }
      }
      bead(gold,0,.883,0,.037);
    }
    function crown(){
      spin(body,[.545,.115],[.626,.166],[.68,.189],[.717,.19],[.77,.172],
        [.822,.136],[.854,.061],[.864,.019]);
      trim(gold,.641,.191,.043);
      around(8,i=>{
        const y=i%2?.844:.911;
        m.prism(gold,[[-.073,.647],[.073,.647],[.069,.72],[0,y],[-.069,.72]],.178,.054,.009);
        ball(i%2?white:gold,0,y,.178,.044,.045,.044,10);
        if(i%2===0)drop(color,.747,.208,.032,.054);
      });
      trim(gold,.708,.204,.025);
      bead(gold,0,.91,0,.059);
      bead(color,0,.967,0,.031);
    }
    function king(){
      spin(body,[.56,.126],[.613,.203],[.675,.236],[.716,.238],[.771,.214],
        [.806,.153],[.823,.061]);
      trim(gold,.634,.23,.037);
      around(8,()=>drop(gold,.708,.238,.042,.054));
      trim(gold,.786,.209,.025);
      trim(gold,.827,.083,.045);
      m.prism(gold,[[-.042,.831],[.042,.831],[.042,.903],[.115,.903],[.115,.978],
        [.042,.978],[.042,1.06],[-.042,1.06],[-.042,.978],[-.115,.978],
        [-.115,.903],[-.042,.903]],0,.085,.011);
      sides(d=>m.prism(color,gem(.031,0,.94),d*.044,.018,.004));
    }
    function tower(){
      spin(body,[.154,.254],[.205,.265],[.274,.222],[.522,.218],[.568,.284],[.603,.285]);
      trim(gold,.222,.258,.026);
      trim(gold,.556,.277,.024);
      if(id==='orbit'||id==='train'){
        around(8,()=>m.box(['#142640',.88],0,.394,.208,.139,.169,.028,.012));
        trim(color,.325,.233);
      }else if(id==='tractors')rollingStock();
      else {
        const gate=s?'#0c1022':'#331e23';
        // Draw arches on both sides, with a second smaller recessed gate.
        around(2,()=>{
          for(const [color,w,z] of [[gold,.104,.215],[gate,.073,.23]]){
            m.prism(color,[[-w,.24],[w,.24],[w,.414],[w*.67,.46],[0,.498-w*.22],
              [-w*.67,.46],[-w,.414]],z,.036,.009);
          }
          for(let i=-1;i<=1;i++)m.box(gold,.042*i,.336,.251,.011,.158,.013,.002);
          m.box(gold,0,.387,.252,.148,.014,.014,.003);
        });
        around(4,()=>m.box(gold,0,.382,.211,.047,.298,.05,.009),Math.PI/4);
      }
      spin(body,[.58,.292],[.603,.304],[.66,.304],[.671,.29]);
      trim(gold,.607,.309,.021);
      spin(ink,[.668,.163],[.673,.164]);
      around(8,()=>m.box(body,0,.72,.239,.123,.14,.132,.013),Math.PI/8);
      if(id==='gzhel')around(2,()=>flower(.38,.216),Math.PI/2);
      if(id==='honey')around(4,()=>line(gold,[0,.331,.201],[0,.331,.245],.056,.048,6),Math.PI/4);
      if(id==='forest'||id==='north'||id==='kupala')around(5,()=>{
        line(id==='forest'?color:gold,[0,.135,.232],[0,.459,.264],.084,.008,6);
      },Math.PI/5);
      if(id==='tea')handles(.375,.226);
      if(id==='winter'||id==='folk'||id==='flax'||id==='berry')trim(color,.661,.309,.046);
      if(id==='draniki')for(let i=0;i<3;i++)trim(gold,.28+i*.1,.245,.031);
      if(id==='orbit')sides(d=>m.box(color,d*.289,.374,0,.123,.241,.058,.018));
    }
    function knight(){
      const mane=id==='berry'||id==='flax'||id==='heroes'||id==='winter'?color:gold;
      spin(body,[.145,.225],[.203,.239],[.24,.225],[.317,.145]);
      m.prism(mane,[[.064,.788],[.163,.742],[.245,.644],[.294,.524],[.257,.542],
        [.306,.406],[.27,.421],[.295,.283],[.257,.31],[.267,.219],[.102,.216],
        [.039,.616],[-.067,.758]],0,.141,.02);
      const neck=[[-.225,.199],[.251,.199],[.22,.316],[.215,.472],[.168,.614],
        [.105,.699],[.037,.751],[-.089,.768],[-.189,.699],[-.225,.604],[-.34,.5],
        [-.333,.421],[-.254,.39],[-.153,.465],[-.063,.493],[-.062,.45],
        [-.119,.379],[-.183,.304]];
      m.prism(body,neck,0,.231,.036);
      // Sculpted cheeks and shoulder muscles on both sides of the horse.
      sides(d=>{
        m.prism(body,[[-.12,.707],[-.164,.85],[-.096,.821],[-.031,.733]],d*.068,.065,.012);
        ball(body,-.058,.602,d*.083,.119,.133,.066,14);
        ball(body,.028,.277,d*.086,.174,.093,.092,14);
        ball(ink,-.148,.652,d*.119,.032,.024,.016);
        bead(s?black:white,-.155,.651,d*.134,.009);
        line(mane,[-.193,.674,d*.112],[-.11,.703,d*.12],.013);
        line(mane,[-.271,.56,d*.096],[-.216,.45,d*.096],.02);
        line(mane,[-.231,.491,d*.114],[.021,.39,d*.119],.012);
        line(mane,[-.036,.716,d*.121],[-.089,.503,d*.154],.015);
        bead(gold,-.086,.523,d*.149,.035);
        bead(color,-.086,.523,d*.172,.019);
        bead(ink,-.298,.479,d*.106,.018);
        for(let i=0;i<4;i++)line(mane,[.038+i*.025,.718-i*.074,d*.094],
          [.163+i*.017,.609-i*.092,d*.104],.023,.008);
      });
      ball(body,-.28,.466,0,.076,.067,.117,14);
      if(id==='north'||id==='forest')sides(d=>{
        line(gold,[-.057,.715,d*.102],[.099,.859,d*.127],.024,.011);
        line(gold,[.025,.79,d*.116],[.014,.859,d*.129],.016,.005);
      });
      if(id==='bulba')leaf(color,-.061,.751,.085,.17,.082);
      if(id==='honey')sides(d=>ball('#b7eef5',.201,.446,.09*d,.104,.101,.052));
      if(id==='gzhel')flower(.278,.179);
      if(id==='flax')drop(color,.282,.18,.079,.077);
      if(id==='kupala')sides(d=>leaf(color,.033,.23,d*.155,.129,.114));
      if(id==='tractors'||id==='train'){
        sides(d=>{
          line(black,[.044,.28,d*.158],[.044,.28,d*.188],.096,.096,16);
          line(color,[.044,.28,d*.186],[.044,.28,d*.199],.064,.065,14);
          bead(gold,.044,.28,d*.201,.029);
        });
      }
      if(id==='heroes')m.prism(gold,[[-.222,.665],[-.171,.757],[-.04,.774],[.026,.701],[-.091,.708]],0,.242,.011);
    }
    function bodyTurn(){
      const bottle=id==='folk',vase=id==='gzhel'||id==='tea'||id==='berry';
      const waist=vase?.165:bottle?.182:.113,neck=bottle?.079:.105;
      const foot=t==='b'?.183:.208;
      spin(body,[.146,foot-.024],[.17,foot],[.204,foot+.008],[.24,foot-.02],
        [.291,vase?.219:bottle?.184:foot-.049],[.356,waist],[.424,neck],[.487,.101],
        [.514,.136],[.527,.169],[.56,.171],[.59,.111]);
      trim(gold,.191,foot+.012,.023);
      trim(gold,.538,.183,.034);
      trim(id==='empire'?gold:color,.488,.123,.019);
      if(id==='flax'){
        line(color,[0,.339,-.146],[0,.339,.146],.065,.065,4);
        sides(d=>drop(color,.339,d*.148,.092,.1));
        drop(body,.339,.162,.054,.062);
        drop(color,.339,.176,.025,.029);
      }
      if(id==='forest'){
        sides(d=>leaf(color,0,.227,.157,d*.164,.196));
        bead(gold,0,.296,.165,.049);
      }
      if(id==='bulba'){
        ball(body,0,.329,0,.193,.18,.191,16);eyes(.351,.178);
        sides(d=>leaf(color,0,.253,.189,d*.094,.054));
      }
      if(id==='gzhel')around(4,()=>flower(.304,.21));
      if(id==='berry')around(3,()=>{
        sides(d=>bead(red,d*.044,.291,.211,.043));
        leaf(gold,-.041,.318,.213,.061,.067);
      });
      if(id==='folk'){
        m.prism(color,[[-.146,.23],[.146,.23],[0,.426]],.183,.031,.009);
        bead(gold,0,.303,.199,.043);
      }
      if(id==='capitals'){
        m.box(body,0,.37,0,.361,.333,.33,.017);
        line(gold,[0,.385,.16],[0,.385,.19],.123,.111,18);
        line(white,[0,.385,.187],[0,.385,.203],.091,.091,18);
        line(black,[0,.455,.205],[0,.385,.205],.012);
        line(black,[0,.385,.205],[.055,.359,.205],.012);
      }
      if(id==='orbit'){
        line(gold,[-.182,.366,0],[.182,.366,0],.026);
        around(2,()=>{
          m.box('#6455b2',.224,.366,0,.171,.221,.07,.012);
          m.box(color,.224,.366,0,.012,.215,.079);
          m.box(color,.224,.366,0,.163,.012,.077);
        });
        visor(.354,.119,.255);
      }
      if(id==='draniki'){
        for(let i=0;i<3;i++){
          const y=.197+i*.096;
          spin(body,[y,.177],[y+.033,.213],[y+.072,.205],[y+.095,.174]);
          trim(gold,y+.02,.21);
        }
        eyes(.351,.202);
      }
      if(id==='kupala'){
        around(6,()=>leaf(color,-.045,.172,.17,.145,.243));
        line(gold,[0,.322,.07],[0,.322,.203],.043);
        m.prism(gold,[[-.023,.249],[-.095,.326],[-.058,.428],[-.014,.371],
          [.043,.474],[.104,.343],[.065,.271]],.208,.058,.012);
      }
      if(id==='storks'){
        sides(d=>m.prism(body,[[.049*d,.174],[.172*d,.203],[.265*d,.319],
          [.324*d,.464],[.202*d,.373],[.185*d,.423],[.035*d,.26]],0,.107,.013));
        line(color,[0,.37,.09],[-.18,.304,.177],.041,.004);
      }
      if(id==='tea'){
        handles(.354,.208);
        line(gold,[0,.312,.18],[0,.312,.304],.043,.036);
        m.box(gold,0,.364,.266,.027,.093,.028);
        m.box(gold,0,.404,.266,.129,.027,.029,.006);
      }
      if(id==='heroes'){
        line(gold,[0,.336,.08],[0,.336,.155],.059);
        m.prism(color,[[-.123,.431],[0,.473],[.123,.431],[.103,.302],[0,.21],[-.103,.302]],.158,.048,.009);
        drop(gold,.365,.188,.067,.093);
      }
      if(id==='north'){
        around(5,()=>line(gold,[0,.179,.168],[.045,.414,.207],.062,.004,5));
      }
      if(id==='winter'){
        ball(body,0,.316,0,.189,.176,.185,16);
        trim(color,.433,.168,.044);
        for(let i=0;i<2;i++)bead(ink,0,.298+i*.074,.183,.022);
        m.box(color,.094,.375,.148,.051,.157,.046,.006,0,0,.12);
      }
      if(id==='honey'){
        ball(body,0,.322,0,.163,.167,.164,14);
        bee(.314,.165);
      }
      if(id==='train'||id==='tractors')rollingStock();
    }
    if(t==='p')pawn();
    else if(t==='n')knight();
    else if(t==='r')tower();
    else{
      bodyTurn();
      if(t==='b')bishop();
      if(t==='q')crown();
      if(t==='k')king();
    }
  }
  return model;
})();
