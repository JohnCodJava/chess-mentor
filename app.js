/* Шахматный наставник — интерактивная учебная версия, без внешних сервисов. */
(function () {
  'use strict';
  const {ChessBoard,sqIndex,sqName,pieceValue}=window.MentorChess;
  const symbols={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
  const pieceNames={p:'пешка',n:'конь',b:'слон',r:'ладья',q:'ферзь',k:'король'};
  const $=id=>document.getElementById(id);
  const challenges={
    tactic:[
      {id:'mate-rook',tag:'МАТ В ОДИН',title:'Ладья спешит на помощь',desc:'Белые начинают. Найди мат в один ход!',fen:'7k/6pp/8/8/8/8/8/R5K1 w - - 0 1',answers:['a1a8'],from:'a1',to:'a8',hint1:'Король чёрных спрятался в углу. Его собственные пешки мешают ему убежать.',hint2:'Посмотри на ладью на a1. Как занять восьмую горизонталь?',success:'Блестяще! Ладья на a8 ставит мат. Королю некуда уйти.'},
      {id:'mate-back',tag:'МАТ В ОДИН',title:'Мат по последней линии',desc:'Найди ход ладьёй, от которого король не спасётся.',fen:'6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1',answers:['e1e8'],from:'e1',to:'e8',hint1:'Пешки чёрных закрыли выход своему королю.',hint2:'Ладья может попасть на восьмую горизонталь. Откуда она даст шах?',success:'Отлично! Это мат по последней горизонтали. Теперь ты знаешь важную комбинацию.'},
      {id:'fork-knight',tag:'ВИЛКА',title:'Двойная атака конём',desc:'Напади одновременно на короля и ферзя.',fen:'2q1k3/8/8/5N2/8/8/8/6K1 w - - 0 1',answers:['f5d6'],from:'f5',to:'d6',hint1:'Конь может атаковать сразу две фигуры. Найди клетку, откуда он нападёт на обе.',hint2:'Попробуй перевести коня с f5 на d6.',success:'Здорово! Конь на d6 атакует короля и ферзя. Это называется вилкой.'},
      {id:'save-knight',tag:'ЗАЩИТА',title:'Спаси своего коня',desc:'Чёрный слон атакует коня. Уведи коня на безопасную клетку.',fen:'6k1/8/8/4b3/8/2N5/8/6K1 w - - 0 1',kind:'save',piece:'n',from:'c3',to:'e4',hint1:'Слон чёрных идёт по диагонали e5 — d4 — c3.',hint2:'Конь может перепрыгнуть в безопасное место. Например, с c3 на e4.',success:'Молодец! Ты заметила нападение и спасла коня.'},
      {id:'castle-kingside',tag:'БЕЗОПАСНОСТЬ',title:'Спрячь своего короля',desc:'Сделай короткую рокировку белыми.',fen:'4k2r/8/8/8/2B5/5N2/8/R3K2R w KQk - 0 1',answers:['e1g1'],from:'e1',to:'g1',hint1:'Король может сделать особенный ход вместе с ладьёй.',hint2:'Нажми на короля e1, затем на g1. Ладья передвинется сама.',success:'Отлично! Рокировка помогает укрыть короля и ввести ладью в игру.'}
    ],
    detective:[
      {id:'detect-queen',tag:'ШАХМАТНЫЙ ДЕТЕКТИВ',title:'Кто под угрозой?',desc:'Нажми на белую фигуру, которую сейчас может взять соперник.',fen:'3r2k1/8/8/8/3Q4/8/8/6K1 w - - 0 1',target:'d4',hint1:'Чёрная ладья смотрит вдоль вертикальной линии.',hint2:'Посмотри на клетку d4. Какая белая фигура стоит там?',success:'Верно! Ферзь на d4 находится под ударом ладьи на d8.'},
      {id:'detect-knight',tag:'ШАХМАТНЫЙ ДЕТЕКТИВ',title:'Найди опасность',desc:'Чёрный слон угрожает фигуре белых. Нажми на неё.',fen:'6k1/8/8/4b3/8/2N5/8/6K1 w - - 0 1',target:'c3',hint1:'Слоны ходят по диагонали.',hint2:'Проследи диагональ от чёрного слона e5 до c3.',success:'Правильно! Слон на e5 атакует коня на c3.'},
      {id:'detect-rook',tag:'ШАХМАТНЫЙ ДЕТЕКТИВ',title:'Следи за ладьёй',desc:'Какая белая фигура стоит под ударом чёрной ладьи?',fen:'2r3k1/8/8/8/8/2B5/8/6K1 w - - 0 1',target:'c3',hint1:'Ладья видит клетки по вертикали и горизонтали.',hint2:'Проверь вертикаль c. Там стоит белый слон.',success:'Ты заметила! Чёрная ладья c8 атакует белого слона c3.'}
    ]
  };
  const knightRoutes=[
    {id:'knight-b1',start:'b1',goal:'e7',best:3,title:'Конь идёт в гости',desc:'Доберись конём с b1 до звезды на e7.',hint1:'Конь ходит буквой «Г»: две клетки в одну сторону и одну поперёк.',hint2:'Попробуй путь b1 — c3 — d5 — e7.'},
    {id:'knight-g1',start:'g1',goal:'d4',best:2,title:'Два прыжка коня',desc:'Доберись с g1 до d4. Можно за два прыжка!',hint1:'Сначала найди клетку, откуда конь сможет допрыгнуть до d4.',hint2:'Путь: g1 — f3 — d4.'},
    {id:'knight-a1',start:'a1',goal:'h8',best:6,title:'Большое приключение',desc:'Проведи коня от a1 до h8. Попробуй сделать это за шесть ходов.',hint1:'Двигайся к цели маленькими прыжками буквой «Г».',hint2:'Один из маршрутов: a1 — b3 — c5 — d7 — f8 — g6 — h8.'}
  ];
  const modes={tactic:{eyebrow:'УЧИМСЯ НАХОДИТЬ ХОД',counter:'ЗАДАНИЕ'},detective:{eyebrow:'СМОТРИ ВНИМАТЕЛЬНО',counter:'РАССЛЕДОВАНИЕ'},knight:{eyebrow:'УПРАЖНЕНИЯ С ФИГУРАМИ',counter:'МАРШРУТ'},game:{eyebrow:'ПАРТИЯ С ТРЕНЕРОМ',counter:'ИГРА'},parent:{eyebrow:'РОДИТЕЛЬСКАЯ ПАНЕЛЬ',counter:'ПРОГРЕСС'}};
  const initialStats=()=>({solved:0,attempts:0,errors:0,streak:0,bestStreak:0,completed:[],topics:{}});
  function restoreStats(){try{const data=JSON.parse(localStorage.getItem('chess-mentor-stats')||'null');return data?{...initialStats(),...data,completed:Array.isArray(data.completed)?data.completed:[],topics:data.topics||{}}:initialStats();}catch{return initialStats();}}
  const state={mode:'tactic',indices:{tactic:0,detective:0,knight:0},engine:null,selected:null,knightSquare:'b1',knightMoves:0,knightTrail:[],lastMove:null,arrow:null,solved:false,busy:false,attemptsOnTask:0,hints:0,quickMistakes:0,focusPending:false,pendingMove:null,focusMove:null,voice:true,currentMessage:'',botTimer:null,noticeTimer:null,stats:restoreStats(),lastTaskStart:Date.now(),lastAttemptTime:0,taskVersion:0};
  try{state.voice=localStorage.getItem('chess-mentor-sound')!=='off';}catch{}
  function saveStats(){try{localStorage.setItem('chess-mentor-stats',JSON.stringify(state.stats));}catch{}}
  function announce(msg,speak=true){state.currentMessage=msg;$('coach-text').textContent=msg;if(!speak||!state.voice||!('speechSynthesis' in window))return;
    try{window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(msg);u.lang='ru-RU';u.rate=.91;u.pitch=1.08;u.volume=1;
      const voices=window.speechSynthesis.getVoices();u.voice=voices.find(v=>/^ru[-_]/i.test(v.lang)&&v.localService)||voices.find(v=>/^ru[-_]/i.test(v.lang))||null;
      window.speechSynthesis.speak(u);
    }catch(e){console.warn('Озвучка недоступна:',e);}}
  function task(){if(state.mode==='knight')return knightRoutes[state.indices.knight%knightRoutes.length];return challenges[state.mode]?.[state.indices[state.mode]%challenges[state.mode].length]||null;}
  function toast(text){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(state.noticeTimer);state.noticeTimer=setTimeout(()=>t.classList.remove('show'),2300);}
  function resetCurrent(shouldSpeak=true){clearTimeout(state.botTimer);state.taskVersion++;state.selected=null;state.lastMove=null;state.arrow=null;state.solved=false;state.busy=false;state.attemptsOnTask=0;state.hints=0;state.pendingMove=null;state.focusMove=null;state.lastTaskStart=Date.now();state.lastAttemptTime=0;
    if(state.mode==='game'){state.engine=new ChessBoard();}
    else if(state.mode==='knight'){const t=task();state.engine=null;state.knightSquare=t.start;state.knightMoves=0;state.knightTrail=[t.start];}
    else if(task())state.engine=new ChessBoard(task().fen);
    if(state.mode!=='parent'){
      const intro=state.mode==='game'?'Сыграем! Ты играешь белыми. Перед каждым ходом проверь, нет ли опасности.':state.mode==='knight'?'Найди путь буквой «Г». Нажми на коня, затем на клетку.':state.mode==='detective'?'Стань шахматным детективом! Найди фигуру под угрозой.':'Смотри внимательно на доску. Найди подходящий ход.';
      announce(intro,shouldSpeak);
    }
    render();}
  function changeMode(mode){if(!modes[mode])return;state.mode=mode;document.querySelectorAll('.nav-item').forEach(el=>{el.classList.toggle('active',el.dataset.mode===mode);el.setAttribute('aria-current',el.dataset.mode===mode?'page':'false');});
    $('playing-area').classList.toggle('hidden',mode==='parent');$('parent-area').classList.toggle('hidden',mode!=='parent');
    if(mode==='parent'){clearTimeout(state.botTimer);renderParent();announce('Здесь взрослые могут посмотреть, как идут тренировки.',false);return;}
    resetCurrent(true);
  }
  function nextTask(){if(state.mode==='game'){resetCurrent();return;}if(state.mode==='parent')return;state.indices[state.mode]++;resetCurrent();}
  function getKnightMoves(square){const idx=sqIndex(square),r=Math.floor(idx/8),c=idx%8;return [[-2,-1],[-2,1],[2,-1],[2,1],[-1,-2],[1,-2],[-1,2],[1,2]].map(([dr,dc])=>[r+dr,c+dc]).filter(([rr,cc])=>rr>=0&&rr<8&&cc>=0&&cc<8).map(([rr,cc])=>sqName(rr*8+cc));}
  function sqPiece(square){return state.mode==='knight'?(square===state.knightSquare?'wn':null):state.engine?.get(square)||null;}
  function validDestinations(){if(!state.selected)return [];
    if(state.mode==='knight')return getKnightMoves(state.knightSquare);
    if(state.mode==='detective')return [];
    if(state.engine&&state.engine.turn==='w'&&!state.solved&&!state.busy)return state.engine.legalMoves().filter(m=>sqName(m.from)===state.selected).map(m=>sqName(m.to));
    return [];
  }
  function renderBoard(){const board=$('board');board.innerHTML='';const destinations=validDestinations();const arrow=state.arrow;
    const myKingSquare=state.engine?.kingSquare('w');const kingChecked=state.engine?.inCheck('w')&&myKingSquare>=0?sqName(myKingSquare):null;
    for(let i=0;i<64;i++){
      const r=Math.floor(i/8),c=i%8,square=sqName(i),p=sqPiece(square);
      const btn=document.createElement('button');btn.type='button';btn.className='square '+((r+c)%2?'dark':'light');btn.dataset.square=square;
      btn.setAttribute('aria-label',`${square}${p?' — '+(p[0]==='w'?'белая ':'чёрная ')+pieceNames[p[1]]:''}`);
      if(state.selected===square)btn.classList.add('selected');
      if(destinations.includes(square))btn.classList.add(p?'capture-possible':'possible');
      if(state.mode==='knight'&&square===task().goal)btn.classList.add('goal-square');
      if(state.lastMove&&(square===state.lastMove.from||square===state.lastMove.to))btn.classList.add(square===state.lastMove.from?'last-from':'last-to');
      if(arrow&&(square===arrow.from||square===arrow.to))btn.classList.add(square===arrow.from?'hint-from':'hint-to');
      if(kingChecked&&square===kingChecked)btn.classList.add('check-square');
      if(p){const piece=document.createElement('span');piece.className='piece '+(p[0]==='w'?'white':'black');piece.textContent=symbols[p];piece.setAttribute('aria-hidden','true');btn.appendChild(piece);}
      if(c===0){const rlab=document.createElement('span');rlab.className='rank-label';rlab.textContent=8-r;btn.appendChild(rlab);}
      if(r===7){const flab=document.createElement('span');flab.className='file-label';flab.textContent='abcdefgh'[c];btn.appendChild(flab);}
      btn.addEventListener('click',()=>handleSquare(square));board.appendChild(btn);
    }
    const line=$('arrow-line');if(arrow){let [from,to]=[arrow.from,arrow.to].map(sqIndex);const x1=(from%8+.5)*12.5,y1=(Math.floor(from/8)+.5)*12.5,x2=(to%8+.5)*12.5,y2=(Math.floor(to/8)+.5)*12.5;line.setAttribute('x1',x1);line.setAttribute('y1',y1);line.setAttribute('x2',x2);line.setAttribute('y2',y2);line.style.display='';}else line.style.display='none';
  }
  function render(){const mode=state.mode;if(mode==='parent'){renderParent();return;}const t=task();
    $('mode-eyebrow').textContent=mode==='game'?'ИГРАЕМ И УЧИМСЯ':t.tag||modes[mode].eyebrow;
    $('lesson-title').textContent=mode==='game'?'Моя шахматная партия':t.title;
    $('lesson-subtitle').textContent=mode==='game'?'Ты играешь белыми. Побеждай с умом, а не со спешкой.':t.desc;
    $('task-counter').textContent=mode==='game'?'♟ ♟ ♟':`${state.indices[mode]%((mode==='knight'?knightRoutes:challenges[mode]).length)+1} / ${(mode==='knight'?knightRoutes:challenges[mode]).length}`;
    $('board-topline').textContent=mode==='knight'?'Конь делает прыжок':mode==='detective'?'Найди фигуру под ударом':state.solved?'Отличная работа!':state.engine?.turn==='w'?'Твой ход · белые':'Ход соперника · чёрные';
    $('clock-indicator').textContent=mode==='knight'?`Прыжков: ${state.knightMoves}`:state.solved?'⭐ Задание решено':'Без спешки 🌿';
    $('position-caption').textContent=mode==='detective'?'Нажми на фигуру под угрозой':mode==='knight'?'Нажми на коня, затем на новую клетку':state.solved?'Здорово! Можно идти дальше.':'Нажми на фигуру, затем на клетку';
    $('next-btn').textContent=mode==='game'?(state.pendingMove?'Всё равно сходить →':'Новая партия →'):state.solved?'Следующее задание →':'Другое задание →';
    $('reset-btn').textContent=mode==='game'?'↺ Новая партия':'↺ Начать заново';
    $('hint-btn').disabled=state.solved||mode==='game'&&state.engine?.turn==='b';
    $('show-btn').disabled=mode==='game'&&!state.pendingMove&&state.engine?.turn==='b';
    renderBoard();renderProgress();}
  function renderProgress(){const total=challenges.tactic.length+challenges.detective.length+knightRoutes.length;const done=state.stats.completed.length;const percent=Math.round(Math.min(100,done/total*100));
    $('star-count').textContent=state.stats.solved;$('progress-percent').textContent=percent+'%';$('progress-fill').style.width=percent+'%';
    $('progress-desc').textContent=`${done} из ${total} разных заданий выполнено`;
  }
  function renderParent(){const st=state.stats;$('stat-solved').textContent=st.solved;$('stat-attempts').textContent=st.attempts;$('stat-errors').textContent=st.errors;$('stat-streak').textContent=st.bestStreak;
    const topics=Object.entries(st.topics||{}).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).map(([topic,n])=>`${topic}: ${n}`);
    $('parent-summary').textContent=topics.length?`Выполнено по темам — ${topics.join('; ')}. Ошибки — повод потренироваться, а не оценка способностей.`:'Пока заданий не решено. Для начала попробуйте «Детектива» и «Мат в один».';renderProgress();}
  function topicFor(){return state.mode==='knight'?'Конь':state.mode==='detective'?'Внимательность':(task().tag==='МАТ В ОДИН'?'Мат в один':task().tag==='ВИЛКА'?'Вилки':task().tag==='ЗАЩИТА'?'Защита':'Рокировка');}
  function recordAttempt(correct){state.stats.attempts++;if(!correct){state.stats.errors++;state.stats.streak=0;state.attemptsOnTask++;
      if(state.lastAttemptTime&&Date.now()-state.lastAttemptTime<4500)state.quickMistakes++;else state.quickMistakes=1;state.lastAttemptTime=Date.now();if(state.quickMistakes>=2){state.focusPending=true;state.quickMistakes=0;}
    }else{state.stats.solved++;state.stats.streak++;state.stats.bestStreak=Math.max(state.stats.bestStreak,state.stats.streak);const id=task()?.id;
      if(id&&!state.stats.completed.includes(id))state.stats.completed.push(id);
      const topic=topicFor();state.stats.topics[topic]=(state.stats.topics[topic]||0)+1;state.quickMistakes=0;}
    saveStats();renderProgress();}
  function completed(msg){state.solved=true;state.selected=null;state.arrow=null;recordAttempt(true);announce(msg);render();}
  function handleSquare(square){if(state.busy||state.solved||state.mode==='parent')return;
    if(state.mode==='detective'){if(sqPiece(square)?.[0]==='w'){if(square===task().target){state.arrow=null;completed(task().success);}else{recordAttempt(false);announce(state.attemptsOnTask===1?'Пока не она. Посмотри, по каким клеткам может ходить чёрная фигура.':task().hint2);render();}}else toast('Выбери белую фигуру');return;}
    if(state.mode==='knight'){if(!state.selected){if(square===state.knightSquare){state.selected=square;renderBoard();}else toast('Сначала нажми на коня');return;}
      if(square===state.selected){state.selected=null;renderBoard();return;}
      if(!getKnightMoves(state.knightSquare).includes(square)){announce('Конь так не ходит. Помни: две клетки и одна поперёк.');return;}
      state.knightSquare=square;state.knightMoves++;state.knightTrail.push(square);state.lastMove={from:state.selected,to:square};state.selected=null;state.arrow=null;
      if(square===task().goal){completed(`Ура! Ты добралась до звезды за ${state.knightMoves} ${decline(state.knightMoves,'прыжок','прыжка','прыжков')}. ${state.knightMoves<=task().best?'Ты нашла очень короткий путь!':'Теперь попробуй найти путь ещё короче.'}`);}else{announce(state.knightMoves%2===0?'Отличный прыжок! Ищи путь к звёздочке.':'Хорошо! Посмотри, куда конь может прыгнуть дальше.',false);render();}return;}
    if(!state.engine||state.engine.turn!=='w'){toast('Сейчас ход соперника');return;}
    const p=sqPiece(square);
    if(!state.selected){if(p?.[0]==='w'){state.selected=square;state.arrow=null;renderBoard();}else toast('Нажми на свою белую фигуру');return;}
    if(square===state.selected){state.selected=null;renderBoard();return;}
    if(p?.[0]==='w'){state.selected=square;renderBoard();return;}
    const from=state.selected;
    const possible=state.engine.legalMoves().some(m=>sqName(m.from)===from&&sqName(m.to)===square);
    if(!possible){announce('Так ходить нельзя. Посмотри на зелёные подсказки на доске.');renderBoard();return;}
    if(state.focusPending){state.focusMove={from,to:square};$('focus-modal').classList.remove('hidden');announce('Проверим перед ходом: есть ли угроза и не теряем ли мы фигуру?');return;}
    attemptMove(from,square);
  }
  function decline(n,one,few,many){const x=n%100,y=n%10;return x>=11&&x<=14?many:y===1?one:y>=2&&y<=4?few:many;}
  function attemptMove(from,to){state.selected=null;state.arrow=null;const before=state.engine.fen();const result=state.engine.move({from,to,promotion:'q'});if(!result){render();return;}
    state.lastMove={from,to};
    if(state.mode==='game'){gameMove(result,before);return;}
    const t=task();const key=from+to;
    let success=t.kind==='save'?result.from===t.from&&result.to!==t.from&&
      state.engine.get(to)==='wn'&&!state.engine.isAttacked(to,'b'):
      t.answers?.includes(key);
    if(success){completed(t.success);return;}
    state.busy=true;recordAttempt(false);render();const version=state.taskVersion;
    const explanation=state.attemptsOnTask===1?'Этот ход разрешён, но для нашего задания есть другой, более полезный. Попробуй поискать ещё.':t.hint2;
    announce(explanation);
    setTimeout(()=>{if(state.mode!=='tactic'||version!==state.taskVersion)return;state.engine.load(before);state.busy=false;state.lastMove=null;if(state.attemptsOnTask>=2)state.arrow={from:t.from,to:t.to};render();},650);
  }
  function chooseBotMove(){const b=state.engine;const options=b.legalMoves();if(!options.length)return null;
    const ranked=options.map(move=>{const bb=b.clone();bb.applyRaw(move);const mine=bb.get(sqName(move.to));let score=(move.capture?pieceValue[move.capture[1]]:0)+(move.promotion?500:0);
      if(bb.inCheck('w'))score+=45;if(move.castle)score+=30;
      if(mine&&bb.isAttacked(move.to,'w')&&!bb.isAttacked(move.to,'b'))score-=pieceValue[mine[1]]*.87;
      const [r,c]=[Math.floor(move.to/8),move.to%8];score+=8-Math.abs(3.5-c)*2-Math.abs(3.5-r)*2;
      if(move.from===4&&move.to===12)score-=4;
      return {move,score:score+(Math.random()-.5)*70};});
    ranked.sort((a,b)=>b.score-a.score);
    return ranked[Math.floor(Math.random()*Math.min(3,ranked.length))].move;
  }
  function announceResult(){if(state.engine.isCheckmate())announce(state.engine.turn==='b'?'Шах и мат! Ты выиграла! Умница!':'Шах и мат. Ничего страшного, в следующей партии попробуем другой план.');
    else if(state.engine.isGameOver())announce('Ничья! Хорошо сыграли. Давай попробуем ещё раз.');}
  function continueGame(move){state.pendingMove=null;state.busy=false;state.arrow=null;state.engine.move(move);state.lastMove=move;render();finishHumanMove();}
  function finishHumanMove(){if(state.engine.isGameOver()){announceResult();render();return;}
    if(state.engine.inCheck('b'))announce('Хороший шах! Теперь посмотрим, что ответит соперник.');
    else announce('Ход сделан. Смотрим ответ соперника.',false);
    state.busy=true;render();state.botTimer=setTimeout(()=>{
      if(state.mode!=='game')return;const move=chooseBotMove();if(move){const m=state.engine.move({from:sqName(move.from),to:sqName(move.to),promotion:move.promotion||'q'});state.lastMove={from:m.from,to:m.to};}
      state.busy=false;state.lastTaskStart=Date.now();render();
      if(state.engine.isGameOver())announceResult();
      else if(state.engine.inCheck('w'))announce('Тебе шах! Найди способ защитить своего короля.');
      else announce('Соперник сходил. Посмотри, какой у него план. Что теперь под угрозой?');
    },540);
  }
  function gameMove(move,before){
    const attacked=state.engine.legalMoves('b').find(m=>sqName(m.to)===move.to&&m.capture&&m.capture[0]==='w');
    const placed=state.engine.get(move.to);
    const hanging=placed&&['n','b','r','q'].includes(placed[1])&&attacked&&!state.engine.isAttacked(move.to,'w');
    if(hanging&&!state.engine.inCheck('b')){
      state.busy=true;state.pendingMove={from:move.from,to:move.to,promotion:move.promotion||'q'};
      render();announce(`Осторожно! После этого хода соперник может взять твою фигуру. Посмотрим, что получится.`);
      state.botTimer=setTimeout(()=>{
        if(state.mode!=='game')return;state.engine.move({from:sqName(attacked.from),to:sqName(attacked.to),promotion:'q'});
        state.lastMove={from:sqName(attacked.from),to:sqName(attacked.to)};render();
        state.botTimer=setTimeout(()=>{if(state.mode!=='game')return;state.engine.load(before);state.busy=false;state.selected=null;state.lastMove=null;state.arrow={from:move.from,to:move.to};render();announce('Видишь, соперник забрал фигуру? Давай попробуем другой ход. Если у тебя есть план, можно выбрать «Всё равно сходить».');},800);
      },690);return;
    }
    finishHumanMove();
  }
  function explainHint(){if(state.solved){announce('Ты уже решила задачу! Выбери следующую.',true);return;}if(state.mode==='game'){
      if(state.pendingMove){announce('Попробуй другой ход, чтобы не оставлять фигуру без защиты.');return;}
      if(state.engine.turn!=='w')return;
      if(state.engine.inCheck('w'))announce('Твой король под шахом. Найди безопасный ход королём, защиту или взятие атакующей фигуры.');
      else announce('Смотри на угрозы соперника. Можно ли поставить шах, выгодно взять фигуру или напасть на неё?');return;
    }
    const t=task();state.hints++;
    if(state.hints===1)announce(t.hint1);
    else if(state.hints===2)announce(t.hint2);
    else{showMove();announce(t.hint2+' Посмотри на выделенные клетки.');}
  }
  function showMove(){if(state.mode==='game'){
      if(state.pendingMove){state.arrow={from:state.pendingMove.from,to:state.pendingMove.to};announce('Это ход, после которого твою фигуру могут взять. Попробуй найти безопаснее.');renderBoard();return;}
      const options=state.engine?.legalMoves()||[];const safer=options.find(m=>!m.capture&&['n','b'].includes(state.engine.get(sqName(m.from))?.[1]))||options[0];
      if(safer){state.arrow={from:sqName(safer.from),to:sqName(safer.to)};announce('Это один из возможных ходов. Важно проверить ответ соперника.');renderBoard();}return;
    }
    const t=task();if(!t||state.solved)return;
    if(state.mode==='detective'){state.arrow={from:t.target,to:t.target};announce(`Посмотри на выделенную клетку ${t.target}.`);}
    else if(state.mode==='knight'){
      const path=t.hint2.match(/[a-h][1-8]/g)||[];let next=path[path.indexOf(state.knightSquare)+1];
      if(!next||!getKnightMoves(state.knightSquare).includes(next))next=getKnightMoves(state.knightSquare).find(s=>sqIndex(s)<sqIndex(state.knightSquare))||getKnightMoves(state.knightSquare)[0];
      state.arrow={from:state.knightSquare,to:next};announce('Посмотри, как конь может прыгнуть буквой «Г».');
    }else{state.arrow={from:t.from,to:t.to};announce('Посмотри на стрелку. Теперь попробуй повторить ход самостоятельно.');}
    renderBoard();}
  function setupEvents(){document.querySelectorAll('[data-mode]').forEach(btn=>btn.addEventListener('click',()=>changeMode(btn.dataset.mode)));
    $('home-link').addEventListener('click',e=>{e.preventDefault();changeMode('tactic');});
    $('sound-btn').addEventListener('click',()=>{state.voice=!state.voice;$('sound-btn').textContent=state.voice?'🔊':'🔇';$('sound-btn').setAttribute('aria-pressed',String(state.voice));$('sound-btn').setAttribute('aria-label',state.voice?'Выключить голос':'Включить голос');try{localStorage.setItem('chess-mentor-sound',state.voice?'on':'off');}catch{}if(!state.voice&&'speechSynthesis' in window)speechSynthesis.cancel();if(state.voice)announce('Голосовые подсказки включены.');});
    $('repeat-btn').addEventListener('click',()=>announce(state.currentMessage||'Привет! Я рядом, если нужна подсказка.',true));
    $('hint-btn').addEventListener('click',explainHint);$('show-btn').addEventListener('click',showMove);
    $('next-btn').addEventListener('click',()=>{if(state.mode==='game'&&state.pendingMove){continueGame(state.pendingMove);return;}nextTask();});
    $('reset-btn').addEventListener('click',()=>resetCurrent());
    $('focus-done').addEventListener('click',()=>{$('focus-modal').classList.add('hidden');state.focusPending=false;const m=state.focusMove;state.focusMove=null;if(m)attemptMove(m.from,m.to);});
    $('clear-stats').addEventListener('click',()=>{if(!confirm('Стереть результаты занятий на этом устройстве?'))return;state.stats=initialStats();saveStats();renderParent();toast('Статистика очищена');});
    $('sound-btn').textContent=state.voice?'🔊':'🔇';$('sound-btn').setAttribute('aria-pressed',String(state.voice));
    $('sound-btn').setAttribute('aria-label',state.voice?'Выключить голос':'Включить голос');
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('focus-modal').classList.contains('hidden')){
      $('focus-modal').classList.add('hidden');state.focusPending=false;state.focusMove=null;}
    });
  }
  setupEvents();resetCurrent(false);
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
