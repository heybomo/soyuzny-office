// Additional fictional newsroom teams. A handoff needs both colleagues in
// the same place. Their conversations can also involve the player.
window.OfficeCrew=(()=>{
  const cast={
    copy:['Нина','Корректор','Спросить, где буква «ё»','Сбежала за двумя точками. Без них её никто не узнаёт.'],
    fact:['Глеб','Редактор','Проверить слух, что уже пятница','Два независимых календаря опровергли. Я тоже расстроен.'],
    field:['Ваня','Репортёр','Спросить, как там на месте','Нахожусь в эпицентре обеда. Ситуация горячая.'],
    crew:['Зоя','Оператор','Предложить панораму бутерброда','Весь не влезает. Давай съедим края.'],
    anchor:['Фёдор','Ведущий','Попросить объявить перерыв торжественно','Вы смотрите «Союзный». Прямо сейчас — долгожданная встреча с чаем!'],
    stylist:['Мила','Стилист','Подобрать галстук для микрофона','К нему лучше бабочку. Он и так связан проводом.'],
    design:['Лев','Дизайнер','Предложить сделать логотип погромче','Пусть коллеги из звука пришлют цвет громкости.'],
    cut:['Алёна','Монтажёр','Заказать плавный переход в отпуск','Сделаю через затемнение. Закрывай глаза!'],
    driver:['Рома','Водитель','Заказать машину до кофемашины','В центре пробка из двух продюсеров. Пешком быстрее.'],
    shoot:['Семён','Оператор','Снять материал одним дублем','Конечно! Назовём двадцатый дубль «Первый».'],
    producer2:['Соня','Продюсер','Позвать в эфир человека из завтрашнего дня','Он уже отказался. Сказал, что вчера всё видел.'],
    coord:['Марк','Координатор','Забронировать свободную минуту','На среду есть окошко между 12:00 и 12:00. Успеешь?'],
    archive:['Рита','Архивист','Найти запись первой планёрки','Она ещё идёт. Кассету пока не перематываем.'],
    intern:['Коля','Стажёр','Выдать задание принести чистый эфир','Нести в стакане или всё-таки по кабелю?'],
    sound2:['Майя','Звукорежиссёр','Добавить бархата в голос','Тогда с тебя два метра ткани на весь выпуск.'],
    light:['Яша','Осветитель','Попросить светлое будущее','Держи. Я поставил яркость на семьдесят процентов.'],
    plan:['Варя','Редактор','Перенести дедлайн на после обеда','Гениально. С этого дня мы не обедаем!'],
    stage:['Лада','Постановщик','Выпустить в студию Титра','Только если у него будет свой маленький стул.']
  };
  // Each pair alternates who initiates the conversation.
  const duos=[
    ['copy','fact','Сверяют текст','Правки к подводке','Запятая здесь?','Теперь на месте!','Текст вычитан?','Можно в эфир!'],
    ['field','crew','Готовят выезд','План съёмки','Берём общий план?','И крупный тоже!','Камера готова!','Выезжаем!'],
    ['anchor','stylist','Готовятся к записи','Образ ведущего','Галстук ровно?','Чуть левее… Вот!','Пиджак готов!','Спасибо!'],
    ['design','cut','Собирают графику','Плашка героя','Титр подойдёт?','Ставлю в кадр!','Есть новый план.','Сдвину плашку.'],
    ['driver','shoot','Проверяют технику','Список техники','Всё загрузили?','Да, штатив здесь.','Нужен свет!','В багажнике.'],
    ['producer2','coord','Сверяют график','Бронь студии','Гость к трём?','Встречу внизу!','Есть окно!','Беру студию.'],
    ['archive','intern','Ищут хронику','Архивные кадры','Вот эта запись?','Да! Оцифрую.','Нашёл кассету!','Сверим дату.'],
    ['sound2','light','Проверяют студию','Лист репетиции','Слышу фон…','Выключил прибор.','Свет готов.','Звук тоже!'],
    ['plan','stage','Планируют эфир','Порядок сюжетов','Финал в студии?','Вывожу ведущих!','Сменим декор?','Есть пять минут.']
  ];
  // Two adjacent places for each meeting, facing across the same visual row.
  const places=[
    [[7,3],[8,2]], [[1,8],[2,7]], [[12,8],[13,7]],
    [[4,7],[3,7]], [[14,14],[15,13]], [[7,12],[7,13]],
    [[8,1],[9,2]], [[6,2],[6,3]], [[9,12],[9,11]], [[6,5],[7,5]], [[12,9],[13,8]], [[8,5],[9,5]]
  ];
  const byId=Object.fromEntries(duos.flatMap((d,i)=>d.slice(0,2).map((id,j)=>[id,[i,j]])));
  function start(actor,free){
    return duos.map(([a,b],i)=>{
      const start=places[i];
      for(const p of start)if(!free(...p))throw Error('Office meeting point is occupied: '+p.join(','));
      return {people:[actor(a,start[0]),actor(b,start[1])],i,index:i,wait:i%3===1?1+i*.45:0,turn:0,walking:false,travel:i%3===2?2:0}
    })
  }
  function tick(groups,dt,goal,walk,path,say){
    for(const g of groups){
      const [a,b]=g.people,duo=duos[g.i];
      if(g.people.includes(goal))continue;
      if(g.walking){
        for(const who of g.people)walk(who,dt,2.4+g.i%3*.22);
        if(!a.route.length&&!b.route.length){
          g.walking=false;g.wait=0;g.travel=0
        }
        continue
      }
      g.wait-=dt;
      a.dx=b.u-a.u;b.dx=-a.dx;a.dy=b.dy=0;
      for(const who of g.people){who.moving=false;who.working=true}
      if(g.wait>0)continue;
      const j=g.turn%2,who=g.people[j];
      if(!g.travel){
        g.speak=groups.filter(o=>o.people.some(p=>p.talking)).length<2;
        if(g.speak){who.talking=true;say(who,duo[4+j*2],2.2)}g.wait=2.35;g.travel=1
      }else if(g.travel===1){
        if(g.speak)say(g.people[1-j],duo[5+j*2],2.1);g.wait=3.4+g.i%4;g.travel=2
      }else{
        who.talking=false;g.turn++;g.travel=0;g.walking=true;
        // A shared permutation distributes meetings between the studio corridor,
        // production floor, reading tables and the coffee area.
        let k=(g.index+4+g.turn)%places.length;
        while(groups.some(p=>p.index===k))k=(k+1)%places.length;
        g.index=k;
        g.people.forEach((person,k)=>{
          const [x,y]=places[g.index][(k+g.turn)%2];
          person.route=path(person,{x,y})
        })
      }
    }
  }
  function describe(groups,id){
    const [i,j]=byId[id],g=groups[i],partner=duos[i][1-j];
    const name=cast[partner][0],task=g.walking?'Идёт на встречу':duos[i][2];
    return {task,line:(g.walking?'У нас встреча по работе. ':'Мы сверяем материалы. ')+
      'У меня на очереди «'+duos[i][3]+'». Второй участник — '+name+'.',partner,detail:duos[i][3],actions:[],urgent:false}
  }
  function draw(groups,ctx){
    for(const g of groups){
      if(g.walking||g.travel!==2||g.wait<2.2)continue;
      const a=g.people[g.turn%2],b=g.people[1-g.turn%2];
      const f=1-Math.min(1,(g.wait-2.2)/(1.2+g.i%4));
      const x=Math.round(a.u+(b.u-a.u)*f)-5,y=Math.round(a.v-21-Math.sin(f*Math.PI)*12);
      ctx.fillStyle='#192455';ctx.fillRect(x-1,y-1,13,10);
      ctx.fillStyle='#ffe481';ctx.fillRect(x,y,11,8);
      ctx.fillStyle='#fffef1';ctx.fillRect(x+1,y+1,9,5);
      ctx.fillStyle='#5886be';ctx.fillRect(x+2,y+2,7,1);ctx.fillRect(x+2,y+4,4,1)
    }
  }
  return {cast,start,tick,describe,draw}
})();
