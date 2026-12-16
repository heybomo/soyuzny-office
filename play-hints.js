// The engine is the sole source of legal moves, including restrictions
// from a particular roll, a spent charge, promotion or castling.
const PlayHints=(()=>{
  const names={quiet:'Манёвр',vanguard:'Авангард',blue:'Полёт',violet:'Резерв',gold:'Импульс'};
  const modes={
    classic:'Три пустые грани пропускают ход. Точки дают 1, 2 или 3 хода разными фигурами.',
    tactics:'Манёвр даёт ход без взятия. Авангард — ход пешкой или конём. Одна пустая грань пропускает ход.',
    energy:'Полёт даёт ход без взятия. Копите заряды, чтобы добавить ход или пойти одной фигурой дважды.',
    chaos:'Каждый пятый бросок меняет правила на один ход. Событие видно до броска. Даже пустая грань в этот раз даст ход.',
    last:'Удержите белого короля в живых 15 раундов. Каждые три раунда к чёрным приходит подкрепление. У врага нет короля, у кубика нет пустых граней.',
    shuffle:'Одна из 960 симметричных позиций. Слоны на разных цветах, король между ладьями. Для рокировки нажмите на короля, затем на выбранную ладью.',
    mirror:'Бросок белых задаёт результат и для чёрных. Бросьте кубик за чёрных, чтобы повторить грань. После пары бросков белые бросают заново.',
    captains:'Выберите короля. Рывок переносит его на две клетки по прямой или диагонали без взятия. Натиск берёт врага ходом коня. Каждый приём доступен один раз за партию.'
  };
  const events={
    storm:['Штурм','Добавьте один ход к броску. Ходите разными фигурами.'],
    echo:['Эхо','Сделайте два хода при любой грани. Можно дважды пойти одной фигурой, кроме участников рокировки.'],
    truce:['Перемирие','Сделайте три хода разными фигурами без взятия при любой грани.'],
    cavalry:['Конница','Любая фигура может также прыгать как конь. Пустая грань даёт один ход.']
  };
  const detail={
    0:'Ход переходит сопернику. В этот раз вы не двигаете фигуры.',
    1:'Сделайте один ход любой доступной фигурой. Можно взять фигуру соперника.',
    2:'Сделайте два хода разными фигурами. После первого хода выберите другую фигуру.',
    3:'Сделайте до трёх ходов. Для каждого хода выбирайте новую фигуру.',
    quiet:'Передвиньте одну свою фигуру на свободную клетку. Брать фигуры соперника в этот ход нельзя.',
    vanguard:'Сделайте один ход пешкой или конём. Брать фигуры можно. Если ходов пешкой и конём нет, действует «Манёвр».',
    blue:'Передвиньте одну свою фигуру на пустую клетку. Брать фигуры соперника нельзя. Заряд при этом не тратится.',
    violet:'Вы получаете заряд, а ход переходит сопернику. После броска с точками нажмите на ромб до первого хода. Это даст дополнительный ход другой фигурой.',
    gold:'Вы получаете заряд, а ход переходит сопернику. После броска с точками нажмите на молнию до первого хода. Одна фигура сможет пойти дважды. Участники рокировки повторно не ходят.'
  };
  function restricted(g){
    const f=Game.face(g);
    if(g.event==='truce')return 'truce';
    if(f==='vanguard'){
      const advance=Game.moves(g).some(m=>['n','p'].includes(g.b[m.from].t));
      return advance?'vanguard':'fallback';
    }
    if((f==='violet'||f==='gold')&&g.dice[0].n)return 'full';
    return f==='quiet'||f==='blue'?'quiet':null;
  }
  const noCapture=g=>['full','fallback','quiet','truce'].includes(restricted(g));
  function caption(g){
    const die=g.dice[0],f=Game.face(g),rule=restricted(g);
    if(g.event)return events[g.event][0]+' · '+g.steps.length+' / '+die.n;
    if(f===0)return 'Очередь соперника';
    if(!die.n)return 'Заряд получен';
    if(die.n===g.steps.length)return die.n===1?'Ход сделан':'Ходы сделаны';
    if(rule==='vanguard')return 'Пешка или конь';
    if(rule==='full')return 'Запас полон';
    if(rule==='fallback')return 'Вместо него — манёвр';
    if(rule==='quiet')return '1 ход без взятия';
    if(die.boost)return names[die.boost]+' · '+g.steps.length+' / '+die.n;
    return die.n===1?'Любая фигура':'Сделано '+g.steps.length+' из '+die.n;
  }
  // An example is a preview, never a commitment. Respect a player's
  // selected piece. Prefer a move that gets a threatened king out of danger.
  function example(g,selected){
    const choices=Game.moves(g).filter(m=>selected===null||m.from===selected);
    if(!choices.length)return null;
    let best=null,score=-Infinity;
    for(const move of choices){
      const next=Game.take(g,move);
      const safe=!Game.threats(next,g.side).length;
      const center=7-Math.abs(3.5-move.to%8)-Math.abs(3.5-(move.to>>3));
      const rank=(next.winner===g.side?100:0)+(safe?20:0)+center+
        (g.b[move.from].t==='p'?1:0)+(move.castle?1:g.b[move.to]?2:0);
      if(rank>score){best=move;score=rank;}
    }
    return best;
  }
  function prompt(g,sel,sample){
    const rule=restricted(g);
    if(sample){
      const label=Game.typeNames[g.b[sample.from].t]+' '+Game.coord(sample.from);
      if(sample.castle?.king!==undefined)return label+' — нажмите на ладью '+Game.coord(sample.to)+' для рокировки.';
      return label+' — нажмите '+Game.coord(sample.to)+(g.b[sample.to]?', чтобы взять фигуру.':', чтобы сделать ход.');
    }
    if(sel!==null){
      const tag=Game.typeNames[g.b[sel].t]+' '+Game.coord(sel)+'. ';
      if(noCapture(g))return tag+'Нажмите на пустую клетку с точкой.';
      const hits=Game.moves(g).filter(m=>m.from===sel);
      if(hits.some(m=>m.skill==='dash'||m.skill==='strike')){
        return tag+(hits.some(m=>m.skill==='dash')?'Золотой ромб — рывок. ':'')+
          (hits.some(m=>m.skill==='strike')?'Золотое кольцо — натиск.':'');
      }
      if(hits.some(m=>m.skill==='cavalry'))return tag+'Золотые метки — прыжки конём.';
      if(hits.every(m=>g.b[m.to]))return tag+'Нажмите на фигуру в красном кольце.';
      if(hits.some(m=>g.b[m.to]))return tag+'Выберите точку или возьмите фигуру в кольце.';
      return tag+'Нажмите на клетку с точкой.';
    }
    if(g.event==='truce')return 'Перемирие. Ходите на пустые клетки разными фигурами.';
    if(g.event==='echo')return g.steps[0]?.castle?'Выберите фигуру, которая не участвовала в рокировке.':
      g.steps.length?'Можно пойти той же фигурой или другой.':'Можно дважды пойти одной фигурой.';
    if(g.event==='cavalry')return 'Выберите фигуру. Она может ходить как обычно или прыгнуть конём.';
    if(rule==='vanguard')return 'Выберите отмеченную пешку или коня. Можно брать фигуры соперника.';
    if(rule==='full')return 'Сделайте ход на пустую клетку. Брать фигуры нельзя.';
    if(rule==='fallback')return 'Нет ходов пешкой или конём. Передвиньте другую фигуру без взятия.';
    if(rule==='quiet')return 'Выберите фигуру с голубой меткой и нажмите на пустую клетку с точкой. Брать нельзя.';
    return '';
  }
  return {names,detail,modes,events,noCapture,restricted,caption,example,prompt};
})();
