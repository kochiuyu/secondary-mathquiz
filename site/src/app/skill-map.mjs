import {skillNames} from './skill-names.mjs';
import {matchesUnitSearch} from './unit-search.mjs';
import {independentFirstAnswer} from './session.mjs';

export function buildSkillMap(records, units, questionFamilies) {
  const recordsById = new Map(records.map(record => [record.id, record]));
  const familyToSkill = new Map();
  const familiesBySkill = new Map();
  for (const family of questionFamilies) {
    if (family.development || !recordsById.has(family.objective)) continue;
    familyToSkill.set(family.id, family.objective);
    if (!familiesBySkill.has(family.objective)) familiesBySkill.set(family.objective, []);
    familiesBySkill.get(family.objective).push(family);
  }
  const skills = new Map();
  const lessonSkills = new Map();
  for (const unit of units) {
    for (const record of records) {
      if (record.stage + '-' + record.unit !== unit.key || !familiesBySkill.has(record.id)) continue;
      const families = familiesBySkill.get(record.id);
      const lessons = unit.lessons.filter(lesson => lesson.families.some(id => familyToSkill.get(id) === record.id));
      // A later route for the same unit must not replace the earlier year's skills.
      if (!lessons.length) continue;
      const title = skillNames[record.id] || {en: record.description.en, zh: record.description['zh-Hant']};
      const shared = record.official_classification === 'integrated-statement' && skills.get(record.id);
      const skill = shared || {
        id: record.id, record, title, unit, lessons, families,
        manualOnly: families.every(family => family.contract === 'manual'),
        before: record.prerequisites.required, after: []
      };
      if (shared) {
        skill.units = [...(skill.units || [skill.unit]), unit];
        skill.lessons.push(...lessons);
      }
      skills.set(skill.id, skill);
      for (const lesson of lessons) {
        if (!lessonSkills.has(lesson.id)) lessonSkills.set(lesson.id, []);
        lessonSkills.get(lesson.id).push(skill);
      }
    }
  }
  for (const skill of skills.values()) {
    for (const id of skill.before) skills.get(id)?.after.push(skill.id);
  }
  return {skills, familyToSkill, recordsById, lessonSkills};
}

export function skillActivity(model, profile) {
  const stats = new Map([...model.skills.keys()].map(id =>
    [id, {opened: 0, attempted: 0, independent: 0, written: 0}]));
  const opened = new Set();
  for (const entry of profile.studied || []) {
    const match = /^lesson:([^:]+):v\d+$/.exec(entry);
    if (match) opened.add(match[1]);
  }
  for (const lesson of opened) {
    for (const skill of model.lessonSkills.get(lesson) || []) stats.get(skill.id).opened++;
  }
  for (const session of profile.sessions || []) {
    session.items.forEach((question, i) => {
      const currentObjective = model.familyToSkill.get(question.id);
      if (!currentObjective) return;
      const entry = stats.get(question.objective || currentObjective);
      const response = session.responses[i];
      if (!entry || !response?.attempts?.length) return;
      entry.attempted++;
      if (independentFirstAnswer(session.mode, question, response)) entry.independent++;
      if (question.contract.type === 'manual' && response.attempts.at(-1).status === 'manual') entry.written++;
    });
  }
  return stats;
}

export function findMapSkills(model, year, query) {
  return [...model.skills.values()].map(skill => {
    const unit = skill.units?.find(u => u.year === year);
    return unit ? {...skill, unit, lessons:unit.lessons} : skill;
  }).filter(skill => {
    if (skill.unit.year !== year) return false;
    const {record, unit, title} = skill;
    const terms = [title.en, title.zh, record.description.en, record.description['zh-Hant'],
      unit.title.en, unit.title.zh, record.unit_title?.en, record.unit_title?.['zh-Hant'], skill.id, record.official_reference, ...skill.lessons.flatMap(lesson => [lesson.title.en, lesson.title.zh])];
    return matchesUnitSearch(query, unit.unit, terms.join(' '));
  });
}
