// Local decoration only. Livery.init belongs to Shnardy and is never called here.
(() => {
  'use strict';
  if (typeof Livery === 'undefined') return;

  // Same automatic scenery as Studio.match, without starting the 3D dice studio.
  const scenery = {
    north: ['north','ice','gzhel','winter','orbit'],
    hearth: ['draniki','bulba','flax','tea','berry'],
    field: ['tractors','honey','storks'],
    bonfire: ['kupala','forest'],
    yard: ['folk','train','capitals'],
    palace: ['empire','heroes']
  };
  const photos = new Map(Object.entries(scenery).flatMap(([scene,ids]) =>
    ids.map(id => [id,scene])));
  const sets = new Map(Livery.sets.map(t => [t.id,t]));
  const photo = (id,small) => 'url("tables/'+(photos.get(id)||'palace')+(small?'-small':'')+'.webp?v=17")';
  function effect(id) {
    if (!sets.has(id)) return 'classic';
    if (['north','ice','gzhel','winter','storks'].includes(id)) return 'north';
    if (['orbit','kupala'].includes(id)) return 'cosmos';
    if (['tractors','train','capitals'].includes(id)) return 'neon';
    if (['bulba','draniki','honey','tea','berry'].includes(id)) return 'candy';
    return 'heroes';
  }

  // The two chess squares become the outer track. The inner tracks pick up
  // the engraved metal and the banner, in the same order as the score legend.
  function mix(a,b,t) {
    return '#'+[0,2,4].map(i => {
      const n = parseInt(a.slice(i,i+2),16), m = parseInt(b.slice(i,i+2),16);
      return Math.round(n+(m-n)*t).toString(16).padStart(2,'0');
    }).join('');
  }
  const boards = Object.fromEntries(Livery.sets.map(t => [t.id,{
    name:t.name, ink:'#'+t.rim, rim:'#'+t.trim,
    core:'#'+t.deep, glow:mix(t.flag,t.pale,.36),
    tiles:[
      ['#'+t.deep,mix(t.deep,t.pale,.53)],
      [mix(t.rim,t.trim,.52),mix(t.deep,t.trim,.86)],
      ['#'+t.flag,mix(t.flag,t.pale,.3)]
    ]
  }]));

  function clear(el) {
    delete el.dataset.table;
    el.style.removeProperty('--table-bg');
    el.style.removeProperty('--table-crest');
  }
  function tint(el,id) {
    const t = sets.get(id);
    if (!t) return clear(el);
    if (el.dataset.table === id) return;
    el.dataset.table = id;
    el.style.setProperty('--table-bg',photo(id,false));
    const crest = Livery.crest(t).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
      .replaceAll('currentColor','#'+t.trim).replaceAll('var(--rim)','#'+t.rim)
      .replaceAll('var(--flag)','#'+t.flag);
    el.style.setProperty('--table-crest','url("data:image/svg+xml,'+encodeURIComponent(crest)+'")');
  }
  function decorate(button,id) {
    const t = sets.get(id);
    if (!t || button.dataset.table === id) return;
    button.dataset.table = id;
    button.title = t.name+' · '+t.region;
    button.style.setProperty('--card-bg',photo(id,true));
    button.style.setProperty('--card-ink','#'+t.rim);
    button.style.setProperty('--card-metal','#'+t.trim);
    button.style.setProperty('--flag','#'+t.flag);
    button.insertAdjacentHTML('beforeend',Livery.crest(t));
  }

  // Each ornament fits between two numbers. Paths are in thousandths
  // of a board radius, independent of resolution and zoom.
  const ornaments = {
    royal:'M-16 9L-22 -8 -9 0 0 -18 9 0 22 -8 16 9ZM-14 15H14',
    stitch:'M0 -19L19 0 0 19 -19 0ZM0 -7L7 0 0 7 -7 0ZM-29 -6L-23 0 -29 6M29 -6L23 0 29 6',
    wood:'M0 16Q-18 2 0 -17Q18 2 0 16ZM0 16V0M-5 14Q-23 13 -25 -5L-15 0M5 14Q23 13 25 -5L15 0',
    ceramic:'M0 0C-22 -25 22 -25 0 0C27 -20 27 20 0 0C22 25 -22 25 0 0C-27 20 -27 -20 0 0Z',
    stars:'M0 -22L5 -5 22 0 5 5 0 22 -5 5 -22 0 -5 -5Z',
    ice:'M0 -20V20M-17 -10L17 10M-17 10L17 -10M-6 -15L0 -9 6 -15M-6 15L0 9 6 15',
    aurora:'M-27 10L-12 -7 -8 -2 0 -17 14 5 19 0 27 10M-10 12L0 1 10 12',
    reeds:'M0 17V-18M-6 13Q-18 10 -21 -7Q-8 -3 -6 13ZM6 13Q18 10 21 -7Q8 -3 6 13Z',
    furrows:'M-22 14L0 -13 22 14M-9 14L0 3 9 14M-25 1L-14 -12M25 1L14 -12',
    comb:'M-19 0L-10 -16H10L19 0 10 16H-10ZM-8 0L-4 -7H4L8 0 4 7H-4Z',
    rail:'M-25 -7H25M-25 7H25M-15 -13V13M0 -13V13M15 -13V13'
  };
  const glyphs = new Map();
  function trim(c,id) {
    const t = sets.get(id);
    if (!t) return;
    const {ink,rim} = boards[id];
    c.save();
    c.scale(.001,.001);
    const tau = Math.PI*2;
    const ring = (r,color,width) => {
      c.beginPath(); c.arc(0,0,r,0,tau);
      c.strokeStyle = color; c.lineWidth = width; c.stroke();
    };
    // Burnish each edge, leaving the central part of each cell clear.
    for (const r of [272,421,570,718,869]) {
      ring(r-9,ink+'55',11);
      ring(r+8,'#ffffff3b',7);
    }
    const sheen = c.createLinearGradient(-760,-550,660,700);
    ['#ffffff02','#ffffff23','#ffffff00',ink+'22','#ffffff09'].forEach((v,i) =>
      sheen.addColorStop(i/4,v));
    ring(570,sheen,590);
    ring(878,rim+'ae',2);
    ring(959,rim+'9c',2);
    const mini = c.canvas.width < 300;
    if (!mini && !glyphs.has(t.finish)) {
      glyphs.set(t.finish,new Path2D(ornaments[t.finish] || ornaments.royal));
    }
    c.lineJoin = c.lineCap = 'round';
    c.rotate(tau/40);
    for (let n=0; n<20; n++) {
      c.save();
      c.translate(0,-919);
      c.beginPath(); c.arc(0,0,mini?12:26,0,tau);
      c.fillStyle = mini?rim:ink; c.fill();
      if (!mini) {
        c.strokeStyle = rim+'70'; c.lineWidth = 2; c.stroke();
        c.beginPath(); c.moveTo(-49,0); c.lineTo(-29,0); c.moveTo(29,0); c.lineTo(49,0);
        c.strokeStyle = rim+'a1'; c.lineWidth = 3; c.stroke();
        c.strokeStyle = rim; c.lineWidth = 4;
        c.stroke(glyphs.get(t.finish));
      }
      c.restore();
      c.rotate(tau/20);
    }
    c.restore();
  }

  window.TargetTables = {boards,tint,clear,decorate,trim,effect};
})();
