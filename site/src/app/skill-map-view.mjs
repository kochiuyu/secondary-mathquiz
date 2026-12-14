import {escape} from '../renderers/math.mjs';
import {findMapSkills} from './skill-map.mjs';

function mapYearName(year, lang) {
  return lang === 'zh' ? {S1:'中一', S2:'中二', S3:'中三'}[year] : year;
}

function mapUnitTag(unit, lang) {
  return mapYearName(unit.year, lang) + ' · ' + (lang === 'zh' ? `第 ${unit.unit} 單元` : `Unit ${unit.unit}`);
}

function skillScope(record, lang) {
  const z = lang === 'zh';
  if (record.official_classification === 'enrichment') return z ? '選修增潤' : 'Optional enrichment';
  if (record.official_classification === 'non-foundation') return z ? '非基礎' : 'Non-foundation';
  return '';
}

function skillActivityLabel(stats, lang) {
  const z = lang === 'zh';
  if (stats.independent) return z ? '曾獨立答對' : 'Correct in an independent check';
  if (stats.written) return z ? '已提交書寫答案' : 'Written work submitted';
  if (stats.attempted) return z ? '曾作答' : 'Attempted';
  if (stats.opened) return z ? '已開啟相關課節' : 'Opened a linked lesson';
  return '';
}

function skillMapCard(skill, lang) {
  return `<a class="map-node" href="#skill-map/${skill.id}">
    <span class="map-unit-tag">${mapUnitTag(skill.unit, lang)}</span>
    <strong>${escape(skill.title[lang])}</strong></a>`;
}

function mapPathExample(model, year, lang) {
  const paths = {
    S1: {en:'From fractions to equations', zh:'從分數到方程', ids:['JS-1-6','JS-2-2','JS-8-1']},
    S2: {en:'From positive powers to index laws', zh:'從正整數次方到指數定律', ids:['JS-10-1','JS-10-2','JS-10-3']},
    S3: {en:'From reading to solving inequalities', zh:'從理解到解不等式', ids:['JS-14-1','JS-14-2','JS-14-3']}
  };
  const path = paths[year];
  const nodes = path.ids.map(id => model.skills.get(id));
  if (nodes.some((node, i) => !node || (i > 0 && !node.before.includes(path.ids[i - 1])))) return '';
  return `<section class="map-path" aria-labelledby="map-path-title"><h2 id="map-path-title">${path[lang]}</h2>
    <ol class="map-path-steps">${nodes.map(node => `<li>${skillMapCard(node, lang)}</li>`).join('')}</ol></section>`;
}

export function skillDirectory(model, year, query, stats, lang, expanded) {
  const z = lang === 'zh';
  const matches = findMapSkills(model, year, query);
  const groups = new Map();
  for (const skill of matches) {
    if (!groups.has(skill.unit.key)) groups.set(skill.unit.key, []);
    groups.get(skill.unit.key).push(skill);
  }
  const summary = z
    ? `${groups.size} 個單元 · ${matches.length} 項技能`
    : `${groups.size} ${groups.size === 1 ? 'unit' : 'units'} · ${matches.length} ${matches.length === 1 ? 'skill' : 'skills'}`;
  if (!matches.length) return {summary, html: `<p class="map-empty">${z ? '沒有符合的技能。請試用單元編號或其他關鍵字。' : 'No matching skills. Try a unit number or another keyword.'}</p>`};
  const html = [...groups.values()].map(skills => {
    const unit = skills[0].unit;
    const links = skills.map(skill => {
      const labels = [skillScope(skill.record,lang), skillActivityLabel(stats.get(skill.id),lang)].filter(Boolean);
      return `<li><a href="#skill-map/${skill.id}"><span>${escape(skill.title[lang])}${labels.length ? `<small>${labels.join(' · ')}</small>` : ''}</span><span aria-hidden="true">→</span></a></li>`;
    }).join('');
    const open = query.trim() || (expanded.get(unit.pickerKey || unit.key) ?? groups.size === 1);
    return `<details class="map-group" ${open ? 'open' : ''}>
      <summary data-map-unit="${unit.pickerKey || unit.key}"><span><span class="map-unit-tag">${z ? `第 ${unit.unit} 單元` : `Unit ${unit.unit}`}</span><strong>${escape(unit.title[lang])}</strong></span>
      <span class="map-group-count">${z ? `${skills.length} 項技能` : `${skills.length} ${skills.length === 1 ? 'skill' : 'skills'}`}</span></summary><ul>${links}</ul></details>`;
  }).join('');
  return {summary, html};
}

