const collections = {
  idz: {title:'ИДЗ', description:'Индивидуальное домашнее задание', tasks:IDZ},
  trainer: {title:'Тренажёр', description:'Тренажёр по методам интегрирования', tasks:TRAINER}
};
const storageKey = 'integral.practice.v1';
function loadState() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  const state = { dark:saved?.dark===true };
  for (const [key, {tasks}] of Object.entries(collections)) {
    const data = saved?.[key];
    state[key] = {
      current: Number.isInteger(data?.current) && tasks[data.current] ? data.current : 0,
      answers: tasks.map((_,i) => {
        const a = data?.answers?.[i];
        return {
          draft: typeof a?.draft==='string' ? a.draft.slice(0,512) : '',
          solved: a?.solved===true,
          favorite: a?.favorite===true
        };
      })
    };
  }
  return state;
}
const state = loadState();

function saveState() {
  try {
    localStorage.setItem(storageKey,JSON.stringify(state));
  } catch {
    document.getElementById('saved').textContent = 'Хранилище недоступно. Прогресс сохранится до закрытия страницы.';
  }
}
