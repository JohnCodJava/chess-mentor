// Все позиции создаются на устройстве. В подсказках и при оценке используется одна и та же доска.
window.Lessons = (() => {
  const {ChessBoard, sqName, sqIndex} = window.MentorChess;
  const squares = Array.from({length:64}, (_, i) => sqName(i));
  const pick = list => list[Math.floor(Math.random()*list.length)];
  const distance = (a,b) => Math.max(Math.abs(a%8-b%8),Math.abs((a>>3)-(b>>3)));
  const jumps = square => {
    const i = sqIndex(square);
    return squares.filter((s,j) => Math.abs(i%8-j%8)*Math.abs((i>>3)-(j>>3)) === 2);
  };
  function route(start,goal) {
    const paths = [[start]], visited = new Set([start]);
    for (const path of paths) {
      const last = path[path.length-1];
      if (last===goal) return path;
      for (const next of jumps(last)) {
        if (!visited.has(next)) { visited.add(next); paths.push([...path,next]); }
      }
    }
  }
  function board() {return new ChessBoard('8/8/8/8/8/8/8/8 w - - 0 1');}
  function put(b,p,filter=()=>true) {
    const s = pick(squares.filter((s,i)=>!b.get(s)&&filter(i,s)));
    if(s) b.board[sqIndex(s)]=p;
    return s;
  }
  function mate() {
    const b=board();
    const king=put(b,'bk',i=>[0,7].includes(i%8)||[0,7].includes(i>>3));
    const k=sqIndex(king);
    if(Math.random()<.45 && k<8) {
      for(let c=Math.max(0,k-1);c<=Math.min(7,k+1);c++) b.board[8+c]='bp';
      put(b,'wk',i=>distance(i,k)>2 && (i>>3)>2);
    } else {
      put(b,'wk',i=>distance(i,k)===2);
    }
    put(b,pick(['wr','wq']));
    if(Math.random()<.5) put(b,pick(['wb','wn']),i=>(i>>3)>0&&(i>>3)<7);
    if(b.inCheck('b')||b.inCheck('w')) return;
    const answers=[];
    for(const m of b.legalMoves()){
      const test=b.clone();test.applyRaw(m);
      if(test.isCheckmate()) answers.push(sqName(m.from)+sqName(m.to));
    }
    if(!answers.length)return;
    return {fen:b.fen(),tag:'МАТ В ОДИН',title:'Мат в один ход',desc:'Найди шах, от которого нет защиты.',answers,from:answers[0].slice(0,2),to:answers[0].slice(2),hint1:'Где король соперника? Проверь все поля рядом с ним.',hint2:'Ищи шах, после которого король не сможет уйти, закрыться или взять фигуру.',success:'Мат! У короля нет ни одного ответа на шах.'};
  }
  function detective(save=false) {
    const b=board();
    put(b,'wk');put(b,'bk');
    put(b,pick(['br','bb']));
    const target=put(b,save?'wn':pick(['wr','wn','wb','wq']),(i)=>b.isAttacked(i,'b')&&distance(i,b.kingSquare('b'))>1);
    if(!target || b.inCheck('w')||b.inCheck('b')||!b.legalMoves('b').some(m=>sqName(m.to)===target)) return;
    if(!save) {
      const other=put(b,pick(['wr','wb','wn']),i=>!b.isAttacked(i,'b'));
      if(!other||b.inCheck('b'))return;
      const captures=b.legalMoves('b').filter(m=>m.capture);
      if(!captures.length||captures.some(m=>sqName(m.to)!==target))return;
      return {fen:b.fen(),tag:'ВНИМАТЕЛЬНОСТЬ',title:'Найди фигуру под ударом',desc:'Кого из белых может взять соперник?',target,hint1:'Найди чёрную ладью или слона и проследи линию атаки.',hint2:'Проверь, какая белая фигура стоит первой на линии атаки.',success:'Верно! Ты заметила угрозу.'};
    }
    const move=b.legalMoves().find(m=>{
      if(sqName(m.from)!==target)return false;
      const next=b.clone();next.applyRaw(m);return !next.isAttacked(m.to,'b');
    });
    if(move)return {fen:b.fen(),kind:'save',tag:'ЗАЩИТА',title:'Спаси коня',desc:'Переведи коня на безопасную клетку.',from:target,to:sqName(move.to),hint1:'Проследи линию атаки чёрной фигуры.',hint2:'Выбери прыжок, после которого коня нельзя взять.',success:'Теперь конь в безопасности!'};
  }
  function fork(){
    const b=board(),to=pick(squares);
    const targets=jumps(to); // клетки, на которые будет нападать конь
    const choices=[...targets];
    function take(p){const s=choices.splice(Math.floor(Math.random()*choices.length),1)[0];if(s)b.board[sqIndex(s)]=p;return s;}
    if(choices.length<3)return;
    const king=take('bk'),queen=take('bq'),from=take('wn');put(b,'wk',(i,s)=>s!==to);
    if(b.inCheck('w')||b.inCheck('b'))return;
    const answers=b.legalMoves().filter(m=>{
      if(sqName(m.from)!==from)return false;
      const attacked=jumps(sqName(m.to));
      const next=b.clone();next.applyRaw(m);
      return attacked.includes(king)&&attacked.includes(queen)&&!next.legalMoves().some(reply=>reply.to===m.to);
    }).map(m=>from+sqName(m.to));
    if(answers.length)return {fen:b.fen(),tag:'ВИЛКА',title:'Двойная атака конём',desc:'Напади конём на короля и ферзя сразу.',from,to:answers[0].slice(2),answers,hint1:'Найди клетку, откуда конь достаёт обе фигуры.',hint2:'Дай шах конём так, чтобы ферзь тоже оказался под ударом.',success:'Вилка! Конь напал сразу на короля и ферзя.'};
  }
  function castle(){
    const b=board(),short=Math.random()<.5;
    b.board[60]='wk';b.board[short?63:56]='wr';b.castle=short?'K':'Q';
    put(b,'bk',i=>i<16);put(b,'bp',i=>i>=8&&i<24);put(b,'wn',i=>i>=32&&i<56);
    const to=short?'g1':'c1';
    if(b.inCheck('b')||!b.legalMoves().some(m=>m.castle))return;
    return {fen:b.fen(),tag:'БЕЗОПАСНОСТЬ',title:'Укрой короля',desc:'Сделай рокировку.',from:'e1',to,answers:['e1'+to],hint1:'Между королём и ладьёй должен быть свободный путь.',hint2:'Передвинь короля на две клетки к ладье.',success:'Рокировка! Ладья и король переместились вместе.'};
  }
  function knight(){
    const start=pick(squares),goal=pick(squares),best=route(start,goal).length-1;
    if(best<2)return;
    return {start,goal,best,tag:'МАРШРУТ',title:'Конь-путешественник',desc:'Проведи коня к звезде. Кратчайший путь — '+best+' '+(best>=5?'прыжков.':'прыжка.'),hint1:'Конь ходит буквой Г. Ищи путь к звезде.',hint2:'Посмотри, какой прыжок приближает коня к цели.'};
  }
  let recent=[];
  try {recent=JSON.parse(localStorage.getItem('mentor-recent')||'[]');if(!Array.isArray(recent))recent=[];}catch{}
  const build={mate,fork,save:()=>detective(true),castle,detective:()=>detective(false),knight};
  function create(topic) {
    if(!build[topic])throw new Error('Неизвестный тип шахматной задачи: '+topic);
    let fallback=null;
    // Some exercises (e.g. castling) have only two variants. Never spin forever
    // when the recent-exercise history already contains all possible variants.
    for(let attempts=0;attempts<160;attempts++){
      const t=build[topic]();
      if(!t)continue;
      const id=topic+'|'+(t.fen||t.start+t.goal);
      fallback ||= {...t,id};
      if(recent.includes(id))continue;
      recent=[...recent.slice(-255),id];
      try{localStorage.setItem('mentor-recent',JSON.stringify(recent));}catch{}
      return {...t,id};
    }
    if(fallback)return fallback; // Reuse a task rather than freezing the entire tablet.
    throw new Error('Не удалось создать шахматную задачу: '+topic);
  }
  return {create,route};
})();
