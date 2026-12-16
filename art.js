// СОЮЗНЫЕ ШНАРДЫ · СОЮЗНЫЙ
const Art=(()=>{
  const icons={
    land:'<path d="M2 19h20L15 7l-4 6-3-4zM11 13l3 4"/><circle cx="6" cy="5" r="2"/>',
    cup:'<path d="M6 3h12v5c0 11-12 11-12 0zM6 5H2c0 6 3 7 5 7m11-7h4c0 6-3 7-5 7m-5 5v4m-5 0h10"/>',
    camera:'<path d="M3 6h4l2-3h6l2 3h4v14H3z"/><circle cx="12" cy="13" r="4"/>',
    medal:'<circle cx="12" cy="9" r="6.5"/><path d="M7.5 14 6 22l6-3 6 3-1.5-8M10 9l2 2 3-4"/>',
    boards:'<path d="M3 3h18v18H3z"/><path fill="currentColor" stroke="none" d="M3 3h6v6H3zM15 3h6v6h-6zM9 9h6v6H9zM3 15h6v6H3zM15 15h6v6h-6z"/>',
    example:'<path d="M8.5 16v-1.6C8.5 13 5 12 5 8a7 7 0 0 1 14 0c0 4-3.5 5-3.5 6.4V16zM9 19h6m-5 3h4m-2-6v-5m-2-2 2 2 2-2"/>',
    info:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 1 1 4.3 2.4c-1 .6-1.6 1-1.6 2.2M12 17h.01" stroke-width="2.2"/>',
    flag:'<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0"/><path d="M5 3V2"/>',
    expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
    shrink:'<path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5"/>',
    book:'<path d="M12 6C9 4 5 3.5 2 5v14c3-1.5 7-1 10 1 3-2 7-2.5 10-1V5c-3-1.5-7-1-10 1Zm0 0v14"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',
    roll:'<rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(12 12 12)"/><path stroke-width="3.1" d="M8.8 7.3h.01M12 12h.01M15.2 16.7h.01"/>',
    sound:'<path d="M11 4 6 9H2v6h4l5 5ZM15 8c2.5 2 2.5 6 0 8M18 5c4.5 4 4.5 10 0 14"/>',
    mute:'<path d="M11 4 6 9H2v6h4l5 5ZM16 9l6 6M22 9l-6 6"/>',
    flip:'<path d="M3 10a9 9 0 0 1 15-5l2 2m.3-5-.2 5.3-5.3-.1M21 14a9 9 0 0 1-15 5l-2-2m-.3 5 .2-5.3 5.3.1"/>',
    history:'<path d="M3 11a9 9 0 1 1 1.5 6M3 5v6h6M12 7v5l3 2"/>',
    undo:'<path d="m9 4-6 6 6 6M4 10h10c5 0 7 3 7 6s-1 4-1 4"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    cpu:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 4V2m6 2V2m0 20v-2m-6 2v-2M2 9h2m-2 6h2m16-6h2m-2 6h2M9 9h6v6H9Z"/>',
    people:'<circle cx="9" cy="8" r="4"/><path d="M2 20v-2c0-7 14-7 14 0v2m1-16c4 1 4 7 0 8m2 3c3 .5 3 3 3 5"/>',
    check:'<path d="m5 12 4 4 10-10"/>',
    warning:'<path d="M10 4 2 18q-1 2 2 2h16q3 0 2-2L14 4q-2-3-4 0ZM12 9v4m0 3v.2"/>'
  };
  function icon(id){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>';}
  // Six equal cells in each of the two ranks in regalia.svg.
  function piece(p){
    const css='background-position:'+20*'prnbqk'.indexOf(p.t)+'% '+100*p.s+'%';
    return '<span class="piece side'+p.s+'" data-man="'+p.t+'" aria-hidden="true"><i style="'+css+'"></i></span>';
  }
  const dots=[[],[4],[2,6],[2,4,6],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
  // The WebGL texture and the small faces in history use the same paths.
  const marks={
    quiet:{ink:'#047cac',path:'M2 8C8 8 16 6 23 2C22 6 20 8 17 9L10 11L19 10C18 13 16 14 13 14L8 15L15 16C13 20 8 21 5 17Z'},
    vanguard:{ink:'#83231d',path:'M5 22V19H20V22ZM6 18C6 14 13 13 13 9L8 12L3 11V8L9 4V1L13 3C19 3 21 10 19 18ZM9 6V7.8H11V6Z'},
    violet:{ink:'#8220d8',path:'M1 9L6 3H18L23 9L12 22ZM11 6V10H7V12H11V16H13V12H17V10H13V6Z'},
    gold:{ink:'#e68a00',path:'M12 1H21L15 9H22L5 23L10 13H3Z'}
  };
  marks.blue={...marks.quiet,ink:'#0075f9'};
  const mark=n=>'<svg class="sigil" viewBox="0 0 24 24" aria-hidden="true"><path fill="'+marks[n].ink+'" fill-rule="evenodd" d="'+marks[n].path+'"/></svg>';
  const cube=n=>'<span class="cube '+(marks[n]?'special '+n:'')+'" aria-hidden="true">'+
    (marks[n]?mark(n):dots[n].map(i=>'<b class="dot'+i+'"></b>').join(''))+'</span>';
  return {icon,piece,cube,marks};
})();
