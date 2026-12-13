const collections = {
  idz: {title:'ИДЗ по неопределённому интегралу', description:'Индивидуальное домашнее задание', tasks:IDZ},
  definite: {title:'ИДЗ по определённому интегралу', description:'ИДЗ №10 · Вариант 20', tasks:DEFINITE},
  trainer: {title:'Тренажёр по неопределённому интегралу', description:'Тренажёр по методам интегрирования', tasks:TRAINER},
  'trainer-definite': {title:'Тренажёр по определённому интегралу', description:'Тренажёр по определённому интегралу', tasks:DEFINITE_TRAINER}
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
          upper: typeof a?.upper==='string' ? a.upper.slice(0,512) : '',
          unit: a?.unit==='кН' ? 'кН' : 'Н',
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