export function skillOverview(model, year, query, stats, lang, expanded) {
  const z = lang === 'zh';
  const results = skillDirectory(model, year, query, stats, lang, expanded);
  const yearLinks = ['S1','S2','S3'].map(y => `<a href="#skill-map/${y}" ${y === year ? 'aria-current="true"' : ''}>${mapYearName(y,lang)}</a>`).join('');
  return `<header class="page-heading map-heading"><div><h1>${z ? '技能地圖' : 'Skill map'}</h1>
    <p class="lede">${z ? '可沿建議路線探索，也可以選擇任何技能，開啟相關課節或練習。' : 'Follow a suggested path, or choose any skill to open its lessons and practice.'}</p></div>
    <div class="map-years" role="group" aria-label="${z ? '年級' : 'Year'}">${yearLinks}</div></header>
    ${mapPathExample(model,year,lang)}
    <section class="map-directory" aria-labelledby="map-directory-title">
      <div class="map-tools"><div><h2 id="map-directory-title">${z ? '按單元找技能' : 'Find a skill by unit'}</h2>
        <span id="map-result-count" role="status">${results.summary}</span></div>
        <div class="map-search"><label for="map-query">${z ? '搜尋技能' : 'Search skills'}</label>
        <div><input id="map-query" type="search" maxlength="100" value="${escape(query)}" placeholder="${z ? '技能、課節或單元編號' : 'Skill, lesson or unit number'}">
        <button type="button" class="clear-search" data-action="clear-map-search" ${query ? '' : 'hidden'}>${z ? '清除' : 'Clear'}</button></div></div></div>
      <div class="map-groups" id="map-results">${results.html}</div>
    </section>`;
}

function mapNeighbours(model, ids, side, lang) {
  const z = lang === 'zh', before = side === 'before';
  const title = before ? (z ? '可先溫習' : 'Builds on') : (z ? '接着可學' : 'Leads to');
  const links = ids.map(id => {
    const skill = model.skills.get(id);
    if (skill) return skillMapCard(skill,lang);
    const record = model.recordsById.get(id);
    if (!record) return '';
    return `<a class="map-node" href="#topic/${record.stage}-${record.unit}"><span class="map-unit-tag">${z ? '課程參考' : 'Curriculum reference'}</span>
      <strong>${escape(record.description[z ? 'zh-Hant' : 'en'])}</strong></a>`;
  }).filter(Boolean);
  const extra = links.length - 3;
  const more = extra > 0 ? `<details class="map-more"><summary>${z ? `再顯示 ${extra} 項` : `Show ${extra} more`}</summary>${links.slice(3).join('')}</details>` : '';
  const empty = before ? (z ? '可以由這裏開始。' : 'You can start here.') : (z ? '地圖暫未列出後續技能。' : 'No follow-on skill is mapped yet.');
  return `<section class="map-neighbours ${side}${links.length ? ' has-nodes' : ''}"><h2>${title}</h2>${links.slice(0,3).join('') || `<p class="map-none">${empty}</p>`}${more}</section>`;
}

