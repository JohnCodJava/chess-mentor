// Номер урока в курсе остаётся постоянным для сохранённого прогресса.
window.PlanMenu = (() => {
  const chapters = ['Перед моим ходом', 'Начало партии', 'Как построить план', 'Когда пора атаковать', 'Как довести партию до победы'];
  const chapterOf = index => Math.floor(index / 4);
  const chapterName = index => chapters[chapterOf(index)];
  function render(index, solved, openLesson) {
    const list = document.getElementById('plan-chapters');
    list.replaceChildren();
    const done = i => solved.includes('plan-'+(i+1));
    document.getElementById('plan-progress').textContent = 'Пройдено '+Plans.filter((_,i)=>done(i)).length+' из '+Plans.length;
    chapters.forEach((name,c) => {
      const panel = document.createElement('details');
      panel.open = c === chapterOf(index);
      const heading = document.createElement('summary');
      heading.textContent = name;
      panel.append(heading);
      Plans.slice(c*4,c*4+4).forEach((lesson,offset) => {
        const i = c*4+offset;
        const button = document.createElement('button');
        button.type='button';
        button.dataset.plan=i;
        const num = document.createElement('span');
        num.className='plan-number';
        num.textContent=String(i+1);
        const title = document.createElement('span');
        title.textContent=lesson.title;
        button.append(num,title);
        if(done(i)){
          const check=document.createElement('span');
          check.className='plan-check';check.textContent='✓';check.setAttribute('aria-label','Урок пройден');button.append(check);
        }
        button.addEventListener('click',()=>openLesson(i));
        panel.append(button);
      });
      list.append(panel);
    });
  }
  return {chapterName,render};
})();
