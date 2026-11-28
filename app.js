/* Шахматный наставник — интерактивная учебная версия, без внешних сервисов. */
(function () {
  'use strict';
  const {ChessBoard,sqIndex,sqName,pieceValue}=window.MentorChess;
  
  const pieceNames={p:'пешка',n:'конь',b:'слон',r:'ладья',q:'ферзь',k:'король'};
  const $=id=>document.getElementById(id);
  const modes={plan:{eyebrow:'ПЛАНЫ НА ПАРТИЮ'},tactic:{eyebrow:'УЧИМСЯ НАХОДИТЬ ХОД',counter:'ЗАДАНИЕ'},detective:{eyebrow:'СМОТРИ ВНИМАТЕЛЬНО',counter:'РАССЛЕДОВАНИЕ'},knight:{eyebrow:'УПРАЖНЕНИЯ С ФИГУРАМИ',counter:'МАРШРУТ'},game:{eyebrow:'ПАРТИЯ С ТРЕНЕРОМ',counter:'ИГРА'},parent:{eyebrow:'РОДИТЕЛЬСКАЯ ПАНЕЛЬ',counter:'ПРОГРЕСС'}};
  const initialStats=()=>({solved:0,attempts:0,errors:0,streak:0,bestStreak:0,completed:[],topics:{}});
  function restoreStats(){try{const data=JSON.parse(localStorage.getItem('chess-mentor-stats')||'null');return data?{...initialStats(),...data,completed:Array.isArray(data.completed)?data.completed:[],topics:data.topics||{}}:initialStats();}catch{return initialStats();}}
  const state={mode:'tactic',planIndex:0,planStep:null,planBranch:null,indices:{tactic:1,detective:1,knight:1},lessons:{},topic:'mate',engine:null,selected:null,knightSquare:'b1',knightMoves:0,knightTrail:[],lastMove:null,arrow:null,solved:false,busy:false,attemptsOnTask:0,hints:0,quickMistakes:0,focusPending:false,pendingMove:null,focusMove:null,voice:true,currentMessage:'',botTimer:null,noticeTimer:null,stats:restoreStats(),lastTaskStart:Date.now(),lastAttemptTime:0,taskVersion:0};
  try{state.voice=localStorage.getItem('chess-mentor-sound')!=='off';}catch{}
  function saveStats(){try{localStorage.setItem('chess-mentor-stats',JSON.stringify(state.stats));}catch{}}
  const locked=()=>MentorVoice.isBusy();
  MentorVoice.onBusyChange((busy,phase)=>{
    const gate=document.getElementById('voice-gate');
    if(!gate)return;
    gate.classList.toggle('hidden',!busy);
    gate.setAttribute('aria-hidden',busy?'false':'true');
    const shield=document.getElementById('voice-input-shield');
    if(shield)shield.classList.toggle('hidden',!busy);
    gate.querySelector('[data-voice-status]').textContent=phase==='cooldown'
      ?'Подожди ещё две секундочки…':'Послушай Филю до конца…';
  });
  document.addEventListener('keydown',e=>{if(locked()){e.preventDefault();e.stopImmediatePropagation();}},true);
  document.addEventListener('click',e=>{if(locked()){e.preventDefault();e.stopImmediatePropagation();}},true);
  function announce(msg,speak=true){
    state.currentMessage=msg;
    $('coach-text').textContent=msg;
    if(speak&&state.voice)MentorVoice.play(msg).then(ok=>{
      if(!ok&&state.currentMessage===msg&&state.voice)toast('Чтобы услышать подсказку, нажми «Повторить голос»');
    });
  }
  function readingTime(minimum,msg){
    return state.voice?Math.max(minimum,MentorVoice.durationMs(msg)+180):minimum;
  }
  function task(){
    if(state.mode==='plan')return state.planStep || Plans[state.planIndex];
    if(!['knight','tactic','detective'].includes(state.mode))return null;
    const key=state.mode==='tactic'?state.topic:state.mode;
    return state.lessons[key] ||= Lessons.create(key);
  }
  function toast(text){const t=$('toast');t.textContent=text;t.classList.add('show');clearTimeout(state.noticeTimer);state.noticeTimer=setTimeout(()=>t.classList.remove('show'),2300);}
  function resetCurrent(shouldSpeak=true){clearTimeout(state.botTimer);state.taskVersion++;state.planStep=null;state.planBranch=null;state.quickMistakes=0;state.focusPending=false;state.planGuide=false;$('focus-modal').classList.add('hidden');state.selected=null;state.lastMove=null;state.arrow=null;state.solved=false;state.busy=false;state.attemptsOnTask=0;state.hints=0;state.pendingMove=null;state.focusMove=null;state.lastTaskStart=Date.now();state.lastAttemptTime=0;
    if(state.mode==='game'){state.engine=new ChessBoard();}
    else if(state.mode==='knight'){const t=task();state.engine=null;state.knightSquare=t.start;state.knightMoves=0;state.knightTrail=[t.start];}
    else if(task())state.engine=new ChessBoard(task().fen);
    if(state.mode!=='parent'){
      const intro=state.mode==='game'?'Сыграем! Ты играешь белыми. Перед каждым ходом проверь, нет ли опасности.':task().desc;
      announce(intro,shouldSpeak);
    }
    render();}
  function changeMode(mode){if(!modes[mode])return;state.mode=mode;document.body.dataset.mode=mode;document.querySelectorAll('.nav-item').forEach(el=>{el.classList.toggle('active',el.dataset.mode===mode);el.setAttribute('aria-current',el.dataset.mode===mode?'page':'false');});
    $('playing-area').classList.toggle('hidden',mode==='parent');$('parent-area').classList.toggle('hidden',mode!=='parent');
    $('plan-catalog').classList.add('hidden');
    document.body.classList.remove('catalog-open');
    if(mode==='plan'){openPlanMenu();return;}
    if(mode==='parent'){MentorVoice.stop();clearTimeout(state.botTimer);renderParent();announce('Здесь взрослые могут посмотреть, как идут тренировки.',false);return;}
    resetCurrent(true);
  }
  function openPlanMenu(){
    clearTimeout(state.botTimer);
    state.taskVersion++;
    state.focusMove=null;
    $('focus-modal').classList.add('hidden');
    MentorVoice.stop();
    document.body.classList.add('catalog-open');
    $('plan-catalog').classList.remove('hidden');
    $('playing-area').classList.add('hidden');
    PlanMenu.render(state.planIndex,state.stats.completed,openPlan);
  }
  function openPlan(index){
    state.planIndex=index;
    document.body.classList.remove('catalog-open');
    $('plan-catalog').classList.add('hidden');
    $('playing-area').classList.remove('hidden');
    resetCurrent();
    window.scrollTo(0,0);
  }
  function nextTask(){if(state.mode==='plan'){
      if(state.planIndex+1===Plans.length)openPlanMenu();else openPlan(state.planIndex+1);
      return;
    }if(state.mode==='game'){resetCurrent();return;}if(state.mode==='parent')return;delete state.lessons[state.mode==='tactic'?state.topic:state.mode];state.indices[state.mode]++;resetCurrent();}
  function getKnightMoves(square){const idx=sqIndex(square),r=Math.floor(idx/8),c=idx%8;return [[-2,-1],[-2,1],[2,-1],[2,1],[-1,-2],[1,-2],[-1,2],[1,2]].map(([dr,dc])=>[r+dr,c+dc]).filter(([rr,cc])=>rr>=0&&rr<8&&cc>=0&&cc<8).map(([rr,cc])=>sqName(rr*8+cc));}
  function sqPiece(square){return state.mode==='knight'?(square===state.knightSquare?'wn':null):state.engine?.get(square)||null;}
  function validDestinations(){if(!state.selected)return [];
    if(state.mode==='knight')return getKnightMoves(state.knightSquare);
    if(state.mode==='detective')return [];
    if(state.engine&&state.engine.turn==='w'&&!state.solved&&!state.busy)return state.engine.legalMoves().filter(m=>sqName(m.from)===state.selected).map(m=>sqName(m.to));
    return [];
  }
  function renderBoard(){const board=$('board');const destinations=validDestinations();const arrow=state.arrow;
    const planGeometry=state.mode==='plan' && !state.solved && !state.busy
      ? PlanGuides.forStep(state.planIndex,state.planBranch,task()):null;
    const myKingSquare=state.engine?.kingSquare('w');const kingChecked=state.engine?.inCheck('w')&&myKingSquare>=0?sqName(myKingSquare):null;
    for(let i=0;i<64;i++){
      const r=Math.floor(i/8),c=i%8,square=sqName(i),p=sqPiece(square);
      let btn=board.children[i];
      if(!btn){btn=document.createElement('button');btn.type='button';btn.dataset.square=square;btn.addEventListener('click',()=>handleSquare(square));board.appendChild(btn);}
      btn.className='square '+((r+c)%2?'dark':'light');
      btn.setAttribute('aria-label',`${square}${p?' — '+(p[0]==='w'?'белая ':'чёрная ')+pieceNames[p[1]]:''}`);
      if(state.mode==='plan'&&!state.solved&&!state.selected&&state.planStep?.opened?.includes(square))btn.classList.add('open-diagonal');
      if(state.selected===square)btn.classList.add('selected');
      if(destinations.includes(square))btn.classList.add(p?'capture-possible':'possible');
      if(state.mode==='knight'&&square===task().goal)btn.classList.add('goal-square');
      if(state.lastMove&&(square===state.lastMove.from||square===state.lastMove.to))btn.classList.add(square===state.lastMove.from?'last-from':'last-to');
      if(arrow&&(square===arrow.from||square===arrow.to))btn.classList.add(square===arrow.from?'hint-from':'hint-to');
      if(kingChecked&&square===kingChecked)btn.classList.add('check-square');
      if(p){let piece=btn.querySelector('.piece');if(!piece){piece=document.createElement('img');piece.className='piece';piece.alt='';piece.draggable=false;btn.appendChild(piece);}if(piece.dataset.code!==p){piece.src='pieces/'+p+'.png';piece.dataset.code=p;}}else btn.querySelector('.piece')?.remove();
      if(c===0&&!btn.querySelector('.rank-label')){const rlab=document.createElement('span');rlab.className='rank-label';rlab.textContent=8-r;btn.appendChild(rlab);}
      if(r===7&&!btn.querySelector('.file-label')){const flab=document.createElement('span');flab.className='file-label';flab.textContent='abcdefgh'[c];btn.appendChild(flab);}
      if(planGeometry){
        if(planGeometry.focus.includes(square))btn.classList.add('plan-focus');
        if(planGeometry.origins.includes(square))btn.classList.add('plan-origin');
        if((state.planGuide||state.hints>=2||state.attemptsOnTask>0)&&planGeometry.destinations.includes(square))
          btn.classList.add('plan-destination');
      }
    }
    const guide=$('plan-guides');guide.replaceChildren();
    if(planGeometry){
      const showAnswers=state.planGuide||state.hints>=2||state.attemptsOnTask>0;
      const draw=(from,to,type)=>{
        const a=sqIndex(from),b=sqIndex(to),el=document.createElementNS('http://www.w3.org/2000/svg','line');
        el.setAttribute('x1',(a%8+.5)*12.5);el.setAttribute('y1',(Math.floor(a/8)+.5)*12.5);
        el.setAttribute('x2',(b%8+.5)*12.5);el.setAttribute('y2',(Math.floor(b/8)+.5)*12.5);
        const color=({path:'#4777cb',support:'#287c57',danger:'#be5555',answer:'#cf8915'})[type]||'#4777cb';
        el.setAttribute('stroke',color);el.setAttribute('stroke-width',type==='answer'?'1.65':'1.12');
        el.setAttribute('stroke-linecap','round');el.setAttribute('marker-end','url(#'+(type==='answer'?'plan-pawn-tip':'plan-bishop-tip')+')');
        if(type!=='answer')el.setAttribute('stroke-dasharray','2.1 1.4');
        guide.appendChild(el);
      };
      for(const [from,to,type] of planGeometry.arrows)
        if(type!=='answer'||showAnswers)draw(from,to,type);
    }
    const line=$('arrow-line');if(arrow){let [from,to]=[arrow.from,arrow.to].map(sqIndex);const x1=(from%8+.5)*12.5,y1=(Math.floor(from/8)+.5)*12.5,x2=(to%8+.5)*12.5,y2=(Math.floor(to/8)+.5)*12.5;line.setAttribute('x1',x1);line.setAttribute('y1',y1);line.setAttribute('x2',x2);line.setAttribute('y2',y2);line.style.display='';}else line.style.display='none';
  }
  function render(){const mode=state.mode;if(mode==='parent'){renderParent();return;}const t=task();
    $('mode-eyebrow').textContent=mode==='game'?'ИГРАЕМ И УЧИМСЯ':t.tag||modes[mode].eyebrow;
    $('lesson-title').textContent=mode==='game'?'Моя шахматная партия':t.title;
    $('lesson-subtitle').textContent=mode==='game'?'Ты играешь белыми. Побеждай с умом, а не со спешкой.':t.desc;
    $('task-counter').textContent=mode==='game'?'Партия':'№ '+state.indices[mode];
    $('plan-list-btn').hidden=mode!=='plan';
    if(mode==='plan'){
      $('mode-eyebrow').textContent=PlanMenu.chapterName(state.planIndex);
      $('lesson-title').textContent=Plans[state.planIndex].title;
      $('task-counter').textContent=(state.planIndex+1)+' / '+Plans.length;
    }
    $('topic-label').hidden=mode!=='tactic';
    $('board-topline').textContent=mode==='knight'?'Конь делает прыжок':mode==='detective'?'Найди фигуру под ударом':state.solved?'Отличная работа!':state.engine?.turn==='w'?'Твой ход · белые':'Ход соперника · чёрные';
    $('clock-indicator').textContent=mode==='knight'?`Прыжков: ${state.knightMoves}`:state.solved?'⭐ Задание решено':'Без спешки 🌿';
    $('position-caption').textContent=mode==='detective'?'Нажми на фигуру под угрозой':mode==='knight'?'Нажми на коня, затем на новую клетку':state.solved?'Здорово! Можно идти дальше.':'Нажми на фигуру, затем на клетку';
    $('next-btn').textContent=mode==='game'?(state.pendingMove?'Всё равно сходить':'Новая партия'):state.solved?'Следующее задание':'Другое задание';
    if(mode==='plan')$('next-btn').textContent=state.planIndex+1===Plans.length?'К списку уроков':'Следующий урок';
    $('reset-btn').textContent=mode==='game'?'↺ Новая партия':'↺ Начать заново';
    $('next-btn').disabled=mode==='game'&&state.busy;
    $('hint-btn').disabled=state.solved||mode==='game'&&state.engine?.turn==='b';
    $('show-btn').disabled=mode==='game'&&!state.pendingMove&&state.engine?.turn==='b';
    if(mode==='plan'&&state.busy){$('hint-btn').disabled=true;$('show-btn').disabled=true;}
    renderBoard();renderProgress();}
  function renderProgress(){
    $('star-count').textContent=state.stats.solved;
    $('progress-percent').textContent=state.stats.streak;
    $('progress-desc').textContent='Лучшая серия: '+state.stats.bestStreak;
  }
  function renderParent(){const st=state.stats;$('stat-solved').textContent=st.solved;$('stat-attempts').textContent=st.attempts;$('stat-errors').textContent=st.errors;$('stat-streak').textContent=st.bestStreak;
    const topics=Object.entries(st.topics||{}).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).map(([topic,n])=>`${topic}: ${n}`);
    $('parent-summary').textContent=topics.length?`Выполнено по темам — ${topics.join('; ')}. Ошибки — повод потренироваться, а не оценка способностей.`:'Пока заданий не решено. Для начала попробуйте «Детектива» и «Мат в один».';renderProgress();}
  function topicFor(){if(state.mode==='plan')return 'Планы · '+PlanMenu.chapterName(state.planIndex);return state.mode==='knight'?'Конь':state.mode==='detective'?'Внимательность':(task().tag==='МАТ В ОДИН'?'Мат в один':task().tag==='ВИЛКА'?'Вилки':task().tag==='ЗАЩИТА'?'Защита':'Рокировка');}
  function recordAttempt(correct){state.stats.attempts++;if(!correct){state.stats.errors++;state.stats.streak=0;state.attemptsOnTask++;
      if(state.lastAttemptTime&&Date.now()-state.lastAttemptTime<4500)state.quickMistakes++;else state.quickMistakes=1;state.lastAttemptTime=Date.now();if(state.quickMistakes>=2){state.focusPending=true;state.quickMistakes=0;}
    }else{state.stats.solved++;state.stats.streak++;state.stats.bestStreak=Math.max(state.stats.bestStreak,state.stats.streak);const topic=topicFor();state.stats.topics[topic]=(state.stats.topics[topic]||0)+1;state.quickMistakes=0;}
    saveStats();renderProgress();}
  function completed(msg){
    if(state.mode==='plan'){
      const id='plan-'+(state.planIndex+1);
      if(!state.stats.completed.includes(id))state.stats.completed.push(id);
    }
    state.solved=true;state.selected=null;state.arrow=null;recordAttempt(true);announce(msg);render();}
  function handleSquare(square){if(locked()||state.busy||state.solved||state.mode==='parent')return;
    if(state.mode==='detective'){if(sqPiece(square)?.[0]==='w'){if(square===task().target){state.arrow=null;completed(task().success);}else{recordAttempt(false);announce(state.attemptsOnTask===1?'Пока не она. Посмотри, по каким клеткам может ходить чёрная фигура.':task().hint2);render();}}else toast('Выбери белую фигуру');return;}
    if(state.mode==='knight'){if(!state.selected){if(square===state.knightSquare){state.selected=square;renderBoard();}else toast('Сначала нажми на коня');return;}
      if(square===state.selected){state.selected=null;renderBoard();return;}
      if(!getKnightMoves(state.knightSquare).includes(square)){announce('Конь так не ходит. Помни: две клетки и одна поперёк.');return;}
      state.knightSquare=square;state.knightMoves++;state.knightTrail.push(square);state.lastMove={from:state.selected,to:square};state.selected=null;state.arrow=null;
      if(square===task().goal){completed(state.knightMoves===task().best?'Получилось! Это кратчайший путь к звезде.':'Конь добрался до звезды! Попробуй найти путь короче.');}else{announce(state.knightMoves%2===0?'Отличный прыжок! Ищи путь к звёздочке.':'Хорошо! Посмотри, куда конь может прыгнуть дальше.',false);render();}return;}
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
  
  function scriptedMove(uci){
    return state.engine.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]||'q'});
  }
  function planMove(key,before){
    const step=task();
    state.planGuide=false;
    const branch=step.branches?.[key];
    const trap=step.trap?.move===key?step.trap:null;
    if(step.answers.includes(key)&&!branch){completed(step.success);return;}
    state.busy=true;
    if(branch)announce(step.success);else recordAttempt(false);
    render();
    if(!trap&&!branch){
      state.planGuide=true;
      announce(state.attemptsOnTask===1?step.hint1:step.hint2);
      state.botTimer=setTimeout(()=>{
        state.engine.load(before);state.busy=false;state.lastMove=null;render();
      },700);
      return;
    }
    state.botTimer=setTimeout(()=>{
      const next=branch||trap;
      state.lastMove=scriptedMove(next.reply);
      if(branch){
        state.planStep=branch;
        state.planBranch=key;
        state.planGuide=false;
        state.arrow=null;
        state.busy=false;state.hints=0;state.attemptsOnTask=0;
        announce(branch.desc);render();return;
      }
      announce(trap.message);render();
      state.botTimer=setTimeout(()=>{
        state.engine.load(before);state.lastMove=null;state.busy=false;
        announce(step.desc,false);render();
      },readingTime(2200,trap.message));
    },branch?readingTime(1000,step.success):650);
  }
  function attemptMove(from,to){state.selected=null;state.arrow=null;const before=state.engine.fen();const result=state.engine.move({from,to,promotion:'q'});if(!result){render();return;}
    state.lastMove={from,to};
    if(state.mode==='plan'){planMove(from+to,before);return;}
    if(state.mode==='game'){state.pendingMove=null;gameMove(result,before);return;}
    const t=task();const key=from+to;
    let success=t.kind==='save'?result.from===t.from&&result.to!==t.from&&
      state.engine.get(to)==='wn'&&!state.engine.isAttacked(to,'b'):
      t.answers?.includes(key);
    if(success){completed(t.success);return;}
    state.busy=true;recordAttempt(false);render();const version=state.taskVersion;
    const explanation=state.topic==='mate'?(state.engine.inCheck('b')?'Шах есть, но у чёрных осталась защита. Проверь, куда может уйти король.':'Королю не объявлен шах. Найди ход, который сразу угрожает королю.'):state.attemptsOnTask===1?'Этот ход разрешён, но для нашего задания есть другой, более полезный. Попробуй поискать ещё.':t.hint2;
    announce(explanation);
    setTimeout(()=>{if(state.mode!=='tactic'||version!==state.taskVersion)return;state.engine.load(before);state.lastMove=null;
      if(state.attemptsOnTask<2){state.busy=false;render();return;}
      state.arrow={from:t.from,to:t.to};
      state.engine.move({from:t.from,to:t.to});render();
      announce('Посмотри, как движется фигура. Затем попробуй самостоятельно.');
      setTimeout(()=>{
        if(state.mode!=='tactic'||version!==state.taskVersion)return;
        state.engine.load(before);state.arrow=null;state.busy=false;render();
        announce('Теперь твоя очередь. Повтори ход.');
      },readingTime(1700,state.currentMessage));
    },state.attemptsOnTask>=2?readingTime(650,explanation):650);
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
      },readingTime(690,state.currentMessage));return;
    }
    finishHumanMove();
  }
  function explainHint(){if(locked())return;if(state.solved){announce('Ты уже решила задачу! Выбери следующую.',true);return;}if(state.mode==='game'){
      if(state.pendingMove){announce('Попробуй другой ход, чтобы не оставлять фигуру без защиты.');return;}
      if(state.engine.turn!=='w')return;
      if(state.engine.inCheck('w'))announce('Твой король под шахом. Найди безопасный ход королём, защиту или взятие атакующей фигуры.');
      else announce('Смотри на угрозы соперника. Можно ли поставить шах, выгодно взять фигуру или напасть на неё?');return;
    }
    const t=task();state.hints++;
    if(state.hints===1){announce(t.hint1);renderBoard();}
    else if(state.hints===2){announce(t.hint2);renderBoard();}
    else{showMove();announce(t.hint2);}
  }
  function showMove(){if(locked())return;
    if(state.mode==='game'){
      if(state.pendingMove){state.arrow={from:state.pendingMove.from,to:state.pendingMove.to};announce('Это ход, после которого твою фигуру могут взять. Попробуй найти безопаснее.');renderBoard();return;}
      const options=state.engine?.legalMoves()||[];const safer=options.find(m=>!m.capture&&['n','b'].includes(state.engine.get(sqName(m.from))?.[1]))||options[0];
      if(safer){state.arrow={from:sqName(safer.from),to:sqName(safer.to)};announce('Это один из возможных ходов. Важно проверить ответ соперника.');renderBoard();}return;
    }
    const t=task();if(!t||state.solved)return;
    if(state.mode==='plan'){
      state.planGuide=true;state.arrow=null;announce(t.hint2);
    }
    else if(state.mode==='detective'){state.arrow={from:t.target,to:t.target};announce('Посмотри на выделенную клетку.');}
    else if(state.mode==='knight'){
      const next=Lessons.route(state.knightSquare,t.goal)[1];
      state.arrow={from:state.knightSquare,to:next};announce('Посмотри, как конь может прыгнуть буквой «Г».');
    }else{state.arrow={from:t.from,to:t.to};announce('Посмотри на стрелку. Теперь попробуй повторить ход самостоятельно.');}
    renderBoard();}
  function setupEvents(){
    $('plan-list-btn').addEventListener('click',openPlanMenu);
    $('topic').addEventListener('change',e=>{state.topic=e.target.value;resetCurrent();});
    $('focus-back').addEventListener('click',()=>{state.focusPending=false;state.focusMove=null;state.selected=null;$('focus-modal').classList.add('hidden');render();});
    document.querySelectorAll('.sidebar button[data-mode]').forEach(button=>{
      button.addEventListener('click',()=>changeMode(button.dataset.mode));
    });
    $('home-link').addEventListener('click',e=>{e.preventDefault();changeMode('tactic');});
    $('sound-btn').addEventListener('click',()=>{state.voice=!state.voice;$('sound-btn').textContent=state.voice?'🔊':'🔇';$('sound-btn').setAttribute('aria-pressed',String(state.voice));$('sound-btn').setAttribute('aria-label',state.voice?'Выключить голос':'Включить голос');try{localStorage.setItem('chess-mentor-sound',state.voice?'on':'off');}catch{}if(!state.voice)MentorVoice.stop();if(state.voice)announce('Голосовые подсказки включены.');});
    $('repeat-btn').addEventListener('click',()=>announce(state.currentMessage||'Привет! Я рядом, если нужна подсказка.',true));
    $('hint-btn').addEventListener('click',explainHint);$('show-btn').addEventListener('click',showMove);
    $('next-btn').addEventListener('click',()=>{if(state.mode==='game'&&state.busy)return;if(state.mode==='game'&&state.pendingMove){continueGame(state.pendingMove);return;}nextTask();});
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
  const version=document.getElementById('app-version');
  if(version)version.textContent='v0.4 • 28.11';
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