function mapActivityView(stats, lang) {
  const z = lang === 'zh';
  const rows = [[z ? '已開啟的相關課節' : 'Linked lessons opened', stats.opened],
    [z ? '已作答的題目' : 'Questions attempted', stats.attempted],
    [z ? '首次獨立答對的新檢視題' : 'First answers correct in fresh independent checks', stats.independent]];
  if (stats.written) rows.push([z ? '已提交的書寫答案' : 'Written responses submitted',stats.written]);
  return `<section class="map-activity"><h2>${z ? '我的學習紀錄' : 'My activity'}</h2>
    ${!stats.opened && !stats.attempted ? `<p>${z ? '這個學習者檔案尚未有此技能的紀錄。' : 'This profile has no saved activity for this skill yet.'}</p>`
      : `<dl>${rows.map(([label,n]) => `<div><dt>${label}</dt><dd>${n}</dd></div>`).join('')}</dl>`}</section>`;
}

export function skillDetail(model, skill, stats, lang) {
  const z = lang === 'zh', scope = skillScope(skill.record,lang);
  const yearLabel=lesson=>skill.units?mapYearName(skill.units.find(u=>u.lessons.includes(lesson)).year,lang)+' · ':'';
  const lessons = skill.lessons.map(lesson => `<li><a href="#lesson/${lesson.id}">${yearLabel(lesson)}${escape(lesson.title[lang])}<span aria-hidden="true"> →</span></a></li>`).join('');
  const routes=skill.units||[skill.unit];
  return `${routes.map(unit=>`<a class="back-link" href="#skill-map/${unit.year}">← ${mapYearName(unit.year,lang)}${z?'技能地圖':' skill map'}</a>`).join(' · ')}
    <header class="page-heading map-detail-heading"><p class="map-unit-tag">${routes.map(u=>mapUnitTag(u,lang)).join(' / ')} · ${escape(skill.unit.title[lang])}${scope ? ' · ' + scope : ''}</p>
    <h1>${escape(skill.title[lang])}</h1></header>
    <section class="skill-connections" aria-label="${z ? '技能之間的連繫' : 'Skill connections'}">
      ${mapNeighbours(model,skill.before,'before',lang)}
      <section class="map-current"><h2>${z ? '這項技能' : 'This skill'}</h2>
        <p>${escape(skill.record.description[z ? 'zh-Hant' : 'en'])}</p>
        ${routes.map(unit=>`<div class="map-actions"><button type="button" class="primary" data-action="skill-practice" data-skill="${skill.id}" data-group="${unit.pickerKey}">${skill.units?mapYearName(unit.year,lang)+' · ':''}${z ? '練習這項技能' : 'Practise this skill'}</button>
        <button type="button" class="secondary" data-action="skill-check" data-skill="${skill.id}" data-group="${unit.pickerKey}">${skill.units?mapYearName(unit.year,lang)+' · ':''}${z ? '獨立檢視' : 'Independent check'}</button></div>`).join('')}
        ${skill.manualOnly ? `<small>${z ? '書寫答案須由教師評閱。' : 'A teacher reviews these written responses.'}</small>` : ''}
        <details class="map-question-types"><summary>${z ? '練習題型' : 'Question types'} (${skill.families.length})</summary>
          <ul>${skill.families.map(family=>`<li>${escape(family.title[lang])}</li>`).join('')}</ul></details></section>
      ${mapNeighbours(model,skill.after,'after',lang)}
    </section>
    <div class="map-resources"><section><h2>${z ? '相關課節' : 'Lessons for this skill'}</h2><ul class="map-lessons">${lessons}</ul></section>
      ${mapActivityView(stats.get(skill.id),lang)}</div>`;
}

export function lessonMapLinks(model, lessonId, lang) {
  const linked = model.lessonSkills.get(lessonId);
  if (!linked?.length) return '';
  return `<section class="map-lesson-footer"><h2>${lang === 'zh' ? '本課在技能地圖的位置' : 'This lesson on the skill map'}</h2><ul class="map-lessons">
    ${linked.map(skill => `<li><a href="#skill-map/${skill.id}">${escape(skill.title[lang])}</a></li>`).join('')}</ul></section>`;
}
