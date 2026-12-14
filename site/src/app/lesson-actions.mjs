export function topicLessonActions(route,lang,lesson,scope) {
  const z=lang==='zh', target=lesson?` data-lesson="${lesson.id}"`:scope?` data-scope="${scope}"`:'';
  const actions=[
    ['practice',z?'開始練習':'Start practice'],['check',z?'獨立檢視':'Independent check'],['paper',z?'製作練習紙':'Make a worksheet']
  ];
  return `<div class="hero-actions">${actions.map(([name,label],i)=>`<button type="button" class="${i?'secondary':'primary'}" data-action="${route}-${name}"${target}>${label}</button>`).join('')}</div>`;
}
