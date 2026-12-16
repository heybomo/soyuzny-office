// The continuous walk turns at the kitchen and at the director's reception.
// Bounds are inclusive tile centres. Door pairs join cells on opposite sides.
window.OfficeRooms=(()=>{
  'use strict';
  const rooms=[
    {id:'kitchen',name:'Кухня',short:'Кухня',note:'Кофемашина и общий стол',bounds:[12,10,15,15],doors:[[12,11,11,11]]},
    {id:'makeup',name:'Гримёрная',short:'Гримёрная',note:'Зеркала с подсветкой и кресла',bounds:[12,6,15,9],doors:[[12,8,11,8]]},
    {id:'director',name:'Приёмная директора',short:'Приёмная директора',note:'Стол секретаря и гостевые места',bounds:[12,0,15,4],doors:[[13,4,13,5]]},
    {id:'legal',name:'Коммерческий директор · Юридический отдел',short:'Директор · Юротдел',note:'Общий кабинет, договоры и архив',bounds:[7,0,10,4],doors:[[8,4,8,5]]},
    {id:'studio',name:'АСБ · Студия',short:'АСБ · Студия',note:'Все съёмки · Зелёнка для новостей и выгородки для подкастов',bounds:[0,0,5,5],doors:[[2,5,2,6]]},
    {id:'meeting',name:'Переговорная',short:'Переговорная',note:'Стеклянные стены и длинный стол',bounds:[7,10,9,13],doors:[[9,11,10,11]],glass:true},
    {id:'glass',name:'Кабинет у ёлки',short:'Кабинет',note:'Стеклянная перегородка и рабочие места',bounds:[7,14,9,15],doors:[[9,14,10,14]],glass:true},
    {id:'newsroom',name:'Опенспейс',short:'Опенспейс',note:'Редакция · Ряды компьютеров у окон',bounds:[0,7,5,15],doors:[]}
  ];
  const byCell=new Map(),edges=new Map();
  const key=(x,y)=>x+16*y;
  const pair=(a,b)=>Math.min(a,b)*256+Math.max(a,b);
  for(const room of rooms){
    const [x0,y0,x1,y1]=room.bounds;
    room.cx=(x0+x1)/2;room.cy=(y0+y1)/2;
    if(!room.doors.length)continue;
    for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++)byCell.set(key(i,j),room);
    for(const [x,y,a,b] of room.doors)edges.set(pair(key(x,y),key(a,b)),room)
  }
  function canStep(x,y,u,v){
    const a=key(x,y),b=key(u,v);
    return byCell.get(a)===byCell.get(b)||edges.has(pair(a,b))
  }
  // One sprite per edge, depth sorted like the characters. Small blue skirting
  // boards on the camera side allow the viewer to look inside the offices.
  function walls(project){
    const pieces=[],sides=new Set();
    function panel(x,y,u,v,room){
      if(u<0||u>=16||v<0||v>=16)return;
      const hash=pair(key(x,y),key(u,v));
      if(sides.has(hash))return;
      sides.add(hash);
      const door=edges.get(hash),glass=room.glass,front=u+v>x+y;
      const el=document.createElement('canvas');el.width=144;el.height=112;
      const c=el.getContext('2d');c.translate(72,85);
      const h=door?50:glass?39:front?14:33;
      const slope=x===u ? .5 : -.5;
      const pixel=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
      for(let i=-16;i<16;i++){
        const j=Math.round(i*slope);
        const band=(k,n,col)=>pixel(i,j-k-n,1,n,col);
        if(door){
          // Recessed grey door framed by a blue lintel and a small channel mark.
          band(1,43,glass?'#9bdefb66':'#31479b77');
          band(0,2,'#203150');band(2,1,'#ffecb6');
          if(Math.abs(i)>12){band(0,46,'#172a51');band(3,41,'#506487')}
          if(i===-12||i===12)band(0,44,'#dae9fa');
          if(!glass&&Math.abs(i)<=11)band(3,40,i===-11?'#b4bfd2':i<9?'#77849d':'#5e6881');
          if(i===9||i===8)band(15,10,'#171c37');
          if(i>=3&&i<=9)band(22,2,'#171c37');
          if(i===-15||i===-14)band(22,4,'#67ffb1');
          band(43,5,'#162a68');band(48,2,'#7be0ff')
        }else if(glass){
          band(0,h,'#76cef84f');band(0,2,'#142444');band(h-2,2,'#172e4b');
          for(const j of [6,12,16])band(j,j===6?5:2,'#f8ffff9c');
          band(20+(i+16)*.47,3,'#ecffff73');
          if(i< -14||i===15)band(0,h,'#1c3559')
        }else{
          band(0,h,slope===.5?'#254ab3':'#183490');band(0,3,'#17265d');
          band(3,1,'#3f7de6');band(h-3,3,'#477ff5');band(h-1,1,'#b8e3ff');
          if(i===-16)band(1,h-3,'#17286833')
        }
      }
      const px=(u+x)/2,py=(v+y)/2,[a,b]=project(px,py);
      const wall={el,u:a,v:b,x:px,y:py,depth:px+py+.25,wall:true,glass,door};
      if(door){
        pixel(-18,-53,36,13,'#0e1740');pixel(-17,-52,34,10,'#24355f');
        pixel(-15,-50,5,5,'#fffada');pixel(-13,-48,3,1,'#24355f');
        pixel(-9,-51,1,7,'#8bc2fc');
        pixel(-6,-49,19,1,'#fef9eb');pixel(-6,-46,14,1,'#a5cbfb');
        if(room.id==='studio'){
          pixel(-17,-65,34,12,'#822044');pixel(-16,-64,32,10,'#dc2655');
          c.fillStyle='#fffbec';c.textAlign='center';c.font='bold 8px Arial';c.fillText('АСБ',0,-56)
        }
        wall.open=document.createElement('canvas');wall.open.width=144;wall.open.height=112;
        const oc=wall.open.getContext('2d');oc.drawImage(el,0,0);oc.clearRect(61,49,22,29)
      }
      pieces.push(wall)
    }
    for(const room of rooms){
      if(!room.doors.length)continue;
      const [x0,y0,x1,y1]=room.bounds;
      for(let x=x0;x<=x1;x++){panel(x,y0,x,y0-1,room);panel(x,y1,x,y1+1,room)}
      for(let y=y0;y<=y1;y++){panel(x0,y,x0-1,y,room);panel(x1,y,x1+1,y,room)}
    }
    return pieces
  }
  const sameRoom=(x,y,u,v)=>byCell.get(key(x,y))===byCell.get(key(u,v));
  // An aisle must connect to the common corridor without crossing a chair.
  // A group of desks may leave small pockets between a monitor and the wall.
  function aisles(free,blocked){
    const cells=new Set(),queue=[[8,9]];
    for(const [x,y] of queue){
      const id=key(x,y);
      if(cells.has(id)||blocked.has(id)||!free(x,y))continue;
      cells.add(id);
      for(const [u,v] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
        if(canStep(x,y,u,v))queue.push([u,v])
      }
    }
    return cells
  }
  function navigation(walkable,free,project,me){
    const round=Math.round,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    function path(a,to,radius=0,avoidVenue=null,blocked=null){
      const x=round(a.x),y=round(a.y),queue=[{x,y}],seen=new Set([x+','+y]);
      let best=queue[0];
      for(let i=0;i<queue.length;i++){
        const n=queue[i],same=canStep(n.x,n.y,round(to.x),round(to.y));
        if(dist(n,to)<dist(best,to))best=n;
        if(same&&dist(n,to)<=radius+.01){best=n;break}
        for(const [u,w] of [[1,0],[0,1],[-1,0],[0,-1]]){
          const x=n.x+u,y=n.y+w,s=x+','+y;
          if(!canStep(n.x,n.y,x,y))continue;
          if(blocked?.has(key(x,y))&&(x!==to.x||y!==to.y))continue;
          // Anyone already inside at call time can leave, but cannot come back through the shot.
          if(avoidVenue&&OfficePodcast.inSet(x,y,avoidVenue)&&!OfficePodcast.inSet(n.x,n.y,avoidVenue))continue;
          if(!seen.has(s)&&(walkable(x,y)||!walkable(n.x,n.y)&&free(x,y))){seen.add(s);queue.push({x,y,from:n})}
        }
      }
      const result=[];
      while(best.from){result.push({x:best.x,y:best.y});best=best.from}
      return result.reverse()
    }
    function walk(a,dt,rate){
      let left=dt*rate;a.moving=a.route.length>0;
      while(a.route.length&&left>0){
        const b=a.route[0],d=dist(a,b),dx=b.x-a.x,dy=b.y-a.y;
        if(d>.001)[a.dx,a.dy]=project(dx,dy);
        if(d<=left){a.x=b.x;a.y=b.y;left-=d;a.route.shift()}
        else{a.x+=dx/d*left;a.y+=dy/d*left;break}
      }
      a.working=a!==me&&!a.moving
    }
    return {path,walk}
  }
  return {rooms,walls,canStep,sameRoom,aisles,navigation}
})();
