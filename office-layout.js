// The destination and swept tiles of every movable prop come from the same track.
// Times are Moscow minutes in the demo and minutes of the shift in play mode.
window.OfficeLayout=(()=>{
  'use strict';
  const unit=n=>Math.min(1,Math.max(0,n));
  const ease=n=>n*n*(3-2*n);
  // x, y, destination x/y, start/end fraction, optional backstage storage
  const lounge=[
    [0,10,0,8,.02,.28],[5,13,5,14,.05,.38]
  ];
  const tracks={
    day:[],
    // The bulletin desk rolls downstage and the stands fold away before
    // the interview furniture moves in. Keep the route to the door clear.
    studio:[
      [2.84,2.84,3.8,3.8,0,.26,true],[4,1,4.32,.66,.05,.31,true],
      [0,4,.32,3.66,.08,.36,true],[4,0,3.66,.32,.11,.4,true],
      [3,5,2.7,5,.24,.53,true],[5,3,5,2.7,.28,.57,true]
    ],
    news:[
      [0,4,0,3,.12,.56],[4,0,3,0,.19,.61],[2.84,2.84,2.63,2.63,0,.46],
      [3,5,3.1,4.6,.24,.8],[5,3,5,2,.34,.86],
      [0,6,0,5,.1,.4],[6,0,5,0,.1,.42]
    ],
    party:[
      ...lounge,[2.84,2.84,1,1,0,.31,true],
      [3,5,4,5,.04,.45],[5,3,5,1,.08,.51],[0,4,0,3,.22,.48],[4,0,3,0,.13,.43],
      [3,8,3,7,.13,.55],[3,9,3,8,.22,.67],[6,11,6,12,.06,.33],[6,10,6,11,.16,.51],
      [10,9,10,10,.17,.48],[12,10,12,10.45,.1,.52,true]
    ]
  };
  function plan(minute,time=0,demo=true){
    let mode='day',phase='idle',progress=0,shot=0,venue=null;
    function windowAt(start,end,tail,kind){
      if(minute<start||minute>=end+tail)return false;
      mode=kind;
      progress=unit(Math.min((minute-start)/10,(end+tail-minute)/tail));
      phase=minute<start+10?'setup':minute>=end?'wrap':'ready';
      return true;
    }
    if(demo&&(minute<300||minute>=1170)){
      windowAt(minute<300?-270:1170,minute<300?290:1730,10,'party');
    }else{
      const episode=demo&&OfficePodcast.episodes.find(e=>windowAt(e.start-15,e.start+60,5,'podcast'));
      if(episode)venue=OfficePodcast.venue(episode.start);
      else [780,900,1140].some(at=>windowAt(at-10,at+10,5,'news'))
    }
    if(mode==='podcast'||mode==='news'){
      if(phase==='setup')shot=progress<.45?0:progress<.72?1:2;
      if(phase==='ready')shot=[0,1,0,2][Math.floor(time/8)%4];
    }
    return {minute,mode,venue,phase,shot,progress};
  }
  function furniturePlan(layout){
    return layout.venue==='studio'?'studio':layout.mode;
  }

  function create(props,project,baseFree,canStep=OfficeRooms.canStep){
    const scenes={};
    for(const [mode,list] of Object.entries(tracks)){
      const closed=new Set();
      const moving=list.map(([x,y,a,b,start,end,store])=>{
        const src=props.find(p=>p.x===x&&p.y===y);
        if(!src)throw new Error('Missing office furniture at '+x+','+y);
        // A stored desk frees all three cells for the seated participants.
        if(mode==='studio'&&src.key==='broadcast')return {src,a,b,start,end,store};
        for(let i=0;i<=12;i++){
          closed.add(Math.round(x+(a-x)*i/12)+','+Math.round(y+(b-y)*i/12));
        }
        return {src,a,b,start,end,store};
      });
      // Clear the two banks only for the party, never for a recording.
      if(mode==='party')for(const src of props.filter(p=>p.seat?.bank)){
        const start=.02+(src.y-11)*.03,chair=src.key==='chair';
        moving.push({src,a:src.x+(chair?-.84:.12),b:src.y-.15,
          start:start+(chair?0:.14),end:start+(chair ? .2:.4),store:true})
      }
      // Only dispatch staff to connected cells. Clipped corners behind cupboards
      // and the dolly tracks are not standing spots, even between camera moves.
      const cells=new Set(),queue=[[8,9]];
      for(const [x,y] of queue){
        const id=x+','+y;
        const desk=mode==='studio'&&(id==='2,3'||id==='3,2'||id==='3,3');
        if((!baseFree(x,y)&&!desk)||closed.has(id)||cells.has(id))continue;
        cells.add(id);
        for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(canStep(x,y,a,b))queue.push([a,b]);
      }
      scenes[mode]={cells,moving,fixed:props.filter(p=>!moving.some(q=>q.src===p))};
    }
    let scene=scenes.day;
    const free=(x,y)=>scene.cells.has(x+','+y);
    function prepare(minute){
      const next=scenes[furniturePlan(plan(minute))],changed=scene!==next;
      scene=next;return changed;
    }
    function place(layout,time){
      const {progress,mode,shot}=layout;
      if(!progress)return props;
      const {fixed,moving}=scenes[furniturePlan(layout)],items=fixed.slice();
      for(const {src,a,b,start,end,store} of moving){
        const u=ease(unit((progress-start)/(end-start)));
        if(store&&u===1)continue;
        let x=src.x+(a-src.x)*u,y=src.y+(b-src.y)*u;
        if(mode==='news'&&src.key==='camera'){
          const side=src.x===3?1:2;
          const rail=(shot===side ? .29 : .12)*Math.sin(time*1.35+side)*u;
          if(side===1)x+=rail;else y+=rail;
        }
        const [px,py]=project(x,y);
        items.push({...src,x,y,u:Math.round(px),v:Math.round(py),depth:x+y+.18,
          rolling:u>0&&u<1,fade:store?unit((1-u)*5):1});
      }
      return items;
    }
    return {prepare,free,place};
  }
  return {create,plan};
})();
