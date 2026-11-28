// Русские реплики поставляются вместе с приложением и воспроизводятся одним плеером.
(() => {
  const clips = {
  "Верно! Ты заметила угрозу.": "audio/53deed25699d.mp3",
  "Видишь, соперник забрал фигуру? Давай попробуем другой ход. Если у тебя есть план, можно выбрать «Всё равно сходить».": "audio/172414dbb764.mp3",
  "Вилка! Конь напал сразу на короля и ферзя.": "audio/74d3ca69f403.mp3",
  "Включить голос": "audio/b563a67a181f.mp3",
  "Выбери белую фигуру": "audio/c039f6d0534a.mp3",
  "Выбери прыжок, после которого коня нельзя взять.": "audio/c8e113b335e3.mp3",
  "Выключить голос": "audio/e328da1a386b.mp3",
  "Где король соперника? Проверь все поля рядом с ним.": "audio/467e584b36f1.mp3",
  "Голосовые подсказки включены.": "audio/f1d645fc8945.mp3",
  "Дай шах конём так, чтобы ферзь тоже оказался под ударом.": "audio/f4d15c5aa305.mp3",
  "Здесь взрослые могут посмотреть, как идут тренировки.": "audio/87e21c6c9032.mp3",
  "Ищи шах, после которого король не сможет уйти, закрыться или взять фигуру.": "audio/2ede3bb285bc.mp3",
  "Кого из белых может взять соперник?": "audio/dc0c2f0ddbd2.mp3",
  "Конь добрался до звезды! Попробуй найти путь короче.": "audio/4fb5760956c9.mp3",
  "Конь так не ходит. Помни: две клетки и одна поперёк.": "audio/1f45dd4e4443.mp3",
  "Конь ходит буквой Г. Ищи путь к звезде.": "audio/77dc7e51a9b7.mp3",
  "Королю не объявлен шах. Найди ход, который сразу угрожает королю.": "audio/f6ca4a0dcebf.mp3",
  "Мат! У короля нет ни одного ответа на шах.": "audio/71c40923ca86.mp3",
  "Между королём и ладьёй должен быть свободный путь.": "audio/7562356fd718.mp3",
  "Найди клетку, откуда конь достаёт обе фигуры.": "audio/fcb52ca8ded5.mp3",
  "Найди путь буквой «Г». Нажми на коня, затем на клетку.": "audio/4568488295b0.mp3",
  "Найди чёрную ладью или слона и проследи линию атаки.": "audio/12fc7ffbdb43.mp3",
  "Найди шах, от которого нет защиты.": "audio/7ec74e77cb9f.mp3",
  "Напади конём на короля и ферзя сразу.": "audio/cce92fafb451.mp3",
  "Ничья! Хорошо сыграли. Давай попробуем ещё раз.": "audio/d10998f3b8f0.mp3",
  "Осторожно! После этого хода соперник может взять твою фигуру. Посмотрим, что получится.": "audio/37e36c06c8be.mp3",
  "Отличный прыжок! Ищи путь к звёздочке.": "audio/a1f5d361fa82.mp3",
  "Переведи коня на безопасную клетку.": "audio/d3d2c646db0c.mp3",
  "Передвинь короля на две клетки к ладье.": "audio/eaae7f59bec3.mp3",
  "Пока не она. Посмотри, по каким клеткам может ходить чёрная фигура.": "audio/407a75ccf1d2.mp3",
  "Получилось! Это кратчайший путь к звезде.": "audio/00414145fb72.mp3",
  "Попробуй другой ход, чтобы не оставлять фигуру без защиты.": "audio/5ff6118e4eab.mp3",
  "Посмотри на выделенную клетку.": "audio/c7ae708b7553.mp3",
  "Посмотри на стрелку. Теперь попробуй повторить ход самостоятельно.": "audio/d34909071479.mp3",
  "Посмотри, как движется фигура. Затем попробуй самостоятельно.": "audio/3a5feb3c06ba.mp3",
  "Посмотри, как конь может прыгнуть буквой «Г».": "audio/67454e023334.mp3",
  "Посмотри, какой прыжок приближает коня к цели.": "audio/11900b50f3c5.mp3",
  "Привет! Я рядом, если нужна подсказка.": "audio/f909c3510c74.mp3",
  "Проведи коня к звезде. Кратчайший путь — 2 прыжка.": "audio/52c9cdfe70e9.mp3",
  "Проведи коня к звезде. Кратчайший путь — 3 прыжка.": "audio/5cd0593ad0c9.mp3",
  "Проведи коня к звезде. Кратчайший путь — 4 прыжка.": "audio/3b2d65880f13.mp3",
  "Проведи коня к звезде. Кратчайший путь — 5 прыжков.": "audio/986faabd767f.mp3",
  "Проведи коня к звезде. Кратчайший путь — 6 прыжков.": "audio/3cb8c5487117.mp3",
  "Проверим перед ходом: есть ли угроза и не теряем ли мы фигуру?": "audio/737494d413aa.mp3",
  "Проверь, какая белая фигура стоит первой на линии атаки.": "audio/32e22beec60b.mp3",
  "Проследи линию атаки чёрной фигуры.": "audio/6c0259da0766.mp3",
  "Рокировка! Ладья и король переместились вместе.": "audio/c8e28b9dc921.mp3",
  "Сделай рокировку.": "audio/a16465609193.mp3",
  "Смотри внимательно на доску. Найди подходящий ход.": "audio/169167faea28.mp3",
  "Смотри на угрозы соперника. Можно ли поставить шах, выгодно взять фигуру или напасть на неё?": "audio/d9effcac6977.mp3",
  "Соперник сходил. Посмотри, какой у него план. Что теперь под угрозой?": "audio/e3b50dd2e0db.mp3",
  "Стань шахматным детективом! Найди фигуру под угрозой.": "audio/a296203b5e6d.mp3",
  "Сыграем! Ты играешь белыми. Перед каждым ходом проверь, нет ли опасности.": "audio/a06ba6ac40b1.mp3",
  "Так ходить нельзя. Посмотри на зелёные подсказки на доске.": "audio/4b994a3a61c9.mp3",
  "Твой король под шахом. Найди безопасный ход королём, защиту или взятие атакующей фигуры.": "audio/580a052cd45c.mp3",
  "Тебе шах! Найди способ защитить своего короля.": "audio/4c17c75b714a.mp3",
  "Теперь конь в безопасности!": "audio/7e0644e08400.mp3",
  "Теперь твоя очередь. Повтори ход.": "audio/ec0a1d3707fe.mp3",
  "Ты уже решила задачу! Выбери следующую.": "audio/73c7ec389144.mp3",
  "Ход сделан. Смотрим ответ соперника.": "audio/7c265b04e790.mp3",
  "Хороший шах! Теперь посмотрим, что ответит соперник.": "audio/4135fbd3ffc6.mp3",
  "Хорошо! Посмотри, куда конь может прыгнуть дальше.": "audio/f63a465d9c10.mp3",
  "Шах есть, но у чёрных осталась защита. Проверь, куда может уйти король.": "audio/d7833f8073cd.mp3",
  "Шах и мат! Ты выиграла! Умница!": "audio/5ff2387f09f1.mp3",
  "Шах и мат. Ничего страшного, в следующей партии попробуем другой план.": "audio/bb1d1fe07320.mp3",
  "Это один из возможных ходов. Важно проверить ответ соперника.": "audio/e3bbfe16a0f9.mp3",
  "Это ход, после которого твою фигуру могут взять. Попробуй найти безопаснее.": "audio/37e35d2857d4.mp3",
  "Этот ход разрешён, но для нашего задания есть другой, более полезный. Попробуй поискать ещё.": "audio/b2a3b4634722.mp3"
};
  const durations = {
  "audio/53deed25699d.mp3": 2664,
  "audio/172414dbb764.mp3": 8411,
  "audio/74d3ca69f403.mp3": 3422,
  "audio/b563a67a181f.mp3": 1149,
  "audio/c039f6d0534a.mp3": 1907,
  "audio/c8e113b335e3.mp3": 4023,
  "audio/e328da1a386b.mp3": 1437,
  "audio/467e584b36f1.mp3": 3788,
  "audio/f1d645fc8945.mp3": 2273,
  "audio/f4d15c5aa305.mp3": 3918,
  "audio/87e21c6c9032.mp3": 4545,
  "audio/2ede3bb285bc.mp3": 6243,
  "audio/dc0c2f0ddbd2.mp3": 2377,
  "audio/4fb5760956c9.mp3": 3814,
  "audio/1f45dd4e4443.mp3": 4467,
  "audio/77dc7e51a9b7.mp3": 3422,
  "audio/f6ca4a0dcebf.mp3": 5172,
  "audio/71c40923ca86.mp3": 3187,
  "audio/7562356fd718.mp3": 3448,
  "audio/fcb52ca8ded5.mp3": 3788,
  "audio/4568488295b0.mp3": 4206,
  "audio/12fc7ffbdb43.mp3": 4676,
  "audio/7ec74e77cb9f.mp3": 2873,
  "audio/cce92fafb451.mp3": 3082,
  "audio/d10998f3b8f0.mp3": 4310,
  "audio/37e36c06c8be.mp3": 7053,
  "audio/a1f5d361fa82.mp3": 3239,
  "audio/d3d2c646db0c.mp3": 2351,
  "audio/eaae7f59bec3.mp3": 2508,
  "audio/407a75ccf1d2.mp3": 5016,
  "audio/00414145fb72.mp3": 2873,
  "audio/5ff6118e4eab.mp3": 3944,
  "audio/c7ae708b7553.mp3": 1933,
  "audio/d34909071479.mp3": 4049,
  "audio/3a5feb3c06ba.mp3": 4754,
  "audio/67454e023334.mp3": 3500,
  "audio/11900b50f3c5.mp3": 3631,
  "audio/f909c3510c74.mp3": 3605,
  "audio/52c9cdfe70e9.mp3": 4833,
  "audio/5cd0593ad0c9.mp3": 4362,
  "audio/3b2d65880f13.mp3": 4493,
  "audio/986faabd767f.mp3": 4780,
  "audio/3cb8c5487117.mp3": 4702,
  "audio/737494d413aa.mp3": 4467,
  "audio/32e22beec60b.mp3": 4180,
  "audio/6c0259da0766.mp3": 2482,
  "audio/c8e28b9dc921.mp3": 4023,
  "audio/a16465609193.mp3": 1463,
  "audio/169167faea28.mp3": 3709,
  "audio/d9effcac6977.mp3": 6870,
  "audio/e3b50dd2e0db.mp3": 5486,
  "audio/a296203b5e6d.mp3": 3997,
  "audio/a06ba6ac40b1.mp3": 6139,
  "audio/4b994a3a61c9.mp3": 4441,
  "audio/580a052cd45c.mp3": 6975,
  "audio/4c17c75b714a.mp3": 4441,
  "audio/7e0644e08400.mp3": 1985,
  "audio/ec0a1d3707fe.mp3": 2638,
  "audio/73c7ec389144.mp3": 3109,
  "audio/7c265b04e790.mp3": 2978,
  "audio/4135fbd3ffc6.mp3": 3814,
  "audio/f63a465d9c10.mp3": 4153,
  "audio/d7833f8073cd.mp3": 6113,
  "audio/5ff2387f09f1.mp3": 3422,
  "audio/bb1d1fe07320.mp3": 5956,
  "audio/e3bbfe16a0f9.mp3": 4571,
  "audio/37e35d2857d4.mp3": 5616,
  "audio/b2a3b4634722.mp3": 7758
};
  function durationMs(message) { return durations[clips[message]] || self.PlanVoice?.durationMs(message) || 0; }
  let player;
  let generation = 0;
  let releaseTimer = null;
  let safetyTimer = null;
  let busy = false;
  let phase = 'idle';
  let onBusy = null;

  function signal(locked, nextPhase) {
    if (busy === locked && phase === nextPhase) return;
    busy = locked;
    phase = nextPhase;
    if (onBusy) onBusy(busy, phase);
  }
  function cancelTimers() {
    clearTimeout(releaseTimer);
    clearTimeout(safetyTimer);
    releaseTimer = null;
    safetyTimer = null;
  }
  function stop() {
    generation++;
    cancelTimers();
    if (player) {
      player.onended = null;
      player.onerror = null;
      player.pause();
    }
    if (self.speechSynthesis) self.speechSynthesis.cancel();
    signal(false, 'idle');
  }
  // Release input only after the actual audio/TTS end and two quiet seconds.
  function finished(token) {
    if (token !== generation) return;
    clearTimeout(safetyTimer);
    signal(true, 'cooldown');
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(() => {
      if (token === generation) signal(false, 'idle');
    }, 2000);
  }
  function systemSpeech(message, token) {
    if (token !== generation) return false;
    if (self.speechSynthesis && self.SpeechSynthesisUtterance) {
      const ru = self.speechSynthesis.getVoices().find(voice => /^ru/i.test(voice.lang));
      if (ru) {
        const speech = new self.SpeechSynthesisUtterance(message);
        speech.lang = 'ru-RU';
        speech.voice = ru;
        speech.rate = .93;
        speech.onend = () => finished(token);
        speech.onerror = () => { if (token === generation) finished(token); };
        signal(true, 'speaking');
        // Some Android speech engines omit both completion and error callbacks.
        safetyTimer = setTimeout(() => {
          if (token !== generation || phase !== 'speaking') return;
          self.speechSynthesis.cancel();
          finished(token);
        }, Math.max(30000, message.length * 240 + 12000));
        try { self.speechSynthesis.speak(speech); return true; }
        catch (error) { signal(false, 'idle'); }
      }
    }
    signal(false, 'idle');
    return false;
  }
  async function play(message) {
    stop();
    const token = generation;
    const source = clips[message] || self.PlanVoice?.source(message);
    if (!source) return systemSpeech(message, token);

    if (!player) player = new Audio();
    signal(true, 'speaking');
    let triedFallback = false;
    const fallback = () => {
      if (token !== generation || triedFallback) return false;
      triedFallback = true;
      clearTimeout(safetyTimer);
      return systemSpeech(message, token);
    };
    player.onended = () => finished(token);
    player.onerror = fallback;
    player.src = source;
    // On Android an interrupted media element may never fire ended/error.
    // Fail open rather than leaving the entire learning screen locked forever.
    safetyTimer = setTimeout(() => {
      if (token !== generation || phase !== 'speaking') return;
      try { player.pause(); } catch (error) {}
      fallback();
    }, Math.max(30000, durationMs(message) + 10000));
    try {
      await player.play();
      return token === generation;
    } catch (error) {
      if (token !== generation || error?.name === 'AbortError') return false;
      return fallback();
    }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
    });
  }
  self.MentorVoice = {
    play, stop, durationMs, files:Object.values(clips),
    isBusy:() => busy,
    onBusyChange(listener) {
      onBusy = listener;
      if (onBusy) onBusy(busy, phase);
    }
  };
})();
