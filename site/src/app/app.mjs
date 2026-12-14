import {scientificFamilies} from '../math/scientific-families.mjs';
import {splitSciDraft} from '../math/scientific-notation.mjs';
import {indexFamilies} from '../math/index-families.mjs';
import {indicesLessons,recordedIndexExamples} from '../lessons/indices.mjs';
import {indexHub,indexLessonView} from './index-views.mjs';
import {inequalityContextFamilies} from '../math/inequality-contexts.mjs';
import {inequalitySolvingFamilies} from '../math/inequality-solving.mjs';
import {inequalityPreview,inequalitySolutionDiagram} from '../renderers/inequality-answer.mjs';
import {markAnswer} from '../math/marking.mjs';
import {inequalityConceptFamilies} from '../math/inequality-concepts.mjs';
import {inequalityLessons,recordedInequalityExamples} from '../lessons/inequalities.mjs';
import {inequalityHub,inequalityLessonView} from './inequality-views.mjs';
import {constructionLessons,recordedConstructionExamples} from '../lessons/construction.mjs';
import {constructionDiagram} from '../renderers/construction.mjs';
import {surdFamilies} from '../math/surds.mjs';
import {surdLessons,recordedSurdExamples} from '../lessons/surds.mjs';
import {surdPreview} from '../renderers/surds.mjs';
import {rationalFamilies,rationalFeedback} from '../math/rational.mjs';
import {rationalLessons,recordedRationalExamples} from '../lessons/rational.mjs';
import {rationalHub,rationalLessonView} from './rational-views.mjs';
import {estimationCoreFamilies,estimationFeedback} from '../math/estimation.mjs';
import {estimationLessons,recordedEstimationExamples} from '../lessons/estimation.mjs';
import {estimationHub,estimationLessonView} from './estimation-views.mjs';
import {ratioFamilies,ratioFeedback} from '../math/ratios.mjs';
import {ratioLessons,recordedRatioExamples} from '../lessons/ratios.mjs';
import {ratioHub,ratioLessonView} from './ratio-views.mjs';
import {percentageFamilies,percentageFeedback} from '../math/percentages.mjs';
import {percentageLessons,recordedPercentageExamples} from '../lessons/percentages.mjs';
import {percentageHub,percentageLessonView} from './percentage-views.mjs';
import {basicLadderResult} from '../renderers/basic-ladder.mjs';
import {basicFamilies,basicFeedback} from '../math/basic.mjs';
import {basicLessons,recordedBasicExamples} from '../lessons/basic.mjs';
import {basicHub,basicLessonView} from './basic-views.mjs';
import {reasonGuidance} from '../renderers/review.mjs';
import {inquiryUnitTitle,inquiryLessons,recordedInquiryExamples} from '../lessons/inquiry.mjs';
import {inquiryFamilies} from '../math/inquiry.mjs';
import {inquiryWorked,inquiryExploreResult,iqPeriodResult} from '../renderers/inquiry.mjs';
import {inquiryHub,inquiryLessonView,linkedInquiryActivity} from './inquiry-views.mjs';
import {presentationUnitTitle, presentationLessons,recordedPresentationExamples} from '../lessons/presentation.mjs';
import {presentationFamilies,presentationFeedback} from '../math/presentation.mjs';
import {presentationWorked,pdExploreResult} from '../renderers/presentation.mjs';
import {presentationHub,presentationLessonView} from './presentation-views.mjs';
import {investigationsFamilies} from '../math/investigations.mjs';
import {fieldworkFamilies} from '../math/fieldwork.mjs';
import {simultaneousFamilies,simultaneousFeedback} from '../math/simultaneous.mjs';
import {identitiesFamilies,identitiesFeedback} from '../math/identities.mjs';
import {polynomialsFamilies,polynomialsFeedback} from '../math/polynomials.mjs';
import {probabilityFamilies,probabilityFeedback} from '../math/probability.mjs';
import {centresFamilies,centresFeedback} from '../math/centres.mjs';
import {mensurationFamilies,mensurationFeedback} from '../math/mensuration.mjs';
import {trigonometryFamilies,trigonometryFeedback} from '../math/trigonometry.mjs';
import {frequencyFamilies,frequencyFeedback} from '../math/frequency.mjs';
import {sectionFamilies,sectionFeedback} from '../math/section.mjs';
import {changesFamilies,changesFeedback} from '../math/changes.mjs';
import {expectationFamilies,expectationFeedback} from '../math/expectation.mjs';
import {formulaeFamilies,formulaeFeedback} from '../math/formulae.mjs';
import {quadFamilies,quadFeedback} from '../math/quad.mjs';
import {similarFamilies,similarFeedback} from '../math/similar.mjs';
import {sectorFamilies,sectorFeedback} from '../math/sectors.mjs';
import {investigationsLessons,investigationsTitles,recordedInvestigationsExamples} from '../lessons/investigations.mjs';
import {fieldworkLessons,fieldworkTitles,recordedFieldworkExamples} from '../lessons/fieldwork.mjs';
import {simultaneousLessons,simultaneousTitles,recordedSimultaneousExamples} from '../lessons/simultaneous.mjs';
import {identitiesLessons,identitiesTitles,recordedIdentitiesExamples} from '../lessons/identities.mjs';
import {polynomialsLessons,polynomialsTitles,recordedPolynomialsExamples} from '../lessons/polynomials.mjs';
import {probabilityLessons,probabilityTitles,recordedProbabilityExamples} from '../lessons/probability.mjs';
import {centresLessons,centresTitles,recordedCentresExamples} from '../lessons/centres.mjs';
import {mensurationLessons,mensurationTitles,recordedMensurationExamples} from '../lessons/mensuration.mjs';
import {trigonometryLessons,trigonometryTitles,recordedTrigonometryExamples} from '../lessons/trigonometry.mjs';
import {frequencyLessons,frequencyTitles,recordedFrequencyExamples} from '../lessons/frequency.mjs';
import {sectionLessons,sectionTitles,recordedSectionExamples} from '../lessons/section.mjs';
import {changesLessons,changesTitles,recordedChangesExamples} from '../lessons/changes.mjs';
import {expectationLessons,expectationTitles,recordedExpectationExamples} from '../lessons/expectation.mjs';
import {formulaeLessons,formulaeTitles,recordedFormulaeExamples} from '../lessons/formulae.mjs';
import {quadLessons,quadTitles,recordedQuadExamples} from '../lessons/quad.mjs';
import {similarLessons,similarTitles,recordedSimilarExamples} from '../lessons/similar.mjs';
import {sectorLessons,sectorTitles,recordedSectorExamples} from '../lessons/sectors.mjs';
import {investigationsHub,investigationsLessonView,investigationsActivityResult} from './investigations-views.mjs';
import {fieldworkHub,fieldworkLessonView,fieldworkActivityResult} from './fieldwork-views.mjs';
import {simultaneousHub,simultaneousLessonView,simultaneousActivityResult} from './simultaneous-views.mjs';
import {identitiesHub,identitiesLessonView,identitiesActivityResult} from './identities-views.mjs';
import {polynomialsHub,polynomialsLessonView,polynomialsActivityResult} from './polynomials-views.mjs';
import {probabilityHub,probabilityLessonView,probabilityActivityResult} from './probability-views.mjs';
import {centresHub,centresLessonView,centresActivityResult} from './centres-views.mjs';
import {mensurationHub,mensurationLessonView,mensurationActivityResult} from './mensuration-views.mjs';
import {trigonometryHub,trigonometryLessonView,trigonometryActivityResult} from './trigonometry-views.mjs';
import {frequencyHub,frequencyLessonView,frequencyActivityResult} from './frequency-views.mjs';
import {sectionHub,sectionLessonView,sectionActivityResult} from './section-views.mjs';
import {changesHub,changesLessonView,changesActivityResult} from './changes-views.mjs';
import {expectationHub,expectationLessonView,expectationActivityResult} from './expectation-views.mjs';
import {formulaeHub,formulaeLessonView,formulaeActivityResult} from './formulae-views.mjs';
import {quadHub,quadLessonView,quadActivityResult} from './quad-views.mjs';
import {similarHub,similarLessonView,similarActivityResult} from './similar-views.mjs';
import {sectorHub,sectorLessonView,sectorActivityResult} from './sectors-views.mjs';
import {groupedFamilies,groupedFeedback} from '../math/grouped.mjs';
import {groupedLessons,groupedTitles,recordedGroupedExamples} from '../lessons/grouped.mjs';
import {groupedHub,groupedLessonView,gmActivityResult} from './grouped-views.mjs';
import {pythagorasFamilies} from '../math/pythagoras.mjs';
import {pythagorasLessons,pythagorasPaperTitles,recordedPythagorasExamples} from '../lessons/pythagoras.mjs';
import {pythagorasHub,pythagorasLessonView,pyActivityResult} from './pythagoras-views.mjs';
import {congruentFamilies} from '../math/congruent.mjs';
import {congruentLessons,congruentPaperTitles,recordedCongruentExamples} from '../lessons/congruent.mjs';
import {congruentHub,congruentLessonView,cgOverlay,cgMethodPanel,cgRulePanel} from './congruent-views.mjs';
import {solidFamilies} from '../math/solids.mjs';
import {solidLessons,solidPaperTitles,recordedSolidExamples} from '../lessons/solids.mjs';
import {solidHub,solidLessonView,solidSectionResult} from './solid-views.mjs';
import {measurementFoundationTitle,measurementLessons,recordedMeasurementExamples} from '../lessons/measurement.mjs';
import {measurementFamilies,measurementFeedback} from '../math/measurement.mjs';
import {measurementWorked,meGraduationResult,meStackResult} from '../renderers/measurement.mjs';
import {measurementHub,measurementLessonView} from './measurement-views.mjs';
import {centralUnitTitle,centralLessons,recordedCentralExamples} from '../lessons/central-tendency.mjs';
import {centralFamilies,centralFeedback,centralAnswerText} from '../math/central-tendency.mjs';
import {ctCandidateResult,centralComparison,centralWorked} from '../renderers/central-tendency.mjs';
import {centralHub,centralLessonView} from './central-views.mjs';
import {organisationLessons, recordedOrganisationExamples, organisationUnitTitle} from '../lessons/organisation.mjs';
import {organisationFamilies, organisationFeedback} from '../math/organisation.mjs';
import {frequencyEntry, updateFrequencyEntry, organisationAnswerText, organisationSolution, groupingExplorerTable, groupingExplorerReason} from '../renderers/organisation.mjs';
import {organisationHub, organisationLessonView} from './organisation-views.mjs';
import {coordinateLessons, recordedCoordinateExamples, coordinateUnitTitle, coordinateMirrors, coordinateMirrorExample} from '../lessons/coordinates.mjs';
import {coordinateFamilies, coordinateFeedback} from '../math/coordinates.mjs';
import {coordinatePlotControl, handleCoordinatePlot} from '../renderers/coordinates.mjs';
import {coordinateHub, coordinateLessonView, coordinateMirrorResult} from './coordinate-views.mjs';
import {polygonLessons, recordedPolygonExamples, polygonPaperTitles, polygonLessonTurns} from '../lessons/polygons.mjs';
import {polygonFamilies, polygonFeedback} from '../math/polygons.mjs';
import {polygonHub, polygonLessonView, polygonTurnResult} from './polygon-views.mjs';
import {angleLessons,recordedAngleExamples,angleUnitTitle} from '../lessons/angles.mjs';
import {angleFamilies} from '../math/angles.mjs';
import {angleHub,angleLessonView} from './angle-views.mjs';
import {equationLessons,recordedEquationExamples,equationUnitTitle} from '../lessons/equations.mjs';
import {equationFamilies} from '../math/equations.mjs';
import {equationHub,equationLessonView} from './equation-views.mjs';
import {expressionLessons,recordedExpressionExamples,expressionUnitTitle} from '../lessons/expressions.mjs';
import {expressionFamilies} from '../math/expressions.mjs';
import {expressionHub,expressionLessonView} from './expression-views.mjs';
import {signedFeedback} from '../math/signed-feedback.mjs';
import {signedLessons,recordedLessonExamples} from '../lessons/signed.mjs';
import {curriculumFamilies} from '../math/signed.mjs';
import {signedPlacementControl,signedStudyMessage} from '../renderers/signed-placement.mjs';
import {signedHub,signedLessonView} from './signed-views.mjs';
import {families,generate} from '../math/registry.mjs';
import {matchesUnitSearch} from './unit-search.mjs';
import {buildSkillMap,skillActivity} from './skill-map.mjs';
import {skillDirectory,skillOverview,skillDetail,lessonMapLinks} from './skill-map-view.mjs';
import {repository,freshProfile,PREFIX} from './storage.mjs';
import {createSession,answer,checkedAttempt,evidenceSummary,workedExample,avoidExposedExamples,setReason,selfReviewReason,setAnswerDraft} from './session.mjs';
import {localizedPaperTitle,createPaper,validatePaper,preparePaper,previewCoordinator} from '../papers/paper.mjs';
import {escape as esc,math,indexMath,radixMath,diagram,optionLabel,optionContent} from '../renderers/math.mjs';
import {renderPaper,printableDocument,paperCSS} from '../papers/render.mjs';
import {progressImportReview} from './imports.mjs';

const allRationalLessons=[...rationalLessons,...surdLessons,...constructionLessons];
const lessonTopics=[
 {route:'basic',en:'Basic computation',zh:'基礎計算',lessons:basicLessons},
 {route:'percentages',en:'Percentages',zh:'百分法',lessons:percentageLessons},
 {route:'ratios',en:'Rates and ratios',zh:'率、比及比例',lessons:ratioLessons},
 {route:'rational',en:'Roots and number types',zh:'方根與數的分類',lessons:allRationalLessons},
 {route:'estimation',en:'Estimation',zh:'近似值與估算',lessons:estimationLessons},
 {route:'signed',en:'Directed numbers',zh:'有向數',lessons:signedLessons},
 {route:'indices',en:'Integral indices',zh:'整數指數',lessons:indicesLessons},
 {route:'expressions',en:'Expressions',zh:'代數式',lessons:expressionLessons},
 {route:'equations',en:'Equations',zh:'方程',lessons:equationLessons},
 {route:'inequalities',en:'Inequalities',zh:'不等式',lessons:inequalityLessons},
 {route:'inquiry',en:'Inquiry and investigation',zh:'探索與研究',lessons:inquiryLessons,families:inquiryFamilies,year:'S1'},
 {route:'presentation',en:'Presentation of data',zh:'數據的表達',lessons:presentationLessons,families:presentationFamilies},
 {route:'investigations',en:'Inquiry and investigation',zh:'探索與研究',lessons:investigationsLessons,families:investigationsFamilies,year:'S2',pickerKey:'js-32-s2',paperTitles:investigationsTitles},
 {route:'fieldwork',en:'Inquiry and investigation',zh:'探索與研究',lessons:fieldworkLessons,families:fieldworkFamilies,year:'S3',pickerKey:'js-32-s3',paperTitles:fieldworkTitles},
 {route:'simultaneous',en:'Linear equations in two unknowns',zh:'二元一次方程',lessons:simultaneousLessons,families:simultaneousFamilies,year:'S2',paperTitles:simultaneousTitles},
 {route:'identities',en:'Identities',zh:'恆等式',lessons:identitiesLessons,families:identitiesFamilies,year:'S2',paperTitles:identitiesTitles},
 {route:'polynomials',en:'Polynomials',zh:'多項式',lessons:polynomialsLessons,families:polynomialsFamilies,year:'S2',paperTitles:polynomialsTitles},
 {route:'probability',en:'Probability',zh:'概率',lessons:probabilityLessons,families:probabilityFamilies,year:'S2',paperTitles:probabilityTitles},
 {route:'centres',en:'Centres of triangles',zh:'三角形的心',lessons:centresLessons,families:centresFamilies,year:'S3',paperTitles:centresTitles},
 {route:'mensuration',en:'Mensuration',zh:'求積法',lessons:mensurationLessons,families:mensurationFamilies,year:'S3',paperTitles:mensurationTitles,sections:{foundation:mensurationFamilies.slice(0,10),applications:mensurationFamilies.slice(10,16)}},
 {route:'trigonometry',en:'Trigonometry',zh:'三角學',lessons:trigonometryLessons,families:trigonometryFamilies,year:'S3',paperTitles:trigonometryTitles,sections:{foundation:trigonometryFamilies.slice(0,12),applications:trigonometryFamilies.slice(12)}},
 {route:'frequency',en:'Frequency charts',zh:'頻數圖',lessons:frequencyLessons,families:frequencyFamilies,year:'S3',pickerKey:'js-29-s3',paperTitles:frequencyTitles,sections:{foundation:frequencyFamilies.slice(0,8),applications:frequencyFamilies.slice(8)}},
 {route:'section',en:'Coordinate formulas',zh:'坐標公式',lessons:sectionLessons,families:sectionFamilies,year:'S3',pickerKey:'js-26-s3',paperTitles:sectionTitles},
 {route:'changes',en:'Changing every value',zh:'數據變換',lessons:changesLessons,families:changesFamilies,year:'S3',pickerKey:'js-30-s3',paperTitles:changesTitles},
 {route:'expectation',en:'Expected value',zh:'期望值',lessons:expectationLessons,families:expectationFamilies,year:'S3',pickerKey:'js-31-s3',paperTitles:expectationTitles},
 {route:'formulae',en:'Formulae',zh:'公式',lessons:formulaeLessons,families:formulaeFamilies,year:'S3',paperTitles:formulaeTitles},
 {route:'quad',en:'Quadrilaterals',zh:'四邊形',lessons:quadLessons,families:quadFamilies,year:'S2',paperTitles:quadTitles},
 {route:'similar',en:'Similar triangles',zh:'相似三角形',lessons:similarLessons,families:similarFamilies,year:'S2',paperTitles:similarTitles},
 {route:'sectors',en:'Arc lengths and areas of sectors',zh:'弧長和扇形面積',lessons:sectorLessons,families:sectorFamilies,year:'S2',paperTitles:sectorTitles},
 {route:'pythagoras',en:'Pythagoras’ theorem',zh:'畢氏定理',lessons:pythagorasLessons,families:pythagorasFamilies,year:'S2',paperTitles:pythagorasPaperTitles},
 {route:'congruent',en:'Congruent triangles',zh:'全等三角形',lessons:congruentLessons,families:congruentFamilies,year:'S2',paperTitles:congruentPaperTitles},
 {route:'solids',en:'3-D figures',zh:'立體圖形',lessons:solidLessons,families:solidFamilies},
 {route:'measurement',en:'Errors in measurement',zh:'量度的誤差',lessons:measurementLessons,families:measurementFamilies},
 {route:'central-tendency',en:'Measures of central tendency',zh:'集中趨勢的度量',lessons:centralLessons,families:centralFamilies},
 {route:'grouped',en:'Measures of central tendency',zh:'集中趨勢的度量',lessons:groupedLessons,families:groupedFamilies,year:'S2',
  pickerKey:'js-30-s2',paperTitles:groupedTitles,sections:{grouped:groupedFamilies.slice(0,6),weighted:groupedFamilies.slice(6)}},
 {route:'organisation',en:'Organisation of data',zh:'數據的組織',lessons:organisationLessons,families:organisationFamilies},
 {route:'coordinates',en:'Rectangular coordinates',zh:'直角坐標',lessons:coordinateLessons,families:coordinateFamilies},
 {route:'polygons',en:'Polygons',zh:'多邊形',lessons:polygonLessons,families:polygonFamilies},
 {route:'angles',en:'Angles and parallel lines',zh:'角與平行線',lessons:angleLessons},
];
const worksheetTitles={};
for(const [prefix,unitTitles,lessons] of [
 ['EX',[expressionUnitTitle],expressionLessons], ['EQ',[equationUnitTitle],equationLessons],
 ['GE',[angleUnitTitle],angleLessons], ['PG',Object.values(polygonPaperTitles),polygonLessons],
 ['RC',[coordinateUnitTitle],coordinateLessons], ['OD',[organisationUnitTitle],organisationLessons],
 ['PD',[presentationUnitTitle],presentationLessons], ['CT',[centralUnitTitle],centralLessons],
 ['IV',Object.values(investigationsTitles),investigationsLessons],
 ['FW',Object.values(fieldworkTitles),fieldworkLessons],
 ['SE',Object.values(simultaneousTitles),simultaneousLessons],
 ['IT',Object.values(identitiesTitles),identitiesLessons],
 ['PL',Object.values(polynomialsTitles),polynomialsLessons],
 ['PB',Object.values(probabilityTitles),probabilityLessons],
 ['TC',Object.values(centresTitles),centresLessons],
 ['MS',Object.values(mensurationTitles),mensurationLessons],
 ['TG',Object.values(trigonometryTitles),trigonometryLessons],
 ['FC',Object.values(frequencyTitles),frequencyLessons],
 ['SD',Object.values(sectionTitles),sectionLessons],
 ['DC',Object.values(changesTitles),changesLessons],
 ['EV',Object.values(expectationTitles),expectationLessons],
 ['FM',Object.values(formulaeTitles),formulaeLessons],
 ['QD',Object.values(quadTitles),quadLessons],
 ['ST',Object.values(similarTitles),similarLessons],
 ['AS',Object.values(sectorTitles),sectorLessons],
 ['GM',Object.values(groupedTitles),groupedLessons],
 ['PY',Object.values(pythagorasPaperTitles),pythagorasLessons],
 ['CG',Object.values(congruentPaperTitles),congruentLessons],
 ['SF',Object.values(solidPaperTitles),solidLessons],
 ['IQ',[inquiryUnitTitle],inquiryLessons], ['ME',[measurementFoundationTitle],measurementLessons]
]){
 worksheetTitles[prefix]=[...unitTitles,...lessons.map(lesson=>lesson.paperTitle||lesson.title)];
}
const authoredLessons=lessonTopics.flatMap(topic=>topic.lessons);
const authoredFamilies=families.filter(family=>!family.development);
let studyUnits=[], lessonQuery='', lessonYear='all', pickerDraft=null;
let skillModel, mapStats, mapYear='S1', mapQuery='';
const mapExpanded = new Map();
const t=(en,zh)=>lang==='zh'?zh:en;
const L={en:'English',zh:'繁體中文'};
const root=document.querySelector('#app');
let lang=new URL(location.href).searchParams.get('lang')==='zh'?'zh':'en';
let solidCutIndex=0;
let polygonTurn=45;
let coordinateMirror=-1;
let groupingWidth=3;
const ivSettings={};const fwSettings={};
const seSettings={};
const itSettings={};
const plSettings={};
const pbSettings={};
const tcSettings={};const msSettings={};const tgSettings={};const fcSettings={};const sdSettings={};const dcSettings={};const evSettings={};const fmSettings={};
const qdSettings={};
const stSettings={};
const asSettings={};
const gmSettings={};
let centralWait=7,centralCandidate=5;
let basicFirstDivisor=2;
let signedStudyPoint='';
let inquiryPeriod='all';
const inquirySettings={'IQ-L1':1,'IQ-L2':1,'IQ-L3':6};
const presentationSettings={votes:'bar',baseline:'0',weather:'rain'};
const measurementSettings={step:1000,count:1};
let storage;try{storage=localStorage;}catch{storage={getItem(){throw Error();},setItem(){throw Error();}};}
const repo=repository(storage);
let registry=repo.registry(),profile,storageIssue='',catalogue=[],units=[],currentFeedback=null,menuOpen=false,paperKey=false;
const preparePreview=previewCoordinator();
const backupReview=progressImportReview();
function clearBackupReview(){
 backupReview.cancel();
 document.querySelector('#import-review').innerHTML='';
}
try{profile=repo.load(registry.active,registry.profiles.find(p=>p.id===registry.active)?.name);}catch{profile=freshProfile(registry.active);storageIssue='version';}
if(repo.volatile)storageIssue='unavailable';
const queryParams=new URL(location.href).searchParams;
let filters={year:/^S[1-6]$/.test(queryParams.get('year'))?queryParams.get('year'):'all',classification:['foundation','non-foundation','enrichment','integrated-statement'].includes(queryParams.get('scope'))?queryParams.get('scope'):'all',q:(queryParams.get('q')||'').slice(0,100)};
function saveFilters(){const url=new URL(location.href);for(const [key,value] of [['year',filters.year],['scope',filters.classification],['q',filters.q]]){if(!value||value==='all')url.searchParams.delete(key);else url.searchParams.set(key,value);}history.replaceState(null,'',url);}
const icon=(name)=>{
 const paths={map:'M8 7v12a4 4 0 0 0 4 4h8M8 11h12M8 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM24 7a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM24 19a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',progress:'M5 26h22M9 21v-5M16 21V9M23 21V4',catalogue:'M5 6h5v5H5ZM15 8h12M5 15h5v5H5ZM15 17h12M5 24h5M15 25h12',learn:'M5 4h7c3 0 4 2 4 2s1-2 4-2h7v22h-7c-3 0-4 2-4 2s-1-2-4-2H5ZM16 6v22',practice:'M7 22l-1 5 5-1L27 10l-4-4ZM19 10l4 4',revise:'M25 11A11 11 0 1 0 27 20M25 4v8h-8',paper:'M8 3h13l6 6v20H8ZM21 3v7h6M12 16h10M12 21h10'};
 return `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${paths[name]||paths.practice}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};
function save(){if(storageIssue==='version')return;const result=repo.save(profile);if(!result.ok)storageIssue=result.reason;updateStorageNotice();}
function notice(){return storageIssue?`<div class="notice warning" role="status">${storageIssue==='conflict'?t('Another tab changed this profile. This tab keeps your work in memory. Export a backup before reloading.','另一分頁已更新此學習者。本分頁保留目前資料；重新載入前請先匯出備份。'):storageIssue==='version'?t('This saved profile needs a supported version. It has not been overwritten.','已儲存的資料需要相容版本；原資料未被覆寫。'):t('Browser saving is unavailable. Work continues in memory; export a backup before closing.','瀏覽器暫時無法儲存。可繼續使用，但關閉前請匯出備份。')} <a href="#progress">${t('Backups','備份')}</a></div>`:'';}
function updateStorageNotice(){const el=document.querySelector('#storage-notice');if(el)el.innerHTML=notice();}
function seed(){return Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36);}
function go(hash){currentFeedback=null;if(location.hash==='#'+hash)render();else location.hash=hash;}
function setMenu(open){
 menuOpen=open;
 const sidebar=document.querySelector('.sidebar'),column=document.querySelector('.main-column');
 sidebar?.classList.toggle('open',open);
 if(column)column.inert=open;
 if(open){sidebar?.setAttribute('role','dialog');sidebar?.setAttribute('aria-modal','true');}
 else {sidebar?.removeAttribute('role');sidebar?.removeAttribute('aria-modal');}
 document.querySelector('.mobile-menu')?.setAttribute('aria-expanded',String(open));
 document.querySelector(open?'.sidebar a':'.mobile-menu')?.focus();
}
function active(){const id=location.hash.split('/')[1];return profile.sessions.find(s=>s.id===id);}
function defaultFamily(f){return !f.optional&&!['non-foundation','enrichment'].includes(f.classification);}
function selected(ids){return families.filter(f=>ids.includes(f.id));}
function title(en,zh,description='') {
  return `<div class="page-heading"><h1>${t(en,zh)}</h1>${description?`<p class="lede">${description}</p>`:''}</div>`;
}
function button(text,action,extra='',secondary=false){return `<button ${/\btype=/.test(extra)?'':'type="button"'} class="${secondary?'secondary':'primary'}" data-action="${action}" ${extra}>${text}</button>`;}
function statusLabel(c){return {foundation:t('Foundation','基礎'), 'non-foundation':t('Non-foundation','非基礎'),mixed:t('Foundation + non-foundation','基礎及非基礎'),enrichment:t('Optional enrichment','選修增潤'),'integrated-statement':t('Integrated activity','綜合活動')}[c]||c;}
function shell(content, section) {
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  const [page, subpage] = location.hash.slice(1).split('/');
  const mode = page === 'session' ? active()?.mode : subpage;
  let current = section;
  if (['session','learn','setup'].includes(section)) current = mode === 'check' ? 'setup/check' : 'setup/practice';
  if (section === 'year' || section === 'topic') current = 'catalogue';
  if (section === 'lesson' || lessonTopics.some(topic => topic.route === section)) current = 'home';
  const destinations = [
    ['home', t('Lessons', '課節'), 'learn'],
    ['skill-map', t('Skill map', '技能地圖'), 'map'],
    ['setup/practice', t('Practice', '練習'), 'practice'],
    ['setup/check', t('Independent check', '獨立檢視'), 'revise'],
    ['paper', t('Worksheets', '練習紙'), 'paper'],
    ['progress', t('My progress', '學習紀錄'), 'progress'],
    ['catalogue', t('Curriculum', '課程目錄'), 'catalogue']
  ];
  const sectionName = destinations.find(([href]) => href === current)?.[1] || t('About', '關於');
  const selectedSkill = section === 'skill-map' && skillModel.skills.get(subpage);
  document.title = (selectedSkill ? selectedSkill.title[lang] + ' · ' : '') + sectionName + ' · MathQuiz';
  const navLinks = destinations.map(([href, label, symbol]) =>
    `<a href="#${href}" ${current === href ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${label}</span></a>`
  ).join('');
  const years = ['一','二','三','四','五','六'].map((label, i) =>
    `<a href="#year/S${i+1}">${t('S'+(i+1), '中'+label)}</a>`
  ).join('');
  root.innerHTML = `<div class="workspace">
    <aside id="site-navigation" class="sidebar ${menuOpen ? 'open' : ''}" aria-label="${t('Main navigation','主導覽')}">
      <div class="brand-row"><a class="brand" href="#home"><span class="brand-mark" aria-hidden="true">∠</span><span>MathQuiz<small>${t('SECONDARY','中學數學')}</small></span></a><button type="button" class="icon-button sidebar-close" data-action="menu" aria-label="${t('Close navigation','關閉導覽')}">×</button></div>
      <nav aria-label="${t('Workspace','學習空間')}">${navLinks}</nav>
      <div class="sidebar-route"><p>${t('Browse by year','按年級瀏覽')}</p><div>${years}</div></div>
      <div class="sidebar-bottom"><a href="#about" ${section==='about'?'aria-current="page"':''}>${t('About & sources','關於及資料來源')}</a></div>
    </aside>
    <div class="main-column"><header class="topbar">
      <button class="icon-button mobile-menu" type="button" data-action="menu" aria-controls="site-navigation" aria-expanded="${menuOpen}" aria-label="${t('Toggle navigation','開關導覽')}">☰</button>
      <span class="topbar-label">${sectionName}</span>
      <div class="topbar-controls"><label class="sr-only" for="profile-select">${t('Learner profile','學習者')}</label><select id="profile-select">${registry.profiles.map(p=>`<option value="${esc(p.id)}" ${p.id===profile.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select><button class="language-button" type="button" data-action="language" lang="${lang==='en'?'zh-Hant':'en'}">${lang==='en'?'繁體中文':'English'}</button></div>
    </header><div id="storage-notice">${notice()}</div><main id="main" tabindex="-1">${content}</main>
    <footer class="site-footer"><span>${t('Teaching draft · Independent content review pending.','教學初稿 · 尚待獨立內容審閱。')}</span></footer></div></div>`;
}

function lessonResults() {
  const cards = [];
  for (const topic of studyUnits) {
    if (lessonYear !== 'all' && topic.year !== lessonYear) continue;
    const nameMatch = matchesUnitSearch(lessonQuery, topic.unit, [topic.title.en, topic.title.zh, topic.en, topic.zh].join(' '));
    const matchedLessons = nameMatch ? [] : topic.lessons.filter(lesson =>
      matchesUnitSearch(lessonQuery, topic.unit, lesson.title.en + ' ' + lesson.title.zh));
    if (!nameMatch && !matchedLessons.length) continue;
    const count = topic.lessons.length;
    const links = matchedLessons.map(lesson =>
      `<a href="#lesson/${lesson.id}">${esc(lesson.title[lang])}<span aria-hidden="true"> →</span></a>`).join('');
    cards.push(`<article class="study-card"><a class="study-topic" href="#${topic.route}">
      <span class="study-card-meta">${studyYearLabel(topic.year)} · ${t('Unit '+topic.unit, '第 '+topic.unit+' 單元')}<span>${t(count+' lessons',count+' 課')}</span></span>
      <strong>${esc(topic.title[lang])}</strong><span class="study-arrow" aria-hidden="true">→</span>
    </a>${links?`<div class="study-lesson-links">${links}</div>`:''}</article>`);
  }
  const n = cards.length;
  const summary = t(`${n} ${n===1?'topic':'topics'}`, `${n} 個課題`);
  const empty = `<div class="study-empty"><h3>${t('No matching lessons','沒有符合的課節')}</h3><p>${t('Try a topic name or a unit number.','請試用課題名稱或單元編號搜尋。')}</p></div>`;
  return {summary, cards: cards.join('') || empty};
}

function updateLessonResults() {
  const results = lessonResults();
  document.querySelector('#study-result-count').textContent = results.summary;
  document.querySelector('#study-results').innerHTML = results.cards;
  document.querySelector('[data-library-map]').href = lessonYear==='all'?'#skill-map':'#skill-map/'+lessonYear;
  document.querySelector('[data-action="clear-lessons"]').hidden = !lessonQuery && lessonYear === 'all';
}

function studyYearLabel(year) {
  return t(year, {S1:'中一', S2:'中二', S3:'中三'}[year]);
}

function mapPage(part) {
  mapStats = skillActivity(skillModel, profile);
  if (skillModel.skills.has(part)) return skillDetail(skillModel, skillModel.skills.get(part), mapStats, lang);
  const year = part || 'S1';
  if (!['S1','S2','S3'].includes(year)) return notFound();
  if (mapYear !== year) { mapYear = year; mapQuery = ''; }
  return skillOverview(skillModel, year, mapQuery, mapStats, lang, mapExpanded);
}

function updateMapSearch() {
  const result = skillDirectory(skillModel, mapYear, mapQuery, mapStats, lang, mapExpanded);
  document.querySelector('#map-results').innerHTML = result.html;
  document.querySelector('#map-result-count').textContent = result.summary;
  document.querySelector('[data-action="clear-map-search"]').hidden = !mapQuery;
}

function home() {
  const unfinished = profile.sessions.filter(s => !s.completedAt).at(-1);
  const results = lessonResults();
  const startLink = unfinished
    ? `<a class="primary" href="#session/${esc(unfinished.id)}">${t('Continue your session','繼續上次練習')} <span aria-hidden="true">→</span></a>`
    : `<a class="primary" href="#lesson/${studyUnits[0].lessons[0].id}">${t('Start Unit 1','開始第 1 單元')} <span aria-hidden="true">→</span></a>`;
  return `<header class="home-hero study-heading"><div><h1>${t('Choose a maths lesson','選擇數學課節')}</h1>
      <p>${t(`${authoredLessons.length} bilingual lessons across ${studyUnits.length} topics.`,`${studyUnits.length} 個課題，共 ${authoredLessons.length} 課雙語教材。`)}</p></div>
      <div class="study-actions">${startLink}<a class="secondary" href="#paper">${t('Make a worksheet','製作練習紙')}</a></div></header>
    <section class="study-directory" aria-labelledby="study-directory-title">
      <div class="directory-toolbar"><div><h2 id="study-directory-title">${t('Lesson library','課節目錄')}</h2><span id="study-result-count" role="status">${results.summary}</span> <a class="map-library-link" href="#skill-map${lessonYear==='all'?'':'/'+lessonYear}" data-library-map>${t('Explore the skill map','探索技能地圖')} <span aria-hidden="true">→</span></a></div>
        <div class="study-filters"><div class="study-search"><label for="study-query">${t('Search lessons','搜尋課節')}</label>
          <div class="search-input-row"><input id="study-query" type="search" maxlength="100" value="${esc(lessonQuery)}" placeholder="${t('Topic, lesson or unit number','課題、課節或單元編號')}">
          </div></div><label class="study-year">${t('Year','年級')}<select id="study-year">
          <option value="all">${t('All years','所有年級')}</option>${[...new Set(studyUnits.map(topic=>topic.year))].sort().map(year=>
            `<option value="${year}" ${lessonYear===year?'selected':''}>${studyYearLabel(year)}</option>`).join('')}</select></label>
          <button class="clear-search" type="button" data-action="clear-lessons" ${lessonQuery||lessonYear!=='all'?'':'hidden'}>${t('Clear filters','清除篩選')}</button></div>
      </div><div id="study-results" class="study-grid">${results.cards}</div>
    </section>`;
}

function catalogueView(year=null){
 if(year)filters.year=year;
 return title(year?year+' learning route':'Explore the curriculum',year?`中${{'S1':'一','S2':'二','S3':'三','S4':'四','S5':'五','S6':'六'}[year]}學習路線`:'探索課程',t('Find a topic by year, keyword or official objective. These routes are suggestions; schools can teach in a different order.','按年級、關鍵字或官方學習重點搜尋。路線只供參考，學校可按需要調整次序。'))+`<div class="filter-panel"><label class="search-field"><span>${t('Search topics and objectives','搜尋課題及學習重點')}</span><input id="catalogue-search" type="search" maxlength="100" value="${esc(filters.q)}" placeholder="${t('Try fractions, angles or JS8.1','例如：分數、角、JS8.1')}"></label><label>${t('Year','年級')}<select id="year-filter"><option value="all">${t('All years','所有年級')}</option>${[1,2,3,4,5,6].map(n=>`<option ${filters.year==='S'+n?'selected':''}>S${n}</option>`).join('')}</select></label><label>${t('Curriculum scope','課程範圍')}<select id="class-filter">${['all','foundation','non-foundation','enrichment','integrated-statement'].map(c=>`<option value="${c}" ${filters.classification===c?'selected':''}>${c==='all'?t('All topics','所有課題'):statusLabel(c)}</option>`).join('')}</select></label></div><div class="section-heading catalogue-summary"><p id="catalogue-count" class="muted" aria-live="polite"></p><button type="button" class="secondary" data-action="clear-filters">${t('Clear filters','清除篩選')}</button></div><div id="catalogue-grid" class="topic-grid"></div>`;
}
function filterCatalogue(){
 const normalize=s=>String(s).toLowerCase().replace(/[\s:._-]/g,'');const query=normalize(filters.q);
 const matching=catalogue.filter(r=>{
  const years=r.suggested_route;
  const yearOK=filters.year==='all'||years===filters.year||(years==='S1-S3'&&['S1','S2','S3'].includes(filters.year))||(years==='S4-S6'&&['S4','S5','S6'].includes(filters.year))||(filters.year==='S6'&&r.stage==='cp');
  const classOK=filters.classification==='all'||r.official_classification===filters.classification||
    (filters.classification==='foundation'&&r.official_classification==='integrated-statement')||(r.official_classification==='mixed'&&['foundation','non-foundation'].includes(filters.classification));
  const text=normalize(r.id+' '+r.stage+r.official_reference+' '+r.unit_title.en+' '+r.unit_title['zh-Hant']+' '+r.description.en+' '+r.description['zh-Hant']);
  return yearOK&&classOK&&text.includes(query);
 });
 const matchingIds=new Set(matching.map(r=>r.id));
 const available=families.filter(f=>matchingIds.has(f.objective));
 const found=new Set(matching.map(r=>r.stage+'-'+r.unit));
 const list=units.filter(u=>found.has(u.key));
 document.querySelector('#catalogue-count').textContent=t(`${list.length} topics · ${matching.length} mapped objectives and statements`,`${list.length} 個課題 · ${matching.length} 項學習重點及綜合陳述`);
 document.querySelector('#catalogue-grid').innerHTML=list.length?list.map(u=>`<a class="topic-card" href="#topic/${u.key}"><div class="topic-meta"><span>${u.stage==='js'?t('JUNIOR','初中'):t('SENIOR COMPULSORY','高中必修')}</span><span class="pill subtle">${u.key==='js-32'&&available.some(f=>f.topic===u.key&&!f.development)?t('S1, S2 and S3 activities available','備有中一、中二及中三活動'):available.some(f=>f.topic===u.key&&!f.development)?t('Pilot draft','試點初稿'):available.some(f=>f.topic===u.key)?t('Sample practice','示例練習'):t('Planned','規劃中')}</span></div><h2>${esc(u.title[lang==='zh'?'zh-Hant':'en'])}</h2><p>${esc(matching.filter(r=>r.stage+'-'+r.unit===u.key)[0].description[lang==='zh'?'zh-Hant':'en'])}</p><div class="topic-bottom"><span>${u.records.filter(r=>matchingIds.has(r.id)).length} ${t('mapped records','項記錄')}</span><span>${t('View topic','查看課題')}</span></div></a>`).join(''):`<div class="empty-state"><h2>${t('No matching topics','沒有符合條件的課題')}</h2><p>${t('Try a shorter keyword or choose all years.','請嘗試較短的關鍵字或選擇所有年級。')}</p></div>`;
}
function topicView(key){
 const u=units.find(u=>u.key===key);if(!u)return notFound();
 const available=families.filter(f=>f.topic===key),fs=available.some(f=>!f.development)?available.filter(f=>!f.development):available;
 const hasS1Subset=['js-26','js-29','js-30'].includes(key);
 const readinessRecords=key==='js-31'?u.records.filter(r=>r.suggested_route==='S2'):hasS1Subset?u.records.filter(r=>r.suggested_route==='S1'):u.records;
 const prereqs=[...new Set(readinessRecords.flatMap(r=>r.prerequisites.required))].slice(0,5).map(id=>catalogue.find(r=>r.id===id)).filter(Boolean);
 const inquiryLink=key==='js-32'?`<section class="panel pilot-start"><div><h2>${t('S1 investigations','中一探究活動')}</h2><p>${t('These S1 activities connect algebra, geometry and data within the shared S1–S3 unit. A teacher reviews each investigation record.','這些中一活動把代數、幾何和數據連繫起來，屬於中一至中三共用的單元。每份研究記錄由教師評閱。')}</p></div><a class="primary" href="#inquiry">${t('Open S1 investigations','開啟中一探究活動')}</a></section>`:'';
 const presentationLink=key==='js-29'?`<section class="panel pilot-start"><div><h2>${t('S1 presentation of data','中一數據的表達')}</h2><p>${t('Draw stem-and-leaf diagrams and histograms, read a weather chart and check a headline.','繪畫幹葉圖和直方圖、解讀氣象圖，並用圖中的數據查證標題。')}</p></div><a class="primary" href="#presentation">${t('Open S1 chart lessons','開啟中一統計圖課節')}</a></section>`:'';
 const groupedLink=key==='js-30'?`<section class="panel pilot-start"><div><h2>${t('S2 grouped data and weighted means','中二分組數據與加權平均數')}</h2><p>${t('Estimate a mean and median, find the modal classes and compare weights.','估計平均數和中位數，找出眾數組，並比較權數。')}</p></div><a class="primary" href="#grouped">${t('Open S2 Unit 30 lessons','開啟中二第 30 單元課節')}</a>${button(t('Start S2 practice','開始中二練習'),'grouped-practice','',true)}</section>`:'';
 const investigationsLink=key==='js-32'?`<section class="panel pilot-start"><h2>${t('S2 investigations','中二探索與研究')}</h2><a class="primary" href="#investigations">${t('Open Unit 32 lessons','開啟第 32 單元課節')}</a></section>`:'';
 const fieldworkLink=key==='js-32'?`<section class="panel pilot-start"><h2>${t('S3 investigations','中三探索與研究')}</h2><a class="primary" href="#fieldwork">${t('Open Unit 32 lessons','開啟第 32 單元課節')}</a></section>`:'';
 const simultaneousLink=key==='js-9'?`<section class="panel pilot-start"><h2>${t('S2 linear equations in two unknowns','中二二元一次方程')}</h2><a class="primary" href="#simultaneous">${t('Open Unit 9 lessons','開啟第 9 單元課節')}</a></section>`:'';
 const identitiesLink=key==='js-12'?`<section class="panel pilot-start"><h2>${t('S2 identities','中二恆等式')}</h2><a class="primary" href="#identities">${t('Open Unit 12 lessons','開啟第 12 單元課節')}</a></section>`:'';
 const polynomialsLink=key==='js-11'?`<section class="panel pilot-start"><h2>${t('S2 polynomials','中二多項式')}</h2><a class="primary" href="#polynomials">${t('Open Unit 11 lessons','開啟第 11 單元課節')}</a></section>`:'';
 const probabilityLink=key==='js-31'?`<section class="panel pilot-start"><h2>${t('S2 probability','中二概率')}</h2><a class="primary" href="#probability">${t('Open Unit 31 lessons','開啟第 31 單元課節')}</a></section>`:'';
 const centresLink=key==='js-24'?`<section class="panel pilot-start"><h2>${t('S3 triangle centres','中三三角形的心')}</h2><a class="primary" href="#centres">${t('Open Unit 24 lessons','開啟第 24 單元課節')}</a></section>`:'';
 const mensurationLink=key==='js-18'?`<section class="panel pilot-start"><h2>${t('S3 mensuration','中三求積法')}</h2><a class="primary" href="#mensuration">${t('Open Unit 18 lessons','開啟第 18 單元課節')}</a></section>`:'';
 const trigonometryLink=key==='js-27'?`<section class="panel pilot-start"><h2>${t('S3 trigonometry','中三三角學')}</h2><a class="primary" href="#trigonometry">${t('Open Unit 27 lessons','開啟第 27 單元課節')}</a></section>`:'';
 const frequencyLink=key==='js-29'?`<section class="panel pilot-start"><h2>${t('S3 frequency charts','中三頻數圖')}</h2><a class="primary" href="#frequency">${t('Open Unit 29 lessons','開啟第 29 單元課節')}</a></section>`:'';
 const sectionLink=key==='js-26'?`<section class="panel pilot-start"><h2>${t('S3 coordinate formulas','中三坐標公式')}</h2><a class="primary" href="#section">${t('Open Unit 26 lessons','開啟第 26 單元課節')}</a></section>`:'';
 const changesLink=key==='js-30'?`<section class="panel pilot-start"><h2>${t('S3 changes in averages','中三數據變換')}</h2><a class="primary" href="#changes">${t('Open Unit 30 lessons','開啟第 30 單元課節')}</a></section>`:'';
 const expectationLink=key==='js-31'?`<section class="panel pilot-start"><h2>${t('S3 expected value','中三期望值')}</h2><a class="primary" href="#expectation">${t('Open Unit 31 lessons','開啟第 31 單元課節')}</a></section>`:'';
 const formulaeLink=key==='js-13'?`<section class="panel pilot-start"><h2>${t('S3 formulae','中三公式')}</h2><a class="primary" href="#formulae">${t('Open Unit 13 lessons','開啟第 13 單元課節')}</a></section>`:'';
 const quadLink=key==='js-23'?`<section class="panel pilot-start"><h2>${t('S2 quadrilaterals','中二四邊形')}</h2><a class="primary" href="#quad">${t('Open Unit 23 lessons','開啟第 23 單元課節')}</a></section>`:'';
 const similarLink=key==='js-22'?`<section class="panel pilot-start"><h2>${t('S2 similar triangles','中二相似三角形')}</h2><a class="primary" href="#similar">${t('Open Unit 22 lessons','開啟第 22 單元課節')}</a></section>`:'';
 const sectorLink=key==='js-16'?`<section class="panel pilot-start"><h2>${t('S2 arcs and sectors','中二弧長和扇形面積')}</h2><a class="primary" href="#sectors">${t('Open Unit 16 lessons','開啟第 16 單元課節')}</a></section>`:'';
 const pythagorasLink=key==='js-25'?`<section class="panel pilot-start"><h2>${t('S2 Pythagoras’ theorem','中二畢氏定理')}</h2><a class="primary" href="#pythagoras">${t('Open Unit 25 lessons','開啟第 25 單元課節')}</a></section>`:'';
 const congruentLink=key==='js-21'?`<section class="panel pilot-start"><h2>${t('S2 Congruent triangles','中二全等三角形')}</h2><a class="primary" href="#congruent">${t('Open Unit 21 lessons','開啟第 21 單元課節')}</a></section>`:'';
 const solidLink=key==='js-17'?`<section class="panel pilot-start"><h2>${t('S2 3-D figures','中二立體圖形')}</h2><a class="primary" href="#solids">${t('Open Unit 17 lessons','開啟第 17 單元課節')}</a></section>`:'';
 const measurementLink=key==='js-15'?`<section class="panel pilot-start"><div><h2>${t('S1 errors in measurement','中一量度的誤差')}</h2><p>${t('Read a scale, find error bounds and compare precision. An optional lesson explores measuring objects in batches.','讀取刻度、求誤差界限及比較量度的準確度。選修課節探討批量量度。')}</p></div><a class="primary" href="#measurement">${t('Open S1 measurement lessons','開啟中一量度課節')}</a></section>`:'';
 const centralLink=key==='js-30'?`<section class="panel pilot-start"><div><h2>${t('S1 measures of central tendency','中一集中趨勢的度量')}</h2><p>${t('Find a mean, median or mode, interpret a reported modal class and test a claim against the records.','求平均數、中位數和眾數，解讀已知的眾數組，並用數據查證說法。')}</p></div><a class="primary" href="#central-tendency">${t('Open S1 central tendency lessons','開啟中一集中趨勢的課節')}</a></section>`:'';
 const organisationLink = key === 'js-28' ? `<section class="panel pilot-start"><div><h2>${t('S1 organisation of data','中一數據的組織')}</h2><p>${t('Compare counts with measurements, correct a frequency table and choose class limits for a set of records.','比較點算和量度數據、修正頻數分佈表，並為一批記錄選擇組別界限。')}</p></div><a class="primary" href="#organisation">${t('Open data organisation lessons','開啟數據的組織課節')}</a></section>` : '';
 const coordinateLink = key === 'js-26' ? `<section class="panel pilot-start"><div><h2>${t('S1 rectangular coordinates', '中一直角坐標')}</h2><p>${t('Read and plot points, measure lengths and areas, and transform points on a grid.', '在方格上讀坐標、標點、量距離、求面積及進行點的變換。')}</p></div><a class="primary" href="#coordinates">${t('Open S1 coordinate lessons', '開啟中一直角坐標課節')}</a></section>` : '';
 const polygonLink = key === 'js-20' ? `<section class="panel pilot-start"><h2>${t('Polygons', '多邊形')}</h2><a class="primary" href="#polygons">${t('Open polygon lessons', '開啟多邊形課節')}</a></section>` : '';
 return investigationsLink+fieldworkLink+simultaneousLink+identitiesLink+polynomialsLink+probabilityLink+centresLink+mensurationLink+trigonometryLink+frequencyLink+sectionLink+changesLink+expectationLink+formulaeLink+quadLink+similarLink+sectorLink+pythagorasLink+congruentLink+solidLink+inquiryLink+presentationLink+measurementLink+centralLink+groupedLink+organisationLink+coordinateLink+polygonLink+(key==='js-10'?'<section class="panel pilot-start"><div><h2>'+t('Learn integral indices','學習整數指數')+'</h2><p>'+t('Four Foundation lessons, a separate binary lesson and optional hexadecimal enrichment.','四課基礎教材，另設二進制換算及十六進制選修增潤。')+'</p></div><a class="primary" href="#indices">'+t('Open Unit 10 lessons','開啟第十單元課堂')+'</a></section>':'')+(key==='js-14'?`<section class="panel pilot-start"><div><h2>${t('Understand inequalities','理解不等式')}</h2><p>${t('Two bilingual concept lessons and four choice families; solving lessons follow later.','兩課雙語概念教材及四類選擇題；解不等式將在後續加入。')}</p></div><a class="primary" href="#inequalities">${t('Open the learning path','開啟學習路線')}</a></section>`:'')+(key==='js-4'?`<section class="panel pilot-start"><div><h2>${t('Learn roots and number types','學習方根與數的分類')}</h2><p>${t('Two foundation lessons, two additional surd lessons and one optional, manually reviewed construction investigation.','兩節基礎課、兩節額外根式課，以及一項須人手評閱的選修構作探究。')}</p></div><a class="primary" href="#rational">${t('Open the learning path','開啟學習路徑')}</a></section>`:'')+(key==='js-3'?`<section class="panel pilot-start"><div><h2>${t('Learn approximation and estimation','學習近似值與估算')}</h2><p>${t('Three core bilingual lessons and an optional, wholly manual investigation.','三課雙語核心教材，以及全題人工評閱的選修探究。')}</p></div><a class="primary" href="#estimation">${t('Open the learning path','開啟學習路徑')}</a></section>`:'')+(key==='js-6'?`<section class="panel pilot-start"><div><h2>${t('Learn rates, ratios and proportions','學習率、比及比例')}</h2><p>${t('Four lessons and eleven question sets cover linked ratios, direct and inverse proportion, and park plans.','四課雙語教材及十一類題目涵蓋合併比、正反比例及公園平面圖。')}</p></div><a class="primary" href="#ratios">${t('Open the learning path','開啟學習路徑')}</a></section>`:'')+(key==='js-5'?`<section class="panel pilot-start"><div><h2>${t('Learn percentages','學習百分法')}</h2><p>${t('Four bilingual lessons cover changes of base, shop offers, growth and depreciation.','四課雙語教材涵蓋基準量的改變、折扣優惠、增長及折舊。')}</p></div><a class="primary" href="#percentages">${t('Open the learning path','開啟學習路徑')}</a></section>`:'')+(key==='js-1'?`<section class="panel pilot-start"><div><h2>${t('Learn basic computation','學習基礎計算')}</h2><p>${t('Four bilingual lessons and eleven question sets cover divisibility, powers, prime factors, short division and exact arithmetic.','四課雙語教材及十一類題目涵蓋整除性、乘方、質因數分解、短除法及準確運算。')}</p></div><a class="primary" href="#basic">${t('Open the learning path','開啟學習路徑')}</a></section>`:'')+(key==='js-19'?`<section class="panel pilot-start"><div><h2>${t('Learn angles and parallel lines','學習角與平行線')}</h2><p>${t('Three bilingual lessons and nine question types include angle deductions, auxiliary parallels and a teacher-reviewed proof.','三節雙語課共九類題目，包括角的推論、輔助平行線及由教師評閱的證明。')}</p></div><a class="primary" href="#angles">${t('Open the learning path','開啟學習路線')}</a></section>`:'')+(key==='js-8'?`<section class="panel pilot-start"><div><h2>${t('Learn equations','學習方程')}</h2><p>${t('Solve and check equations, write a model for a book transfer and use a perimeter to find a length.','解方程並檢驗，為書本調動列方程，再由周界求長。')}</p></div><a class="primary" href="#equations">${t('Open the learning path','開啟學習路線')}</a></section>`:'')+(key==='js-7'?`<section class="panel pilot-start"><div><h2>${t('Learn expressions','學習代數式')}</h2><p>${t('Three lessons and nine question types cover words, formulas, growing patterns and input–output rules.','三節課及九類題目涵蓋文字、公式、增長圖案及輸入輸出規則。')}</p></div><a class="primary" href="#expressions">${t('Open the learning path','開啟學習路線')}</a></section>`:'')+(key==='js-2'?`<section class="panel pilot-start"><div><h2>${t('Learn directed numbers','學習有向數')}</h2><p>${t('Four bilingual lessons and nine question sets cover number-line placement, nested operations and signed changes.','四課雙語教材及九類題目涵蓋數線標點、多重括號運算和有向變化。')}</p></div><a class="primary" href="#signed">${t('Open the learning path','開啟學習路線')}</a></section>`:'')+`<a class="back-link" href="#catalogue">${t('Curriculum','課程目錄')}</a>`+title(u.title.en,u.title['zh-Hant'],t('See the goals, preparation and next connections for this topic.','查看學習目標、預備知識及相關課題。'))+`<div class="topic-layout"><div><section class="panel"><div class="section-heading"><h2>${t('What you will work towards','學習目標')}</h2><span class="pill">${key==='js-12'?t('S2 lessons available','備有中二課節'):key==='js-11'?t('S2 lessons available','備有中二課節'):key==='js-31'?t('S2 lessons available','備有中二課節'):key==='js-23'?t('S2 lessons available','備有中二課節'):key==='js-22'?t('S2 lessons available','備有中二課節'):key==='js-16'?t('S2 lessons available','備有中二課節'):key==='js-26'?t('S1 and S3 lessons available','備有中一及中三課節'):key==='js-30'?t('S1, S2 and S3 lessons available','備有中一至中三課節'):t('Content planned','教材規劃中')}</span></div><ul class="objective-list">${u.records.map(r=>`<li><div><strong>${esc(r.description[lang==='zh'?'zh-Hant':'en'])}</strong><small>${esc(r.official_reference||t('Integrated statement','綜合陳述'))} · ${statusLabel(r.official_classification)}${(hasS1Subset||key==='js-31')?' · '+esc(r.suggested_route):''}</small>${r.classification_components?.length?`<ul>${r.classification_components.map(c=>`<li>${esc(c.description[lang==='zh'?'zh-Hant':'en'])} <small>${statusLabel(c.classification)}</small></li>`).join('')}</ul>`:''}</div></li>`).join('')}</ul></section><details class="panel scope"><summary>${t('Scope and source notes','範圍及資料來源')}</summary><p>${esc(u.records[0].scope.site_unit_boundary_summary)}</p><p>${t('The scope summary is an English planning note. Official English and Chinese objective wording is paired in the catalogue.','以上範圍摘要為英文規劃筆記；目錄中的學習重點已配對官方中英文版本。')}</p><a href="planning/source-register.md" target="_blank" rel="noopener">${t('Source register','資料來源記錄')}</a></details></div><aside><section class="panel topic-action"><span class="activity-icon">${icon('practice')}</span><h2>${fs.length?t('Try this topic','試做這個課題'):t('On the learning map','已加入學習地圖')}</h2><p>${fs.length?t('Use a sample session to try the practice workflow.','透過示例題目，體驗練習流程。'):t('Lessons and questions will be authored after the prototype is checked.','原型檢查後，將按規劃編寫教材及題目。')}</p>${fs.length?button(['js-26','js-29','js-30','js-32'].includes(key)?t('Start S1 practice','開始中一練習'):t('Start sample practice','開始示例練習'),'start-topic',`data-topic="${key}"`):`<a class="secondary" href="#setup/practice">${t('Explore sample practice','查看示例練習')}</a>`}</section><section class="panel"><h3>${key==='js-29'?t('Before S1 chart practice','中一統計圖練習的預備知識'):key==='js-30'?t('Before S1 central tendency practice','中一集中趨勢練習的預備知識'):key==='js-26'?t('Before S1 coordinate practice','中一直角坐標練習的預備知識'):t('Before this','預備知識')}</h3>${prereqs.length?`<ul class="link-list">${prereqs.map(r=>`<li><a href="#topic/${r.stage}-${r.unit}">${esc(r.unit_title[lang==='zh'?'zh-Hant':'en'])}</a></li>`).join('')}</ul>`:`<p>${t('Check arithmetic, measurement and vocabulary readiness as needed.','按需要重溫計算、度量及詞彙。')}</p>`}<p class="muted">${t('Preparation helps; it never locks a topic.','預備知識有助學習，但不會限制課題存取。')}</p></section></aside></div>`;
}
// One curriculum unit can have different sets of lessons in different years.
// Retain the original picker value for the first route and scope later ones separately.
const pickerOverrides=new Map(lessonTopics.filter(t=>t.pickerKey).flatMap(t=>t.families.map(f=>[f.id,t.pickerKey])));
const pickerKeyFor=f=>pickerOverrides.get(f.id)||f.topic;
function topicsInScope(scope) {
  if (scope === 'all') return null;
  return new Set(studyUnits.filter(topic => topic.year === scope || topic.pickerKey === scope).map(topic => topic.pickerKey));
}

function pickerSelection(scope) {
  const topics = topicsInScope(scope);
  return new Set(families.filter(f =>
    !f.development && (defaultFamily(f)||['js-30-s3','js-31-s3'].includes(scope)&&pickerKeyFor(f)===scope) && (!topics || topics.has(pickerKeyFor(f)))).map(f => f.id));
}

function currentPicker() {
  const key = profile.id + ':' + location.hash;
  if (!pickerDraft || pickerDraft.key !== key) {
    pickerDraft = {key, scope:lessonYear, ids:pickerSelection(lessonYear), count:6, open:false};
  }
  return pickerDraft;
}

function selectionText(count) {
  return count ? t(`${count} selected`, `已選 ${count} 項`) : t('Select at least one type', '請至少選一種題型');
}

function questionPicker(mode) {
  const draft = currentPicker(), paper = mode === 'paper';
  const action = paper ? 'build-paper' : 'submit-setup';
  const submitLabel = paper ? t('Build worksheet','建立練習紙') : mode === 'learn' ? t('Open guided example','開啟引導例子') :
    mode === 'check' ? t('Start check','開始檢視') : t('Start practice','開始練習');
  const topicOptions = studyUnits.map(topic =>
    `<option value="${topic.pickerKey}" ${draft.scope===topic.pickerKey?'selected':''}>${['js-26','js-29','js-30','js-31','js-32'].includes(topic.key)?studyYearLabel(topic.year)+' · ':''}${t('Unit '+topic.unit,'第 '+topic.unit+' 單元')} · ${esc(topic.title[lang])}</option>`).join('');
  const topics = topicsInScope(draft.scope);
  const years = [...new Set(studyUnits.map(topic => topic.year))].sort();
  const options = families.map(f => {
    const visible = !topics || (topics.has(pickerKeyFor(f)) && !f.development);
    const type = f.development ? t('Development example','開發示例') : f.optional ? t('Optional enrichment','選修增潤') : statusLabel(f.classification);
    return `<label class="set-option" data-family-topic="${pickerKeyFor(f)}" ${f.development?'data-example':''} ${visible?'':'hidden'}>
      <input type="checkbox" name="family" value="${f.id}" ${draft.ids.has(f.id)?'checked':''}>
      <span><strong>${esc(f.title[lang])}</strong><small>${esc(f.objective)}${type?' · '+esc(type):''}${f.classification==='integrated-statement'?t(' · Teacher review',' · 教師評閱'):''}</small></span></label>`;
  }).join('');
  return `<div class="picker-fields">
    <label class="picker-topic">${t('Topic','課題')}<select data-picker="scope">
      <optgroup label="${t('Mixed topics','混合課題')}"><option value="all">${t('All years · mixed topics','所有年級 · 混合課題')}</option>
      ${years.map(year=>`<option value="${year}" ${draft.scope===year?'selected':''}>${studyYearLabel(year)} · ${t('mixed topics','混合課題')}</option>`).join('')}</optgroup>
      <optgroup label="${t('Individual units','個別單元')}">${topicOptions}</optgroup></select></label>
    <label>${t('Questions','題數')}<select name="count" data-picker="count">${(paper?[3,6,9,12]:[4,6,8,12]).map(n=>
      `<option ${n===draft.count?'selected':''}>${n}</option>`).join('')}</select></label>
    <button class="primary" type="submit" data-action="${action}" ${draft.ids.size?'':'disabled'}>${submitLabel}</button></div>
    ${paper?'':`<input type="hidden" name="mode" value="${mode}">`}
    <details class="type-picker" data-picker-details ${draft.open?'open':''}><summary>${t('Choose individual question types','自選題型')}
      <span data-picker-total aria-live="polite">${selectionText(draft.ids.size)}</span></summary>
      <div class="picker-tools"><button type="button" data-action="picker-suggested">${t('Select suggested types','選取建議題型')}</button>
      <button type="button" data-action="picker-none">${t('Clear selection','清除選擇')}</button></div>
      <div class="set-list">${options}</div></details>`;
}

function syncPickerForm(form, rewriteOptions) {
  const draft = currentPicker();
  if (rewriteOptions) {
    const topics = topicsInScope(draft.scope);
    for (const label of form.querySelectorAll('[data-family-topic]')) {
      label.hidden = !!topics && (!topics.has(label.dataset.familyTopic) || label.hasAttribute('data-example'));
      const checkbox = label.querySelector('input');
      checkbox.checked = draft.ids.has(checkbox.value);
    }
  }
  form.querySelector('[data-picker-total]').textContent = selectionText(draft.ids.size);
  form.querySelector('[type="submit"]').disabled = !draft.ids.size;
}

function setup(mode) {
  const isLearn = mode === 'learn', isCheck = mode === 'check';
  const heading = isLearn ? t('Guided example','引導例子') : isCheck ? t('Independent check','獨立檢視') : t('Practice','練習');
  const description = isLearn ? t('Read a worked example before trying the questions.','先閱讀解題示例，再試做題目。') :
    isCheck ? t('Answer independently first. You can review your working afterwards.','先獨立作答，完成後可重溫解題過程。') :
    t('Choose a topic or try a mix. Hints are available as you work.','可選擇單一課題或混合課題。作答期間可查看提示。');
  return `<header class="page-heading"><h1>${heading}</h1><p class="lede">${description}</p></header>
    <form id="session-setup" class="panel picker-panel">${questionPicker(mode)}</form>
    ${mode==='practice'?`<a class="text-link setup-example" href="#setup/learn">${t('See a worked example first','先看解題示例')} →</a>`:''}`;
}

function learnView(id){
 const s=profile.sessions.find(s=>s.id===id);if(!s)return notFound();
 const q=workedExample(s);
 return title('Notice the idea. Try it yourself.','留意概念，再自己試做。',t('Read the model, then try questions whose retained exposure is checked separately.','先看引導例子，再試做題目；系統會另外檢查已儲存的例子曝光紀錄。'))+`<div class="learn-layout"><section class="question-card"><p class="eyebrow">${t('WORKED EXAMPLE','引導例子')}</p><h2>${esc(q.prompt[lang])}</h2><div class="math-display">${math(q.math,q.id,lang)}</div>${diagram(q,lang)}<div class="explanation"><h3>${t('Choose the idea','選擇方法')}</h3><p>${esc(q.hint[lang])}</p><h3>${t('Follow the working','查看步驟')}</h3><p>${esc(q.solution[lang])}</p>${(['investigations-grid','fieldwork-grid','simultaneous-grid','identities-grid','polynomials-grid','probability-grid','centres-figure','mensuration-figure','trigonometry-figure','frequency-figure','section-figure','changes-figure','expectation-figure','formulae-figure','quad-figure','similar-figure','circle-sector','grouped-means','pythagoras','congruent-triangle','solid-figure','coordinate-grid','short-division','signed-placement','estimation-receipt','percentage-offers','percentage-periods','ratio-link','ratio-plan-key'].includes(q.diagram?.type)||['SN03','GE08','GE09'].includes(q.id))?diagram(q,lang,true):q.diagram?.type==='inquiry'?inquiryWorked(q,lang):q.id.startsWith('PD')?presentationWorked(q,lang):q.id.startsWith('ME')?measurementWorked(q,lang):q.id.startsWith('CT')?centralWorked(q,lang):organisationSolution(q,lang)}</div>${button(t('Try fresh questions','試做新題目'),'begin-after-learn',`data-session="${s.id}"`)}</section><aside class="panel"><h2>${t('What to carry forward','記住這個重點')}</h2><p>${esc(q.hint[lang])}</p><p>${t('Reading a solution is study. A fresh, unrevealed check provides different evidence.','閱讀答案屬於研習；未看提示的新題目能提供不同的學習證據。')}</p></aside></div>`;
}
function reasonReviewText(r){return r.manualReview==='self'&&r.reason.trim()?t('Reasoning: self-reviewed, not teacher-verified.','理由：已自行評閱，並未經教師核實。'):t('Your written reason still needs review.','書面理由仍需評閱。');}
function feedbackHTML(result,q,r){
 if(!result)return '';
 if(['linked-ratio','prime-product','mode-list','median-candidates','mean-counterexample','frequency-table','class-plan','ordered-pair','quadratic-surd','linear-inequality','index-monomial','scientific-notation','radix-integer'].includes(q.contract.type))result={...result,...markAnswer(q.contract,result.input??r.input,lang)};
 const words={correct:t('Correct answer','答案正確'),incorrect:t('Try another approach','再試一個方法'),'wrong-form':q.contract.type==='linked-ratio'?t('Reduce all three terms','請將三項一同約簡'):q.contract.type==='prime-product'?t('Complete the prime factorisation','完成質因數分解'):q.contract.type==='scientific-notation'?t('Right value; use the requested form','數值正確；請按要求改寫'):q.contract.type==='index-monomial'?t('Equivalent expression; use collected positive indices','算式等價；請合併因式並用正整數指數'):q.contract.type==='linear-inequality'?t('Equivalent values — isolate x','範圍相同，請把 x 獨立放在一邊'):q.contract.type==='quadratic-surd'?t('Equivalent value — simplify the form','數值相等，請化簡形式'):q.contract.type==='number'?t('Give a final number or fraction','請填寫最終數值或分數'):t('Equivalent value — expand the brackets','數值等價；請展開括號'),invalid:t('Check the input','檢查輸入'),unsupported:t('This input needs another form','請使用支援的輸入形式'),empty:t('Enter your answer','請輸入答案'),manual:t('Ready for review','待評閱')};
 const explanations={manual:t('Recorded for model/rubric review. This response has not been automatically judged correct or incorrect.','已記錄，待按參考例子及評準評閱；系統並未自動判定此作答正確或錯誤。'),correct:t('Your final answer matches.','你的最終答案相符。'),incorrect:t('Check the signs, operations and question conditions.','請檢查正負號、運算及題目條件。'),'wrong-form':q.contract.type==='linked-ratio'?t('Reduce all three terms','請將三項一同約簡'):q.contract.type==='prime-product'?t('Complete the prime factorisation','完成質因數分解'):q.contract.type==='scientific-notation'?t('Right value; use the requested form','數值正確；請按要求改寫'):q.contract.type==='index-monomial'?t('Equivalent expression; use collected positive indices','算式等價；請合併因式並用正整數指數'):q.contract.type==='linear-inequality'?t('Equivalent values — isolate x','範圍相同，請把 x 獨立放在一邊'):q.contract.type==='quadratic-surd'?t('Equivalent value — simplify the form','數值相等，請化簡形式'):q.contract.type==='number'?t('The calculation has the right value. Work it out and enter a final number or fraction.','此算式的值相符。請完成計算，並輸入最終數值或分數。'):t('Your expression is equivalent, but the question asks for an expanded expression.','你的代數式等價，但題目要求展開形式。'),invalid:t('Use a number, fraction or the supported expression notation.','請使用數、分數或支援的代數式格式。'),unsupported:t('Supported here: numbers, fractions, x, +, −, ×, /, brackets and powers 0–2. Variable denominators are not supported.','目前支援數、分數、x、+、−、×、/、括號及 0–2 次方；不支援含變量的分母。'),empty:t('Add an answer before checking.','請先輸入答案，再檢查。')};
 return `<div class="feedback ${result.status==='correct'?'success':'attention'}" role="status" tabindex="-1"><strong>${words[result.status]||words.invalid}</strong><p>${esc(['linked-ratio','prime-product','mode-list','median-candidates','mean-counterexample','frequency-table','class-plan','ordered-pair','quadratic-surd','linear-inequality','index-monomial','scientific-notation','radix-integer'].includes(q.contract.type)&&result.message?result.message:result.status==='wrong-form'&&Number.isInteger(q.contract.decimalPlaces)?estimationFeedback(q,r.input)?.[lang]:result.status==='incorrect'?(simultaneousFeedback(q,r.input)?.[lang]||identitiesFeedback(q,r.input)?.[lang]||polynomialsFeedback(q,r.input)?.[lang]||probabilityFeedback(q,r.input)?.[lang]||centresFeedback(q,r.input)?.[lang]||mensurationFeedback(q,r.input)?.[lang]||trigonometryFeedback(q,r.input)?.[lang]||frequencyFeedback(q,r.input)?.[lang]||sectionFeedback(q,r.input)?.[lang]||changesFeedback(q,r.input)?.[lang]||expectationFeedback(q,r.input)?.[lang]||formulaeFeedback(q,r.input)?.[lang]||quadFeedback(q,r.input)?.[lang]||similarFeedback(q,r.input)?.[lang]||sectorFeedback(q,r.input)?.[lang]||groupedFeedback(q,r.input)?.[lang]||(['pythagoras','congruent-triangle','solid-figure'].includes(q.diagram?.type)?q.hint[lang]:null)||presentationFeedback(q,r.input)?.[lang]||measurementFeedback(q,r.input)?.[lang]||centralFeedback(q,r.input)?.[lang]||organisationFeedback(q,r.input)?.[lang]||coordinateFeedback(q,r.input)?.[lang]||polygonFeedback(q,r.input)?.[lang]||rationalFeedback(q,r.input)?.[lang]||estimationFeedback(q,r.input)?.[lang]||ratioFeedback(q,r.input)?.[lang]||percentageFeedback(q,r.input)?.[lang]||basicFeedback(q,r.input)?.[lang]||signedFeedback(q,r.input)?.[lang]||explanations.incorrect):(explanations[result.status]||''))}</p></div>`;
}
function scientificFields(raw,help){
 const parts=splitSciDraft(raw),[coeff,exp]=parts||['',''];
 return `<fieldset class="scientific-fields" aria-describedby="input-help"><legend>${t('Your answer','你的答案')}</legend><div class="scientific-pair"><label for="sci-coefficient">${t('Coefficient','系數')}<input class="answer-input" id="sci-coefficient" value="${esc(coeff)}" maxlength="52" inputmode="decimal" autocomplete="off" spellcheck="false"></label><span class="scientific-symbol" aria-hidden="true">× 10^</span><label for="sci-exponent">${t('Exponent of 10','10 的指數')}<input class="answer-input" id="sci-exponent" value="${esc(exp)}" maxlength="6" inputmode="text" autocomplete="off" spellcheck="false"></label></div><p class="muted" id="input-help">${help}</p></fieldset><details ${parts?'':'open'}><summary>${t('Type the whole expression instead','改用單一欄位輸入完整算式')}</summary><label class="answer-label" for="answer-input">${t('Complete expression','完整算式')}</label><input id="answer-input" class="answer-input" name="answer" value="${esc(raw)}" maxlength="160" autocomplete="off" spellcheck="false" aria-describedby="input-help"></details>`;
}
function radixPreview(raw,base){
 const digits=String(raw).trim();
 return (base===2?/^[01]{1,64}$/:base===16?/^[0-9A-Fa-f]{1,64}$/:/^[0-9]{1,64}$/).test(digits)?radixMath(digits+'_'+base,lang):esc(raw);
}
function sessionView(s){
 if(!s)return notFound();if(s.completedAt)return resultView(s);
 const q=s.items[s.index],r=s.responses[s.index],last=checkedAttempt(q,r.attempts.at(-1),lang);
 const result=currentFeedback||last;
 const manual=q.contract.type==='manual',surd=q.contract.type==='quadratic-surd',inequality=q.contract.type==='linear-inequality',indexEntry=q.contract.type==='index-monomial',scientific=q.contract.type==='scientific-notation',sciFields=scientific&&q.contract.form==='scientific';
 const radix=q.contract.type==='radix-integer';
 const pairEntry=q.contract.type==='ordered-pair', plotting=q.id==='RC02'||q.id==='RC09';
 const modeList=q.contract.type==='mode-list';
 const waitList=['median-candidates','mean-counterexample'].includes(q.contract.type);
 const investigation=['inquiry','investigations-grid','fieldwork-grid'].includes(q.diagram?.type);
 const primeProduct=q.contract.type==='prime-product';
 const linkedRatio=q.contract.type==='linked-ratio';
 const help=q.diagram?.type==='circle-sector'&&q.answerUnit?.en.startsWith('π')?t('Enter only the number k. The π and units are supplied.','只輸入數值 k。題目已提供 π 和單位。'):['simultaneous-grid','identities-grid'].includes(q.diagram?.type)&&manual?t('Record your result here and show the steps below for teacher review.','在此寫下結果，並在下方列出步驟，供教師評閱。'):q.diagram?.type==='polynomials-grid'&&manual?t('Enter your polynomial or product. Show the steps below for teacher review.','輸入多項式或因式的積。在下方列出步驟，供教師評閱。'):['PL07','IT05','IT06','IT07'].includes(q.id)?t('Enter the expanded expression using x^2 for x².','輸入展開式，用 x^2 表示 x²。'):q.diagram?.type==='probability-grid'&&q.contract.type==='number'?t('Enter an exact number or fraction. Give the counts in your reason.','輸入準確數值或分數，在理由欄列出數目。'):q.diagram?.type==='frequency-figure'&&manual?t('Work on graph paper. Record points or readings here and explain below.','在方格紙上作圖。在此記錄坐標或讀數，並在下方解釋。'):['centres-figure','mensuration-figure','trigonometry-figure','frequency-figure','section-figure','changes-figure','expectation-figure','formulae-figure','quad-figure','pythagoras'].includes(q.diagram?.type)&&manual?t('Enter your conclusion here and give your reasoning below. Your teacher reviews both parts.','在此填寫結論，並在下方寫出推理過程。兩部分均由教師評閱。'):q.diagram?.type==='congruent-triangle'&&['construction','investigate'].includes(q.model?.kind)?t('Construct on paper with compasses and an unmarked straightedge. Keep your arcs and record where your teacher can find the drawing.','用圓規和無刻度直尺在紙上作圖。保留弧線，並在此記下作圖所在的頁面供教師評閱。'):q.model?.kind==='sketch'&&q.diagram?.type==='solid-figure'?t('Draw on paper. Record which edge or height you marked perpendicular, and keep your sketch for your teacher.','在紙上繪圖，並在此記下你標示了哪一條棱或高垂直於底面。保留圖畫讓教師評閱。'):q.contract.type==='median-candidates'?t('Separate your candidate times with commas. List each candidate once.','用逗號分隔候選時間，每個候選值只填一次。'):
   q.contract.type==='mean-counterexample'?t('Enter one whole-minute wait per pupil, separated by commas. Waiting times may repeat.','每名學生填一個整數輪候時間，用逗號分隔。時間可以重複。'):linkedRatio?t('Enter three positive whole numbers separated by colons, for example 2:3:4.','請用冒號分隔三個正整數，例如 2:3:4。'):primeProduct?t('Use × or * between factors and ^ or raised digits for powers. Enter the product only.','用 × 或 * 分隔因數，以 ^ 或上標數字表示乘方。只須輸入乘積。'):investigation?t('Record your conjecture or conclusion here. In the investigation notes, describe your method, cases, reasoning and any limits. A teacher reviews the whole report.','在此寫下猜想或結論。在下方的研究記錄說明方法、例子、理據及限制，整份報告由教師評閱。'):q.contract.unit==='percent'?t('Enter the percentage as an exact number. The % sign is optional.','請以準確的數值輸入百分數，可加上 % 號。'):modeList?t('List every mode, separated by commas, or select No mode (∅).','列出所有眾數，以逗號分隔，或選「沒有眾數」（∅）。'):pairEntry&&q.id.startsWith('SE')?t('Enter the two values in the requested order, e.g. (2, 3). Show your method below.','依題目次序輸入兩個值，例如 (2, 3)。在下方列出步驟。'):pairEntry?t('Enter the horizontal coordinate first, then the vertical coordinate, for example (−3, 2).','先輸入橫坐標，再輸入縱坐標，例如 (−3, 2)。'):radix?(q.contract.outputBase===16?t('Use 0–9 and A–F. Lowercase letters are accepted. Enter only the digits, without a prefix.','可用 0 至 9 及 A 至 F，大小寫皆可。只輸入數字與字母，不用加前綴。'):q.contract.outputBase===2?t('Use only 0 and 1. Enter the digits, without a base label.','只可用 0 和 1。只輸入數字，不用標示進制。'):t('Enter ordinary whole-number digits, without a base label.','只輸入十進數的數字，不用標示進制。')):sciFields?t('Use a coefficient of at least 1 but less than 10, and an integer exponent (negative, zero or positive). In the single field, use 4.2 × 10^-3 or 4.2*10^-3. E notation is not used.','系數須大於或等於 1 而小於 10，指數須為整數。使用單一欄位時，可輸入 4.2 × 10^-3 或 4.2*10^-3；本課不使用 E 記法。'):scientific?t('Use ordinary decimal digits and a decimal point if needed. Do not round or use a power of 10.','請用普通十進數書寫，需要時加小數點。不要捨入，也不要用 10 的次方。'):indexEntry?t('Use a and b, ^ for integer indices, and brackets for a compound denominator. Give each variable once, using positive indices. For example, b^2/(2*a^3).','使用 a、b 及 ^ 表示整數指數；分母含多個因式時加上括號。合併同一變量，只用正整數指數，例如 b^2/(2*a^3)。'):inequality?t('Enter all real x as an inequality, for example x >= -3/2 or -3/2 <= x. Isolate x and use an exact number or fraction. Draw on paper and keep the sketch separately.','請輸入所有符合條件的實數 x，例如 x >= -3/2 或 -3/2 <= x。把 x 獨立放在一邊，使用準確數值或分數；繪圖請在紙上另行保存。'):(q.id==='RI09'||(manual&&q.id.startsWith('PG')))?t('Draw on paper and keep the drawing separately. Enter a short summary here and the construction steps/justification below. The whole activity requires manual review.','請在紙上繪圖並另行保存；在此填寫摘要，在下方記錄構作步驟及論證。整項活動均須人手評閱。'):surd?t('Use sqrt(2), 2*sqrt(3), sqrt(3)/2 or sqrt(2)+sqrt(3). Give a simplest exact answer; no variables or binomial denominators.','可輸入 sqrt(2)、2*sqrt(3)、sqrt(3)/2 或 sqrt(2)+sqrt(3)。須給出最簡的準確答案；不支援變量或二項式分母。'):manual&&q.id==='GE06'?t('Record a short proof outline here and explain each step below. The whole proof requires manual review.','先記錄簡短證明提綱，再在下方逐步解釋；全題均需人工評閱。'):q.id==='EQ08'?t('Enter your equation here. Explain the two book counts below. Your teacher reviews your model.','在這裏輸入方程，並在下方解釋兩個書本數量。方程由教師評閱。'):manual?t('Record your formula or proposed term here, then explain below. It is not automatically marked correct or incorrect.','先記錄公式或所提下一項，再在下方解釋；此題不會自動判定正確或錯誤。'):q.contract.type==='expression'?t('Use x, brackets and ordinary notation such as 3(x+2). Equivalent forms are accepted; expansion is not required unless stated.','可用 x、括號及一般格式，如 3(x+2)。接受等價式；除非題目要求，否則不必展開。'):q.diagram?.type==='frequency-figure'&&[13,14,15].includes(q.model.kind)?t('Interpolate and round to one decimal place.','使用內插法，取至小數點後一位。'):q.diagram?.type==='trigonometry-figure'&&q.model.kind>=13?t('Use degree mode. Round only the final answer to one decimal place.','使用度數模式。只把最後答案取至小數點後一位。'):t('Exact fractions such as 3/2 and exact decimals are accepted.','支援準確分數（如 3/2）及準確小數。');
 const tableEntry=q.contract.type==='frequency-table'||q.contract.type==='class-plan';
 const placement=q.diagram?.type==='signed-placement';
 const input=placement?signedPlacementControl(q,r.input,lang):tableEntry?frequencyEntry(q,r.input,lang):plotting?coordinatePlotControl(q,r.input,lang):sciFields?scientificFields(r.input,help):q.options?`<fieldset class="answer-options"><legend>${t('Your answer','你的答案')}</legend>${q.options.map(o=>`<label><input type="radio" name="answer" value="${o.id}" ${r.input===o.id?'checked':''}><span>${optionContent(o,lang)}</span></label>`).join('')}</fieldset>`:`<label class="answer-label" for="answer-input">${inequality?t('All real x satisfying your answer','你的答案：所有符合下列條件的實數 x'):investigation?t('My conjecture or conclusion','我的猜想或結論'):manual?t('Your response (manual review)','你的作答（人工評閱）'):waitList?t('Waiting times (minutes)','輪候時間（分鐘）'):t('Your answer','你的答案')}${q.answerUnit?' ('+esc(q.answerUnit[lang])+')':q.contract.unit==='degree'?t(' (degrees)','（度）'):''}</label><input id="answer-input" name="answer" class="answer-input" value="${esc(r.input)}" autocomplete="off" spellcheck="false" maxlength="${radix?64:manual?200:160}" inputmode="${radix&&q.contract.outputBase!==16?'numeric':'text'}" aria-describedby="input-help"><p id="input-help" class="muted">${help}</p>${modeList?button(t('No mode (∅)','沒有眾數（∅）'),'no-mode','',true):manual||radix||waitList?'':`<details class="math-pad"><summary>${t('Maths pad','數學鍵盤')}</summary><div>${(linkedRatio?[':']:primeProduct?['×','^']:pairEntry?['−','(', ',',')']:indexEntry?['a','b','^','-','/','*','(',')']:inequality?['x','<','<=','>','>=','-','/','(',')']:surd?['-','+','*','/','(',')','sqrt(']:['−','+','×','/','(',')','x','^2']).map(v=>`<button type="button" class="key" data-action="key" data-key="${v}">${v}</button>`).join('')}</div></details>`}`;

 return `${r.priorExposure?`<div class="notice">${t('You have seen this example before. It counts as practice, not a fresh independent answer.','你曾看過這個例子；此題會記錄為練習，不作新題的獨立作答證據。')}</div>`:''}<div class="session-top"><a class="back-link" href="#setup/${s.mode}">${t('Session choices','練習設定')}</a><span>${t('Question','第')} ${s.index+1} ${t('of','/')} ${s.items.length}</span></div><div class="session-track" aria-label="${t('Session progress','練習進度')}"><span style="width:${(s.index+1)/s.items.length*100}%"></span></div><div class="session-layout"><section class="question-card"><div class="question-meta"><span class="pill">${s.mode==='check'?t('Independent check','獨立檢視'):s.mode==='learn'?t('Guided practice','引導練習'):t('Practice','練習')}</span><span>${esc(families.find(f=>f.id===q.id).title[lang])}</span></div><h1>${esc(q.prompt[lang])}</h1><div class="math-display">${math(q.math,q.id,lang)}</div><div class="question-diagram">${plotting||tableEntry||placement?'':diagram(q,lang)}</div><form id="answer-form">${input}${radix?'<div id="radix-preview" class="surd-preview" aria-label="'+t('Answer notation preview','答案記法預覽')+'">'+radixPreview(r.input,q.contract.outputBase)+'</div>':''}${indexEntry||scientific?'<div id="index-preview" class="surd-preview" aria-label="'+t('Your entered index expression','輸入的指數算式')+'">'+indexMath(r.input)+'</div>':''}${inequality?`<div id="inequality-preview" class="surd-preview" aria-label="${t('Your entered inequality','輸入的不等式')}">${inequalityPreview(r.input,lang)}</div>`:''}${surd?`<div id="surd-preview" class="surd-preview" aria-label="${t('Interpreted answer','輸入算式預覽')}">${surdPreview(r.input,lang)}</div>`:''}${q.manualReason?`<label class="answer-label" for="reason-input">${investigation?t('Investigation notes','研究記錄'):t('Explain your reason','解釋理由')}</label><textarea id="reason-input" name="reason" maxlength="2000" rows="${investigation?6:3}">${esc(r.reason)}</textarea><p class="muted">${esc(reasonGuidance(q,lang)||t('This written explanation uses manual review.','書面解釋需要人工評閱。'))}</p><p id="reason-review-status" class="muted" role="status">${r.attempts.length?esc(reasonReviewText(r)):''}</p>`:''}${feedbackHTML(result,q,r)}<div class="question-actions">${button(manual?t('Record for review','記錄待評閱'):t('Check answer','檢查答案'),'check','type="submit"')}${last?button(s.index===s.items.length-1?t('Finish & review','完成並檢視'):t('Next question','下一題'),'next','type="button"',true):''}</div></form></section><aside class="session-support"><section class="panel"><h2>${t('Need a little help?','需要一些提示？')}</h2><p>${t('Use a hint when it helps you move forward. Assisted work is recorded separately.','需要時可使用提示；系統會分開記錄使用提示後的作答。')}</p>${button(t('Show a hint','查看提示'),'hint','',true)}${r.hint?`<div class="hint-content">${esc(q.hint[lang])}</div>`:''}<details class="solution-disclosure" ${r.solution?'open':''}><summary data-action="solution">${t('View solution','查看答案')}</summary>${r.solution?`<p>${esc(q.solution[lang])}</p>${q.id==='RI09'?constructionDiagram({phase:'worked'},lang):''}${(q.diagram?.type==='polygon-model'&&q.diagram.kind!=='properties')||(['investigations-grid','fieldwork-grid','simultaneous-grid','identities-grid','polynomials-grid','probability-grid','centres-figure','mensuration-figure','trigonometry-figure','frequency-figure','section-figure','changes-figure','expectation-figure','formulae-figure','quad-figure','similar-figure','circle-sector','grouped-means','pythagoras','congruent-triangle','solid-figure','coordinate-grid','short-division','signed-placement','estimation-receipt','percentage-offers','percentage-periods','ratio-link','ratio-plan-key'].includes(q.diagram?.type)||['SN03','GE08','GE09'].includes(q.id))?diagram(q,lang,true):q.diagram?.type==='inquiry'?inquiryWorked(q,lang):q.id.startsWith('PD')?presentationWorked(q,lang):q.id.startsWith('ME')?measurementWorked(q,lang):q.id.startsWith('CT')?centralWorked(q,lang):organisationSolution(q,lang)}${inequalitySolutionDiagram(q,lang)}`:''}</details>${q.manualReason&&r.solution&&r.attempts.length?button(manual?t('Mark response as self-reviewed','標示作答已自行評閱'):t('Mark reason as self-reviewed','標示理由已自行評閱'),'self-review',r.reason.trim()?'':'disabled',true):''}</section><section class="panel quiet-panel"><h3>${t('Saved as you work','隨時儲存進度')}</h3><p>${t('You can leave and resume this exact question. Switching language keeps your answer.','可離開後繼續同一道題目；切換語言亦會保留答案。')}</p><a href="#progress">${t('View session records','查看練習紀錄')}</a></section></aside></div>`;
}
function resultView(s){
 const summary=evidenceSummary(s);
 const inquiryReturn=s.items.every(q=>q.diagram?.type==='inquiry')?`<a class="back-link" href="#inquiry">${t('Return to Inquiry and investigation','返回探索與研究課題')}</a>`:'';
 const presentationReturn=s.items.every(q=>q.id.startsWith('PD'))?`<a class="back-link" href="#presentation">${t('Return to Presentation of data','返回數據的表達課題')}</a>`:'';
 const investigationsReturn=s.items.every(q=>q.diagram?.type==='investigations-grid')?`<a class="back-link" href="#investigations">${t('Return to investigations','返回探索與研究')}</a>`:'';
 const fieldworkReturn=s.items.every(q=>q.diagram?.type==='fieldwork-grid')?`<a class="back-link" href="#fieldwork">${t('Return to S3 investigations','返回探索與研究')}</a>`:'';
 const simultaneousReturn=s.items.every(q=>q.diagram?.type==='simultaneous-grid')?`<a class="back-link" href="#simultaneous">${t('Return to linear equations in two unknowns','返回二元一次方程')}</a>`:'';
 const identitiesReturn=s.items.every(q=>q.diagram?.type==='identities-grid')?`<a class="back-link" href="#identities">${t('Return to identities','返回恆等式')}</a>`:'';
 const polynomialsReturn=s.items.every(q=>q.diagram?.type==='polynomials-grid')?`<a class="back-link" href="#polynomials">${t('Return to polynomials','返回多項式')}</a>`:'';
 const probabilityReturn=s.items.every(q=>q.diagram?.type==='probability-grid')?`<a class="back-link" href="#probability">${t('Return to probability','返回概率')}</a>`:'';
 const centresReturn=s.items.every(q=>q.diagram?.type==='centres-figure')?`<a class="back-link" href="#centres">${t('Return to triangle centres','返回三角形的心')}</a>`:'';
 const mensurationReturn=s.items.every(q=>q.diagram?.type==='mensuration-figure')?`<a class="back-link" href="#mensuration">${t('Return to mensuration','返回求積法')}</a>`:'';
 const trigonometryReturn=s.items.every(q=>q.diagram?.type==='trigonometry-figure')?`<a class="back-link" href="#trigonometry">${t('Return to trigonometry','返回三角學')}</a>`:'';
 const frequencyReturn=s.items.every(q=>q.diagram?.type==='frequency-figure')?`<a class="back-link" href="#frequency">${t('Return to frequency charts','返回頻數圖')}</a>`:'';
 const sectionReturn=s.items.every(q=>q.diagram?.type==='section-figure')?`<a class="back-link" href="#section">${t('Return to coordinate formulas','返回坐標公式')}</a>`:'';
 const changesReturn=s.items.every(q=>q.diagram?.type==='changes-figure')?`<a class="back-link" href="#changes">${t('Return to changes in averages','返回數據變換')}</a>`:'';
 const expectationReturn=s.items.every(q=>q.diagram?.type==='expectation-figure')?`<a class="back-link" href="#expectation">${t('Return to expected value','返回期望值')}</a>`:'';
 const formulaeReturn=s.items.every(q=>q.diagram?.type==='formulae-figure')?`<a class="back-link" href="#formulae">${t('Return to formulae','返回公式')}</a>`:'';
 const quadReturn=s.items.every(q=>q.diagram?.type==='quad-figure')?`<a class="back-link" href="#quad">${t('Return to quadrilaterals','返回四邊形')}</a>`:'';
 const similarReturn=s.items.every(q=>q.diagram?.type==='similar-figure')?`<a class="back-link" href="#similar">${t('Return to similar triangles','返回相似三角形')}</a>`:'';
 const sectorReturn=s.items.every(q=>q.diagram?.type==='circle-sector')?`<a class="back-link" href="#sectors">${t('Return to arcs and sectors','返回弧長和扇形面積')}</a>`:'';
 const groupedReturn=s.items.every(q=>q.diagram?.type==='grouped-means')?`<a class="back-link" href="#grouped">${t('Return to grouped data and weighted means','返回分組數據與加權平均數')}</a>`:'';
 const pythagorasReturn=s.items.every(q=>q.diagram?.type==='pythagoras')?`<a class="back-link" href="#pythagoras">${t('Return to Pythagoras’ theorem','返回畢氏定理課題')}</a>`:'';
 const congruentReturn=s.items.every(q=>q.diagram?.type==='congruent-triangle')?`<a class="back-link" href="#congruent">${t('Return to Congruent triangles','返回全等三角形課題')}</a>`:'';
 const solidReturn=s.items.every(q=>q.diagram?.type==='solid-figure')?`<a class="back-link" href="#solids">${t('Return to 3-D figures','返回立體圖形課題')}</a>`:'';
 const measurementReturn=s.items.every(q=>q.id.startsWith('ME'))?`<a class="back-link" href="#measurement">${t('Return to Errors in measurement','返回量度的誤差課題')}</a>`:'';
 const centralReturn=s.items.every(q=>q.id.startsWith('CT'))?`<a class="back-link" href="#central-tendency">${t('Return to Measures of central tendency','返回集中趨勢的度量課題')}</a>`:'';
 const organisationReturn = s.items.every(q => q.id.startsWith('OD')) ? `<a class="back-link" href="#organisation">${t('Return to Organisation of data','返回數據的組織課題')}</a>` : '';
 const coordinateReturn = s.items.every(q => q.id.startsWith('RC')) ? `<a class="back-link" href="#coordinates">${t('Return to Rectangular coordinates','返回直角坐標課題')}</a>` : '';
 const polygonReturn = s.items.every(q => q.id.startsWith('PG')) ? `<a class="back-link" href="#polygons">${t('Return to Polygons', '返回多邊形課題')}</a>` : '';
 return investigationsReturn+fieldworkReturn+simultaneousReturn+identitiesReturn+polynomialsReturn+probabilityReturn+centresReturn+mensurationReturn+trigonometryReturn+frequencyReturn+sectionReturn+changesReturn+expectationReturn+formulaeReturn+quadReturn+similarReturn+sectorReturn+groupedReturn+pythagorasReturn+congruentReturn+solidReturn+inquiryReturn+presentationReturn+measurementReturn+centralReturn+organisationReturn+coordinateReturn+polygonReturn+(s.items.every(q=>q.id.startsWith('AP'))?`<section class="panel"><h2>${t('Match the precision to the purpose','準確程度配合用途')}</h2><p>${t('State the rounding rule and keep meaningful zeros. Open estimation strategies remain wholly manual; a correct value does not verify a written argument.','說清捨入規則並保留有意義的零。開放估算策略全題人工評閱；數值正確並不核實書面論證。')}</p><a href="#estimation">${t('Return to approximation and estimation','返回近似值與估算')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('RP'))?`<section class="panel"><h2>${t('Keep the units and the fixed condition','保留單位及固定條件')}</h2><p>${t('Compare in common units; use the same ratio for direct proportion and its reciprocal for inverse proportion. Correct values do not verify written explanations.','統一單位再比較；正比例用相同比，反比例用倒數比。數值正確不代表理由已獲核實。')}</p><a href="#ratios">${t('Return to rates and ratios','返回率與比例')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('PC'))?`<section class="panel"><h2>${t('Name the base and track the changes','說清基準，追蹤變化')}</h2><p>${t('Multiply forwards, divide to recover, and keep each reference quantity explicit. Correct final values do not verify written explanations.','求新值用乘法，還原用除法，並清楚標明每個基準量。最終值正確不代表理由已獲核實。')}</p><a href="#percentages">${t('Return to percentages','返回百分法')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('GE'))?`<section class="panel"><h2>${t('A conclusion needs its givens and reasons','結論需要已知條件和理由')}</h2><p>${t('Name the pair, separate a premise from a conclusion and justify each step. A recorded proof remains manually reviewed, never automatically verified.','辨認角對、分清前提與結論，並逐步給理由。已記錄的證明仍須人工評閱，不會自動獲核實。')}</p><a href="#angles">${t('Return to the angles path','返回角的學習路線')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('EQ'))?`<section class="panel"><h2>${t('Preserve equality and interpret the result','保持等式成立並解釋結果')}</h2><p>${t('Test in the original equation, keep each operation equal on both sides, and check the situation’s units. Correct final answers do not verify written reasoning.','代入原方程、兩邊同作運算，並檢查情境單位。最終答案正確不代表書面推理已獲核實。')}</p><a href="#equations">${t('Return to the equations path','返回方程路線')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('EX'))?`<section class="panel"><h2>${t('Keep the meaning, not just the symbols','保留意思，不只記住符號')}</h2><p>${t('Read both ways, preserve grouping, and distinguish a proposed pattern from a supplied rule. Formula and pattern explanations remain manual evidence.','要能雙向理解、保留分組，並分清提出的規律與已知規則。公式和數列解釋仍屬人工評閱證據。')}</p><a href="#expressions">${t('Return to the expressions path','返回代數式路線')}</a></section>`:'')+(s.items.every(q=>q.id.startsWith('SN'))?`<section class="panel"><h2>${t('Carry the idea forward','把概念帶到下一步')}</h2><p>${t('Use a reference, read the operation, and distinguish a change from a final value. Correct numbers do not verify written explanations.','先定基準、讀清運算，並分清變化與最後數值。數值正確不代表書面解釋已獲核實。')}</p><a href="#signed">${t('Return to the three-session path','返回三節課路線')}</a></section>`:'')+title('Look at what you learned','看看這次的收穫',t('Review the answers, then choose one useful next step.','檢視答案，再選擇一個有幫助的下一步。'))+`<div class="result-grid"><div class="metric"><strong>${summary.automaticTotal?summary.correct+' / '+summary.automaticTotal:'—'}</strong><span>${t('Automatically checked answers correct','自動核對的答案正確')}</span></div><div class="metric"><strong>${s.mode==='check'&&summary.automaticTotal?summary.independentCorrect:'—'}</strong><span>${t('First independent answers correct','首次獨立作答正確')}</span></div><div class="metric"><strong>${summary.assisted}</strong><span>${t('Questions with help viewed','曾查看提示或答案')}</span></div><div class="metric"><strong>${summary.manualPending}</strong><span>${t('Manual responses/reasons awaiting review','待評閱的作答／理由')}</span></div></div>${summary.manualSubmitted?`<p class="notice">${t('Manual responses are excluded from the automatic-score denominator. A self-review is not an independent correctness judgement.','人工題目不計入自動分數的分母；自行評閱不代表已獲獨立核實。')}</p>`:''}<section class="panel"><h2>${t('Your question review','題目檢視')}</h2>${s.items.map((q,i)=>{const r=s.responses[i],last=checkedAttempt(q,r.attempts.at(-1),lang);return `<details class="review-row"><summary><span>${i+1}. ${esc(q.prompt[lang])}</span><span class="pill ${last?.status==='correct'?'success-pill':''}">${last?.status==='correct'?t('Correct','正確'):t('Review','待重溫')}</span></summary><div class="math-display">${math(q.math,q.id,lang)}</div><p>${t('Your answer','你的答案')}: ${esc((q.id.startsWith('BC')||q.id.startsWith('SN'))&&q.options?(optionLabel(q.options.find(o=>o.id===(last?.input??r.input))??{label:'—'},lang)):(q.id.startsWith('PD')||q.id.startsWith('ME')||q.diagram?.type==='investigations-grid'||q.diagram?.type==='fieldwork-grid'||q.diagram?.type==='simultaneous-grid'||q.diagram?.type==='identities-grid'||q.diagram?.type==='polynomials-grid'||q.diagram?.type==='probability-grid'||q.diagram?.type==='grouped-means'||q.diagram?.type==='solid-figure')&&q.options?(q.options.find(o=>o.id===(last?.input ?? r.input))?.label[lang]||'—'):q.id.startsWith('CT')?centralAnswerText(q,last?.input ?? r.input,lang):q.id.startsWith('OD')?organisationAnswerText(q,last?.input ?? r.input,lang):(last?.input ?? r.input))}</p><p>${esc(q.solution[lang])}</p>${(q.diagram?.type==='polygon-model'&&q.diagram.kind!=='properties')||(['investigations-grid','fieldwork-grid','simultaneous-grid','identities-grid','polynomials-grid','probability-grid','centres-figure','mensuration-figure','trigonometry-figure','frequency-figure','section-figure','changes-figure','expectation-figure','formulae-figure','quad-figure','similar-figure','circle-sector','grouped-means','pythagoras','congruent-triangle','solid-figure','coordinate-grid','short-division','signed-placement','estimation-receipt','percentage-offers','percentage-periods','ratio-link','ratio-plan-key'].includes(q.diagram?.type)||['SN03','GE08','GE09'].includes(q.id))?diagram(q,lang,true):q.diagram?.type==='inquiry'?inquiryWorked(q,lang):q.id.startsWith('PD')?presentationWorked(q,lang):q.id.startsWith('ME')?measurementWorked(q,lang):q.id.startsWith('CT')?centralWorked(q,lang):organisationSolution(q,lang)}${inequalitySolutionDiagram(q,lang)}${q.manualReason?`<p>${t('Your reason','你的理由')}: ${esc(r.reason)||t('No reason entered.','未填寫理由。')}</p><p>${r.manualReview==='self'&&r.reason.trim()?t('Self-reviewed; not independently verified.','已自行評閱，未經獨立核實。'):t('Manual review pending.','待人工評閱。')}</p>`:''}<p class="muted">${r.hint||r.solution?t('Help was viewed.','曾查看提示或答案。'):t('No help was viewed before submission.','作答前未查看提示或答案。')}</p></details>`;}).join('')}</section><div class="next-step panel"><div><h2>${t('Make the next step count','選擇下一步')}</h2><p>${t('Try fresh questions on the topics you want to strengthen.','以新題目鞏固想重溫的課題。')}</p></div>${button(t('New questions on these topics','同課題的新題目'),'retry-session',`data-session="${s.id}"`)}<a class="secondary" href="#progress">${t('View progress','查看紀錄')}</a></div>`;
}
function progressView(){
 const done=profile.sessions.filter(s=>s.completedAt),ind=done.filter(s=>s.mode==='check').reduce((n,s)=>n+evidenceSummary(s).independentCorrect,0);
 return title('Your progress, with context','有脈絡的學習紀錄',t('Study, assisted practice and independent answers tell you different things.','研習、使用提示的練習與獨立作答，各自提供不同的資訊。'))+`<p><a href="#skill-map">${t('See my activity on the skill map','在技能地圖查看我的紀錄')} →</a></p><div class="result-grid"><div class="metric"><strong>${profile.studied.length}</strong><span>${t('Guided examples studied','已研習引導例子')}</span></div><div class="metric"><strong>${done.filter(s=>s.mode!=='check').length}</strong><span>${t('Practice sessions completed','已完成練習')}</span></div><div class="metric"><strong>${done.filter(s=>s.mode==='check').length}</strong><span>${t('Independent checks completed','已完成獨立檢視')}</span></div><div class="metric"><strong>${ind}</strong><span>${t('Fresh first answers correct','新題首次作答正確')}</span></div></div><section class="panel"><h2>${t('Sessions','練習紀錄')}</h2>${profile.sessions.length?profile.sessions.slice().reverse().map(s=>`<a class="session-record" href="#session/${s.id}"><div><strong>${s.mode==='check'?t('Independent check','獨立檢視'):s.mode==='learn'?t('Guided practice','引導練習'):t('Practice','練習')}</strong><span>${new Date(s.createdAt).toLocaleDateString(lang==='zh'?'zh-HK':'en-GB')} · ${s.items.length} ${t('questions','題')}</span></div><span class="pill">${s.completedAt?t('Review','檢視'):t(`Resume ${s.index+1}/${s.items.length}`,`繼續 ${s.index+1}/${s.items.length}`)}</span></a>`).join(''):`<div class="empty-state"><h3>${t('A fresh start','由這裏開始')}</h3><p>${t('Your sessions will appear here when you begin.','開始練習後，紀錄便會顯示於此。')}</p><a class="primary" href="#setup/practice">${t('Start sample practice','開始示例練習')}</a></div>`}</section><div class="two-columns"><section class="panel"><h2>${t('Learners on this device','此裝置的學習者')}</h2><p>${t('Profiles separate local work; they are not password-protected accounts.','個人檔案可分開儲存本機紀錄，並非設有密碼的帳戶。')}</p><form id="profile-form"><label>${t('New learner name','新學習者名稱')}<input name="name" maxlength="40" required placeholder="${t('e.g. Learner 2','例如：學習者 2')}"></label>${button(t('Add learner','新增學習者'),'add-profile','type="submit"','true')}</form></section><section class="panel"><h2>${t('Keep a backup','保留備份')}</h2><p>${t('Export only this learner’s work. Import replaces this learner’s local work after a review step.','只匯出目前學習者的資料。匯入前可先檢視，確認後會取代目前學習者的本機紀錄。')}</p>${button(t('Export progress','匯出進度'),'export-progress','',true)}<details class="import-panel"><summary>${t('Import a backup','匯入備份')}</summary><label>${t('Choose a progress backup file','選擇學習進度備份檔')}<input id="progress-import-file" type="file" accept=".json,application/json"></label><label>${t('Or paste the backup file contents','或貼上備份檔內容')}<textarea id="progress-import" rows="5"></textarea></label>${button(t('Review import','檢視匯入資料'),'review-progress','',true)}<div id="import-review"></div></details><details><summary>${t('Reset this learner','重設目前學習者')}</summary><p>${t('Other learners and other websites are unaffected. Export a backup first if needed.','不會影響其他學習者或網站；如有需要，請先匯出備份。')}</p>${button(t('Clear this learner’s work','清除此學習者紀錄'),'reset-profile','',true)}</details></section></div>`;
}
function paperView(){
 const spec=profile.paper;
 return title('Worksheets','練習紙',t('Choose the questions and print a pupil worksheet with its answer key.','選好題目後，可列印學生練習紙及配對答案。'))+`<div class="paper-builder"><section class="panel"><form id="paper-setup" class="picker-panel">${questionPicker('paper')}</form><details class="import-panel"><summary>${t('Reopen a saved paper','重新開啟已儲存的練習紙')}</summary><label>${t('Paste the saved specification','貼上已儲存的練習紙規格')}<textarea id="paper-import" rows="4" maxlength="1000000"></textarea></label>${button(t('Reopen paper','重新開啟練習紙'),'import-paper','',true)}<p class="muted">${t('A paper specification contains questions and layout, not learner answers.','練習紙規格包含題目及版面，不包含學習者答案。')}</p></details></section>${spec?`<section class="panel"><h2 id="worksheet-ready" tabindex="-1">${t('Your worksheet','你的練習紙')}</h2><div class="form-row"><label class="grow">${t('Paper title','練習紙標題')}<input id="paper-title" value="${esc(spec.title)}" maxlength="100"></label><label>${t('Paper language','練習紙語言')}<select id="paper-lang"><option value="en" ${spec.lang==='en'?'selected':''}>English</option><option value="zh" ${spec.lang==='zh'?'selected':''}>繁體中文</option></select></label></div><details class="paper-adjustments"><summary>${t('Adjust question order, marks and writing space','調整題目次序、分數及書寫空間')}</summary><div class="paper-edit-list">${spec.items.map((item,i)=>`<div class="paper-edit-row"><div><strong>${i+1}. ${esc(families.find(f=>f.id===item.question.id).title[lang])}</strong><small>${esc(item.question.math)}</small></div><label>${t('Marks','分數')}<input type="number" min="1" max="20" value="${item.marks}" data-paper-index="${i}" data-field="marks"></label><label>${t('Lines','行數')}<input type="number" min="1" max="6" value="${item.lines}" data-paper-index="${i}" data-field="lines"></label><button class="icon-button" data-action="paper-up" data-index="${i}" aria-label="${t(`Move question ${i+1} up`,`把第 ${i+1} 題上移`)}" ${i===0?'disabled':''}>↑</button><button class="icon-button" data-action="paper-down" data-index="${i}" aria-label="${t(`Move question ${i+1} down`,`把第 ${i+1} 題下移`)}" ${i===spec.items.length-1?'disabled':''}>↓</button></div>`).join('')}</div></details><div class="paper-actions">${button(t('Print / save PDF','列印／儲存 PDF'),'print-paper')}${button(t('Download student sheet','下載學生練習紙'),'download-paper','',true)}${button(t('Download solutions','下載答案'),'download-key','',true)}${button(t('Save paper specification','儲存練習紙規格'),'export-paper','',true)}</div><p class="muted">${t('Use the browser’s Save as PDF destination. Downloads are self-contained printable HTML.','可於瀏覽器列印選擇「儲存為 PDF」。下載檔為可獨立開啟及列印的 HTML。')}</p></section><section class="paper-preview"><div class="section-heading"><h2>${t('Print preview','列印預覽')}</h2><button class="secondary" data-action="toggle-key">${paperKey?t('Student sheet','學生練習紙'):t('Show solutions','顯示答案')}</button></div><p class="muted">${t('Paper ID','練習紙編號')}: <span id="paper-id">…</span> · A4</p><div class="paper-preview-scroll"><div id="paper-pages"></div></div></section>`:`<section class="empty-state paper-empty"><span class="activity-icon">${icon('paper')}</span><h2>${t('Start with a few good questions','由幾道好題目開始')}</h2><p>${t('Your paper and matching solutions will appear here.','練習紙及配對答案會顯示於此。')}</p></section>`}</div>`;
}
function aboutView(){return title('A bounded teaching pilot','逐步建立的教學試點',t(`${lessonTopics.length} topic paths are available as author drafts. The broader course remains planned.`,`現有 ${lessonTopics.length} 個主題路徑，均為作者草稿。其餘課程仍在規劃中。`))+`<div class="two-columns"><section class="panel"><h2>${t('Available in this draft','目前初稿內容')}</h2><ul><li>${t(`${authoredLessons.length} bilingual lessons and ${authoredFamilies.length} curriculum question families.`,`現有 ${authoredLessons.length} 課雙語教材及 ${authoredFamilies.length} 類課程題型。`)}</li><li>${t('Six retained development examples, labelled separately.','另外保留六種開發示例，並另作標示。')}</li><li>${t('237 mapped objectives across 52 topics; completed curriculum coverage is not claimed.','52 個課題、237 項學習重點記錄；尚未宣稱完成課程覆蓋。')}</li><li>${t('Local profiles, exact checking within declared contracts, and matching A4 student/key exports.','本機學習者記錄、有限格式內的準確核對，以及配對的 A4 學生紙和解答。')}</li></ul><a href="#signed">${t('Open the signed-number path','開啟有向數路線')}</a><h3>${t('Next','下一步')}</h3><p>${t('The topic drafts await independent review of the mathematics, language and classroom use. No score predicts a school or DSE grade.','各主題草稿尚待獨立評審其數學內容、語文及課堂應用。分數不能預測校內或文憑試成績。')}</p></section><section class="panel"><h2>${t('Sources and boundaries','資料來源與範圍')}</h2><p>${t('The map follows EDB 2017 learning content, junior 2020 notes and compulsory notes updated December 2021. All practice tasks are original project-authored work. M1/M2 and examination profiles are not included in this pilot.','課程地圖依據教育局 2017 年學習內容、2020 年初中補充說明，以及 2021 年 12 月更新的必修部分說明。有向數題目由本項目原創；本試點不包括 M1/M2 或考試藍圖。')}</p><a href="planning/source-register.md" target="_blank" rel="noopener">${t('Source register','資料來源記錄')}</a><h3>${t('Your data','你的資料')}</h3><p>${t('Work stays in this browser, without sign-in or external progress storage. Export backups before moving devices. P2 uses a separate local namespace; a P1 backup can be reviewed and imported. Profiles are not password-protected accounts.','資料保留在此瀏覽器，不設登入或外部進度儲存。轉用裝置前請匯出備份。P2 使用獨立的本機儲存範圍，可評閱後匯入 P1 備份；學習者記錄並非受密碼保護的帳戶。')}</p></section></div>`;}
function notFound(){return title('Let’s find your place','找回你的學習位置')+`<div class="empty-state"><p>${t('This page or session is not available in the current profile.','目前的學習者檔案沒有此頁面或練習紀錄。')}</p><a class="primary" href="#home">${t('Back to overview','返回總覽')}</a></div>`;}
async function refreshPaper(){if(!profile.paper)return;const current=profile.paper,pages=document.querySelector('#paper-pages'),id=document.querySelector('#paper-id');if(pages)pages.innerHTML='';if(id)id.textContent='…';const result=await preparePreview(current);if(!result||profile.paper!==current)return;const target=document.querySelector('#paper-pages'),label=document.querySelector('#paper-id');if(target)target.innerHTML=renderPaper(result.spec,result.fingerprint,paperKey);if(label)label.textContent=result.fingerprint.slice(0,12);}
function render(){
 backupReview.cancel();
 const parts=(location.hash.slice(1)||'home').split('/'),page=parts[0];menuOpen=false;
 let content;
 if(page==='skill-map')content=mapPage(parts[1]);else if(page==='investigations')content=investigationsHub(lang,profile.studied);else if(page==='fieldwork')content=fieldworkHub(lang,profile.studied);else if(page==='simultaneous')content=simultaneousHub(lang,profile.studied);else if(page==='identities')content=identitiesHub(lang,profile.studied);else if(page==='polynomials')content=polynomialsHub(lang,profile.studied);else if(page==='probability')content=probabilityHub(lang,profile.studied);else if(page==='centres')content=centresHub(lang,profile.studied);else if(page==='mensuration')content=mensurationHub(lang,profile.studied);else if(page==='trigonometry')content=trigonometryHub(lang,profile.studied);else if(page==='frequency')content=frequencyHub(lang,profile.studied);else if(page==='section')content=sectionHub(lang,profile.studied);else if(page==='changes')content=changesHub(lang,profile.studied);else if(page==='expectation')content=expectationHub(lang,profile.studied);else if(page==='formulae')content=formulaeHub(lang,profile.studied);else if(page==='quad')content=quadHub(lang,profile.studied);else if(page==='similar')content=similarHub(lang,profile.studied);else if(page==='sectors')content=sectorHub(lang,profile.studied);else if(page==='grouped')content=groupedHub(lang,profile.studied);else if(page==='pythagoras')content=pythagorasHub(lang,profile.studied);else if(page==='congruent')content=congruentHub(lang,profile.studied);else if(page==='solids')content=solidHub(lang,profile.studied);else if(page==='inquiry')content=inquiryHub(lang,profile.studied);else if(page==='presentation')content=presentationHub(lang,profile.studied);else if(page==='measurement')content=measurementHub(lang,profile.studied);else if(page==='central-tendency')content=centralHub(lang,profile.studied);else if(page==='organisation')content=organisationHub(lang,profile.studied);else if(page==='coordinates')content=coordinateHub(lang,profile.studied);else if(page==='polygons')content=polygonHub(lang,profile.studied);else if(page==='indices')content=indexHub(lang,profile.studied);else if(page==='inequalities')content=inequalityHub(lang,profile.studied);else if(page==='rational')content=rationalHub(lang,profile.studied);else if(page==='estimation')content=estimationHub(lang,profile.studied);else if(page==='ratios')content=ratioHub(lang,profile.studied);else if(page==='percentages')content=percentageHub(lang,profile.studied);else if(page==='basic')content=basicHub(lang,profile.studied);else if(page==='angles')content=angleHub(lang,profile.studied);else if(page==='equations')content=equationHub(lang,profile.studied);else if(page==='expressions')content=expressionHub(lang,profile.studied);else if(page==='signed')content=signedHub(lang,profile.studied);else if(page==='lesson'){const lesson=authoredLessons.find(l=>l.id===parts[1]);if(lesson){const key='lesson:'+lesson.id+':v'+(lesson.studyVersion||1);if(!profile.studied.includes(key)){profile.studied.push(key);profile.studied=profile.studied.slice(-100);save();}content=lesson.id.startsWith('IV')?investigationsLessonView(lesson,lang,ivSettings):lesson.id.startsWith('FW')?fieldworkLessonView(lesson,lang,fwSettings):lesson.id.startsWith('SE')?simultaneousLessonView(lesson,lang,seSettings):lesson.id.startsWith('IT')?identitiesLessonView(lesson,lang,itSettings):lesson.id.startsWith('PL')?polynomialsLessonView(lesson,lang,plSettings):lesson.id.startsWith('PB')?probabilityLessonView(lesson,lang,pbSettings):lesson.id.startsWith('TC')?centresLessonView(lesson,lang,tcSettings):lesson.id.startsWith('MS')?mensurationLessonView(lesson,lang,msSettings):lesson.id.startsWith('TG')?trigonometryLessonView(lesson,lang,tgSettings):lesson.id.startsWith('FC')?frequencyLessonView(lesson,lang,fcSettings):lesson.id.startsWith('SD')?sectionLessonView(lesson,lang,sdSettings):lesson.id.startsWith('DC')?changesLessonView(lesson,lang,dcSettings):lesson.id.startsWith('EV')?expectationLessonView(lesson,lang,evSettings):lesson.id.startsWith('FM')?formulaeLessonView(lesson,lang,fmSettings):lesson.id.startsWith('QD')?quadLessonView(lesson,lang,qdSettings):lesson.id.startsWith('ST')?similarLessonView(lesson,lang,stSettings):lesson.id.startsWith('AS')?sectorLessonView(lesson,lang,asSettings):lesson.id.startsWith('GM')?groupedLessonView(lesson,lang,gmSettings):lesson.id.startsWith('PY')?pythagorasLessonView(lesson,lang):lesson.id.startsWith('CG')?congruentLessonView(lesson,lang):lesson.id.startsWith('SF')?solidLessonView(lesson,lang,solidCutIndex):lesson.id.startsWith('IQ')?inquiryLessonView(lesson,lang,inquirySettings[lesson.id],inquiryPeriod):lesson.id.startsWith('PD')?presentationLessonView(lesson,lang,presentationSettings):lesson.id.startsWith('ME')?measurementLessonView(lesson,lang,measurementSettings):lesson.id.startsWith('CT')?centralLessonView(lesson,lang,centralWait,centralCandidate):lesson.id.startsWith('OD')?organisationLessonView(lesson,lang,groupingWidth):lesson.id.startsWith('RC')?coordinateLessonView(lesson,lang,coordinateMirror):lesson.id.startsWith('PG')?polygonLessonView(lesson,lang,polygonTurn):lesson.id.startsWith('IX')?indexLessonView(lesson.id,lang):lesson.id.startsWith('LI')?inequalityLessonView(lesson.id,lang):lesson.id.startsWith('RI')?rationalLessonView(lesson.id,lang):lesson.id.startsWith('AP')?estimationLessonView(lesson.id,lang):lesson.id.startsWith('RP')?ratioLessonView(lesson.id,lang):lesson.id.startsWith('PC')?percentageLessonView(lesson.id,lang):lesson.id.startsWith('BC')?basicLessonView(lesson.id,lang,basicFirstDivisor):lesson.id.startsWith('GE')?angleLessonView(lesson.id,lang):lesson.id.startsWith('EQ')?equationLessonView(lesson.id,lang):lesson.id.startsWith('EX')?expressionLessonView(lesson.id,lang):signedLessonView(lesson.id,lang,signedStudyPoint);}else content=notFound();}else if(page==='home')content=home();else if(page==='catalogue')content=catalogueView();else if(page==='year'&&/^S[1-6]$/.test(parts[1]))content=catalogueView(parts[1]);else if(page==='topic')content=topicView(parts[1]);else if(page==='setup')content=setup(['check','learn'].includes(parts[1])?parts[1]:'practice');else if(page==='learn')content=learnView(parts[1]);else if(page==='session')content=sessionView(active());else if(page==='progress')content=progressView();else if(page==='paper')content=paperView();else if(page==='about')content=aboutView();else content=notFound();
 if(page==='lesson')content+=lessonMapLinks(skillModel,parts[1],lang);
 content+=linkedInquiryActivity(page,lang);
 const investigationLesson=investigationsLessons.find(l=>l.link===page);
 if(investigationLesson)content+=`<section class="panel"><h2>${t('S2 investigation','中二探究活動')}</h2><a href="#lesson/${investigationLesson.id}">${esc(investigationLesson.title[lang])}</a></section>`;
 const fieldworkLesson=fieldworkLessons.find(l=>l.link===page);
 if(fieldworkLesson)content+=`<section class="panel"><h2>${t('S3 investigation','中三探究活動')}</h2><a href="#lesson/${fieldworkLesson.id}">${esc(fieldworkLesson.title[lang])}</a></section>`;
 shell(content,page);
 if(page==='catalogue'||page==='year')filterCatalogue();if(page==='paper'&&profile.paper)refreshPaper().catch(err=>error(err.message));
}
function download(filename,text,type='application/json'){
 const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function start(ids,mode,count){
 const s=avoidExposedExamples(createSession(ids,seed(),mode,count),profile.sessions,[...recordedInvestigationsExamples(profile.studied),...recordedFieldworkExamples(profile.studied),...recordedSimultaneousExamples(profile.studied),...recordedIdentitiesExamples(profile.studied),...recordedPolynomialsExamples(profile.studied),...recordedProbabilityExamples(profile.studied),...recordedCentresExamples(profile.studied),...recordedMensurationExamples(profile.studied),...recordedTrigonometryExamples(profile.studied),...recordedFrequencyExamples(profile.studied),...recordedSectionExamples(profile.studied),...recordedChangesExamples(profile.studied),...recordedExpectationExamples(profile.studied),...recordedFormulaeExamples(profile.studied),...recordedQuadExamples(profile.studied),...recordedSimilarExamples(profile.studied),...recordedSectorExamples(profile.studied),...recordedGroupedExamples(profile.studied),...recordedPythagorasExamples(profile.studied),...recordedCongruentExamples(profile.studied),...recordedSolidExamples(profile.studied),...recordedInquiryExamples(profile.studied),...recordedPresentationExamples(profile.studied),...recordedMeasurementExamples(profile.studied),...recordedCentralExamples(profile.studied),...recordedOrganisationExamples(profile.studied),...recordedCoordinateExamples(profile.studied),...recordedPolygonExamples(profile.studied),...recordedIndexExamples(profile.studied),...recordedInequalityExamples(profile.studied),...recordedConstructionExamples(profile.studied),...recordedSurdExamples(profile.studied),...recordedRationalExamples(profile.studied),...recordedEstimationExamples(profile.studied),...recordedRatioExamples(profile.studied),...recordedPercentageExamples(profile.studied),...recordedBasicExamples(profile.studied),...recordedLessonExamples(profile.studied),...recordedExpressionExamples(profile.studied),...recordedEquationExamples(profile.studied),...recordedAngleExamples(profile.studied)]);
  profile.sessions.push(s);if(profile.sessions.length>100)profile.sessions.shift();save();go((mode==='learn'?'learn/':'session/')+s.id);
}
function error(message){let el=document.querySelector('#action-error');if(!el){el=document.createElement('div');el.id='action-error';el.className='notice warning';el.setAttribute('role','alert');document.querySelector('#main').prepend(el);}el.textContent=message;el.scrollIntoView({block:'nearest'});}
root.addEventListener('submit',e=>{
 e.preventDefault();try{
  if(e.target.id==='session-setup'){const data=new FormData(e.target);start(data.getAll('family'),data.get('mode'),Number(data.get('count')));}
  if(e.target.id==='answer-form'){
   const s=active(),r=s.responses[s.index],data=new FormData(e.target);setReason(s,s.index,String(data.get('reason')||''));currentFeedback=answer(s,s.index,String(data.get('answer')||''),lang);save();render();document.querySelector('.feedback')?.focus();
  }
  if(e.target.id==='profile-form'){
   if(registry.profiles.length>=10)throw new Error(t('Use up to 10 profiles on this device.','此裝置最多可建立 10 個學習者檔案。'));
   const name=String(new FormData(e.target).get('name')).trim();if(!name)throw new Error(t('Enter a name.','請輸入名稱。'));
   const id='learner-'+seed();registry.profiles.push({id,name});registry.active=id;repo.saveRegistry(registry);profile=freshProfile(id,name);storageIssue=repo.volatile?'unavailable':'';save();go('progress');render();
  }
  if(e.target.id==='paper-setup'){const data=new FormData(e.target);profile.paper=createPaper(data.getAll('family'),seed(),Number(data.get('count')),lang);save();render();document.querySelector('#worksheet-ready')?.focus();}
 }catch(err){error(err.message);}
});
root.addEventListener('input',e=>{
 if(e.target.id==='cg-overlay')document.querySelector('#cg-overlay-result').innerHTML=cgOverlay(e.target.value,lang);
 if(e.target.dataset?.odRow!==undefined||e.target.dataset?.odWidth!==undefined){updateFrequencyEntry(e.target);return;}
 if(e.target.id==='progress-import'){
  document.querySelector('#progress-import-file').value='';
  clearBackupReview();
 }
 const s=active();
 if(s&&['sci-coefficient','sci-exponent'].includes(e.target.id)){
  const field=document.querySelector('#answer-input'), c=document.querySelector('#sci-coefficient').value, x=document.querySelector('#sci-exponent').value;
  field.value=c.trim()||x.trim()?c+' × 10^'+x:'';
  field.dispatchEvent(new Event('input',{bubbles:true}));
 }
 if(s&&e.target.name==='answer'){
 const coeff=document.querySelector('#sci-coefficient'),expo=document.querySelector('#sci-exponent');
 if(coeff&&expo){const pair=splitSciDraft(e.target.value)||['','']; if(coeff.value.trim()!==pair[0])coeff.value=pair[0]; if(expo.value.trim()!==pair[1])expo.value=pair[1];}setAnswerDraft(s,s.index,e.target.value);const radixPreviewEl=document.querySelector('#radix-preview');if(radixPreviewEl)radixPreviewEl.innerHTML=radixPreview(e.target.value,s.items[s.index].contract.outputBase);const ixPreview=document.querySelector('#index-preview');if(ixPreview)ixPreview.innerHTML=indexMath(e.target.value);const preview=document.querySelector('#surd-preview');if(preview)preview.innerHTML=surdPreview(e.target.value,lang);const ineqPreview=document.querySelector('#inequality-preview');if(ineqPreview)ineqPreview.innerHTML=inequalityPreview(e.target.value,lang);save();const status=document.querySelector('#reason-review-status');if(status&&s.items[s.index].manualReason)status.textContent=reasonReviewText(s.responses[s.index]);}
 if(s&&e.target.name==='reason'){setReason(s,s.index,e.target.value);save();const review=document.querySelector('[data-action="self-review"]'),status=document.querySelector('#reason-review-status');if(review)review.disabled=!s.responses[s.index].reason.trim();if(status)status.textContent=s.responses[s.index].attempts.length?reasonReviewText(s.responses[s.index]):'';}
 if(e.target.id==='map-query'){mapQuery=e.target.value.slice(0,100);updateMapSearch();}
 if(e.target.id==='study-query'){lessonQuery=e.target.value.slice(0,100);updateLessonResults();}
 if(e.target.id==='catalogue-search'){filters.q=e.target.value.slice(0,100);saveFilters();filterCatalogue();}
 if(e.target.id==='paper-title'&&profile.paper){profile.paper.title=e.target.value;save();refreshPaper().catch(err=>error(err.message));}
});
root.addEventListener('change',e=>{
 if(e.target.id==='progress-import-file'){
  document.querySelector('#progress-import').value='';
  clearBackupReview();
 }
 try{
  const pickerField=e.target.dataset?.picker;
  if(pickerField==='scope'){
    const draft=currentPicker();draft.scope=e.target.value;draft.ids=pickerSelection(draft.scope);
    syncPickerForm(e.target.form,true);
  }
  if(pickerField==='count')currentPicker().count=Number(e.target.value);
  if(e.target.id==='study-year'){lessonYear=e.target.value;updateLessonResults();}
  if(e.target.name==='family'&&e.target.form?.querySelector('[data-picker-total]')){
    const draft=currentPicker();if(e.target.checked)draft.ids.add(e.target.value);else draft.ids.delete(e.target.value);
    syncPickerForm(e.target.form,false);
  }
  if(e.target.id==='me-graduation'){
   measurementSettings.step=Number(e.target.value);
   document.querySelector('#me-graduation-result').innerHTML=meGraduationResult(measurementSettings.step,lang);
  }
  if(e.target.id==='me-stack-count'){
   measurementSettings.count=Number(e.target.value);
   document.querySelector('#me-stack-result').innerHTML=meStackResult(measurementSettings.count,lang);
  }
  if(e.target.name==='sn-study-tick'){
   signedStudyPoint=e.target.value;
   document.querySelector('#sn-study-result').textContent=signedStudyMessage(signedStudyPoint,lang);
  }
  if(e.target.id==='bc-first'){
   basicFirstDivisor=Number(e.target.value);
   document.querySelector('#bc-ladder-result').innerHTML=basicLadderResult(basicFirstDivisor,lang);
  }
  if(e.target.id==='iq-period'){
   inquiryPeriod=e.target.value;
   document.querySelector('#iq-period-result').innerHTML=iqPeriodResult(inquiryPeriod,lang);
  }
  if(e.target.dataset.iqLesson){
   const id=e.target.dataset.iqLesson,value=Number(e.target.value);
   document.querySelector('#iq-result').innerHTML=inquiryExploreResult(id,value,lang);
   inquirySettings[id]=value;
  }
  if(e.target.dataset.pdExplore){
   const activity=e.target.dataset.pdExplore,value=e.target.value;
   const html=pdExploreResult(activity,value,lang);
   presentationSettings[activity]=value;
   document.querySelector('#pd-'+activity+'-result').innerHTML=html;
  }
  if(e.target.id==='ct-candidate'){
   centralCandidate=Number(e.target.value);document.querySelector('#ct-candidate-result').innerHTML=ctCandidateResult(centralCandidate,lang);
  }
  if(e.target.id==='ct-last-wait'){
   centralWait=Number(e.target.value);document.querySelector('#ct-comparison').innerHTML=centralComparison(centralWait,lang);
  }
  if(e.target.id==='od-group-width'){
   groupingWidth=Number(e.target.value);
   document.querySelector('#od-group-result').innerHTML=groupingExplorerTable(groupingWidth,lang);
   document.querySelector('#od-group-reason').textContent=groupingExplorerReason(groupingWidth,lang);
  }
  if(e.target.id==='rc-mirror' && coordinateMirrors.includes(Number(e.target.value))){
   coordinateMirror=Number(e.target.value);
   document.querySelector('#rc-mirror-prompt').innerHTML=diagram(coordinateMirrorExample(coordinateMirror),lang);
   document.querySelector('#rc-mirror-result').innerHTML=coordinateMirrorResult(coordinateMirror,lang);
  }
  if(e.target.id==='iv-select'){
   const id=e.target.dataset.lesson;
   ivSettings[id]=e.target.value;
   document.querySelector('#iv-output').innerHTML=investigationsActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='fw-select'){
   const id=e.target.dataset.lesson;
   fwSettings[id]=e.target.value;
   document.querySelector('#fw-output').innerHTML=fieldworkActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='se-select'){
   const id=e.target.dataset.lesson;
   seSettings[id]=e.target.value;
   document.querySelector('#se-output').innerHTML=simultaneousActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='it-select'){
   const id=e.target.dataset.lesson;
   itSettings[id]=e.target.value;
   document.querySelector('#it-output').innerHTML=identitiesActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='pl-select'){
   const id=e.target.dataset.lesson;
   plSettings[id]=e.target.value;
   document.querySelector('#pl-output').innerHTML=polynomialsActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='pb-select'){
   const id=e.target.dataset.lesson;
   pbSettings[id]=e.target.value;
   document.querySelector('#pb-output').innerHTML=probabilityActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='tc-select'){
   const id=e.target.dataset.lesson;
   tcSettings[id]=e.target.value;
   document.querySelector('#tc-output').innerHTML=centresActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='ms-select'){
   const id=e.target.dataset.lesson;
   msSettings[id]=e.target.value;
   document.querySelector('#ms-output').innerHTML=mensurationActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='tg-select'){
   const id=e.target.dataset.lesson;
   tgSettings[id]=e.target.value;
   document.querySelector('#tg-output').innerHTML=trigonometryActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='fc-select'){
   const id=e.target.dataset.lesson;
   fcSettings[id]=e.target.value;
   document.querySelector('#fc-output').innerHTML=frequencyActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='sd-select'){
   const id=e.target.dataset.lesson;
   sdSettings[id]=e.target.value;
   document.querySelector('#sd-output').innerHTML=sectionActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='dc-select'){
   const id=e.target.dataset.lesson;
   dcSettings[id]=e.target.value;
   document.querySelector('#dc-output').innerHTML=changesActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='ev-select'){
   const id=e.target.dataset.lesson;
   evSettings[id]=e.target.value;
   document.querySelector('#ev-output').innerHTML=expectationActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='fm-select'){
   const id=e.target.dataset.lesson;
   fmSettings[id]=e.target.value;
   document.querySelector('#fm-output').innerHTML=formulaeActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='qd-select'){
   const id=e.target.dataset.lesson;
   qdSettings[id]=e.target.value;
   document.querySelector('#qd-output').innerHTML=quadActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='st-select'){
   const id=e.target.dataset.lesson;
   stSettings[id]=e.target.value;
   document.querySelector('#st-output').innerHTML=similarActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='as-select'){
   const id=e.target.dataset.lesson;
   asSettings[id]=e.target.value;
   document.querySelector('#as-output').innerHTML=sectorActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='gm-select'){
   const id=e.target.dataset.lesson;
   gmSettings[id]=e.target.value;
   document.querySelector('#gm-output').innerHTML=gmActivityResult(id,e.target.value,lang);
  }
  if(e.target.id==='py-select')document.querySelector('#py-output').innerHTML=pyActivityResult(e.target.dataset.lesson,e.target.value,lang);
  if(e.target.id==='cg-rule')document.querySelector('#cg-rule-result').innerHTML=cgRulePanel(e.target.value,lang);
  if(e.target.id==='cg-method')document.querySelector('#cg-method-result').innerHTML=cgMethodPanel(e.target.value,lang);
  if(e.target.id==='solid-cut'){
   solidCutIndex=Number(e.target.value);
   document.querySelector('#solid-cut-result').innerHTML=solidSectionResult(solidCutIndex,lang);
  }
  if(e.target.id==='pg-turn' && polygonLessonTurns.includes(Number(e.target.value))){
   polygonTurn=Number(e.target.value);
   document.querySelector('#pg-turn-result').textContent=polygonTurnResult(polygonTurn,lang);
  }
  if(e.target.id==='profile-select'){registry.active=e.target.value;repo.saveRegistry(registry);profile=repo.load(registry.active,registry.profiles.find(p=>p.id===registry.active).name);storageIssue=repo.volatile?'unavailable':'';currentFeedback=null;if(location.hash.split('/')[0]==='#skill-map'){mapQuery='';render();document.querySelector('#profile-select')?.focus();}else{go('home');render();}}
  if(e.target.id==='year-filter'){filters.year=e.target.value;saveFilters();if(location.hash.startsWith('#year/'))go(filters.year==='all'?'catalogue':'year/'+filters.year);else filterCatalogue();}
  if(e.target.id==='class-filter'){filters.classification=e.target.value;saveFilters();filterCatalogue();}
  if(e.target.id==='paper-lang'){
   const paper=profile.paper,titleInput=document.querySelector('#paper-title');
   const prefix=paper.items[0].question.id.slice(0,2);
   const titles=worksheetTitles[prefix];
   if(titles)paper.title=localizedPaperTitle(paper,e.target.value,prefix,titles);
   if(titleInput)titleInput.value=paper.title;
   paper.lang=e.target.value;save();refreshPaper().catch(err=>error(err.message));
  }
  if(e.target.dataset.paperIndex!==undefined){const item=profile.paper.items[Number(e.target.dataset.paperIndex)],field=e.target.dataset.field,n=Number(e.target.value);if(!Number.isInteger(n)||n<1||n>(field==='marks'?20:6))throw new Error(t('Choose a value in the shown range.','請在顯示範圍內選擇數值。'));item[field]=n;save();refreshPaper().catch(err=>error(err.message));}
 }catch(err){error(err.message);}
});
root.addEventListener('keydown',handleCoordinatePlot);
root.addEventListener('click',handleCoordinatePlot);
root.addEventListener('click',async e=>{
 const summary=e.target.closest('summary[data-map-unit]');
 if(summary?.dataset?.mapUnit && !mapQuery.trim())mapExpanded.set(summary.dataset.mapUnit,!summary.parentElement.open);
 const control=e.target.closest('[data-action]');if(!control)return;const action=control.dataset.action;
 if(control.type==='submit'&&control.form)return;
 try{
  if(action==='no-mode'){
   const field=document.querySelector('#answer-input');field.value='∅';field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();field.select();
  }
  if(action==='clear-map-search'){
    mapQuery='';const field=document.querySelector('#map-query');field.value='';updateMapSearch();field.focus();
  }
  if(action==='skill-practice'||action==='skill-check'){
    const skill=skillModel.skills.get(control.dataset.skill);
    if(skill)start((skill.units?skill.families.filter(f=>pickerKeyFor(f)===control.dataset.group):skill.families).map(family=>family.id),action==='skill-check'?'check':'practice',3);
  }
  if(action==='clear-lessons'){
    lessonQuery='';lessonYear='all';const field=document.querySelector('#study-query');field.value='';document.querySelector('#study-year').value='all';updateLessonResults();field.focus();
  }
  if(action==='picker-none'||action==='picker-suggested'){
    const draft=currentPicker();draft.ids=action==='picker-none'?new Set():pickerSelection(draft.scope);
    syncPickerForm(control.form,true);
  }
  if(action==='language'){const details=root.querySelector?.('[data-picker-details]');if(details)currentPicker().open=details.open;lang=lang==='en'?'zh':'en';const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);render();root.querySelector?.('[data-action="language"]')?.focus();}
  if(action==='menu')setMenu(!menuOpen);
  if(action==='clear-filters'){filters={q:'',year:'all',classification:'all'};saveFilters();go('catalogue');render();}
  if(action==='start-topic'){
   const topic=control.dataset.topic;
   const available=families.filter(f=>pickerKeyFor(f)===topic&&defaultFamily(f));
   const authored=available.filter(f=>!f.development);
   const ids=(authored.length?authored:available).map(f=>f.id);
   const fullTopic=['js-1','js-2','js-3','js-5','js-6','js-7','js-8','js-17','js-19','js-20','js-26','js-28','js-29','js-30','js-32'].includes(topic);
   const count=fullTopic?ids.length:['js-14','js-15'].includes(topic)?8:4;
   start(ids,'practice',count);
  }
  if(action==='indices-practice'||action==='indices-check')start([...indexFamilies,...scientificFamilies].map(f=>f.id),action==='indices-check'?'check':'practice',8);
  if(action==='indices-paper'){profile.paper=createPaper([...indexFamilies,...scientificFamilies].map(f=>f.id),seed(),8,lang);save();go('paper');}
  if(action==='hex-paper'){profile.paper=createPaper(['IX10'],seed(),6,lang);save();go('paper');}
  if(action==='binary-paper'){profile.paper=createPaper(['IX08','IX09'],seed(),6,lang);save();go('paper');}
  if(action==='indices-lesson-practice'||action==='indices-lesson-check'){const lesson=indicesLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='indices-lesson-check'?'check':'learn',4);}
  if(action==='construction-paper'){profile.paper=createPaper(['RI09'],seed(),1,lang);save();go('paper');}
  if(action==='surds-practice'||action==='surds-check')start(surdFamilies.map(f=>f.id),action==='surds-check'?'check':'practice',4);
  if(action==='surds-paper'){profile.paper=createPaper(surdFamilies.map(f=>f.id),seed(),8,lang);save();go('paper');}
  if(action==='inequality-context-practice'||action==='inequality-context-check')start(inequalityContextFamilies.map(f=>f.id),action==='inequality-context-check'?'check':'practice',4);
  if(action==='inequality-context-paper'){profile.paper=createPaper(inequalityContextFamilies.map(f=>f.id),seed(),8,lang);save();go('paper');}
  if(action==='inequality-unit-check')start([...inequalityConceptFamilies,...inequalitySolvingFamilies,...inequalityContextFamilies].map(f=>f.id),'check',8);
  if(action==='inequality-solving-practice'||action==='inequality-solving-check')start(inequalitySolvingFamilies.map(f=>f.id),action==='inequality-solving-check'?'check':'practice',4);
  if(action==='inequality-solving-paper'){profile.paper=createPaper(inequalitySolvingFamilies.map(f=>f.id),seed(),8,lang);save();go('paper');}
  if(action==='inequalities-practice'||action==='inequalities-check')start(inequalityConceptFamilies.map(f=>f.id),action==='inequalities-check'?'check':'practice',4);
  if(action==='inequalities-paper'){profile.paper=createPaper(inequalityConceptFamilies.map(f=>f.id),seed(),8,lang);save();go('paper');}
  if(action==='inequalities-lesson-practice'||action==='inequalities-lesson-check'){const lesson=inequalityLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='inequalities-lesson-check'?'check':'learn',4);}
  if(action==='rational-practice'||action==='rational-check')start(rationalFamilies.map(f=>f.id),action==='rational-check'?'check':'practice',4);
  if(action==='rational-paper'){profile.paper=createPaper(rationalFamilies.map(f=>f.id),seed(),4,lang);save();go('paper');}
  if(action==='rational-lesson-practice'||action==='rational-lesson-check'){const lesson=allRationalLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='rational-lesson-check'?'check':lesson.optional?'practice':'learn',lesson.optional?1:4);}
  if(action==='estimation-practice'||action==='estimation-check')start(estimationCoreFamilies.map(f=>f.id),action==='estimation-check'?'check':'practice',estimationCoreFamilies.length);
  if(action==='estimation-paper'||action==='estimation-lesson-paper'){
   const lesson=estimationLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='estimation-paper'?estimationCoreFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown estimation lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:t('Approximate values and numerical estimation','近似值與數值估算');
   save();go('paper');
  }
  if(action==='estimation-lesson-practice'||action==='estimation-lesson-check'){const lesson=estimationLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='estimation-lesson-check'?'check':'learn',lesson.optional?1:Math.max(4,lesson.families.length));}
  if(action==='ratios-practice'||action==='ratios-check')start(ratioFamilies.map(f=>f.id),action==='ratios-check'?'check':'practice',ratioFamilies.length);
  if(action==='ratios-paper'||action==='ratios-lesson-paper'){
   const lesson=ratioLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='ratios-paper'?ratioFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown ratio lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:t('Rates, ratios and proportions','率、比及比例');
   save();go('paper');
  }
  if(action==='ratios-lesson-practice'||action==='ratios-lesson-check'){const lesson=ratioLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='ratios-lesson-check'?'check':'learn',4);}
  if(action==='percentages-practice'||action==='percentages-check')start(percentageFamilies.map(f=>f.id),action==='percentages-check'?'check':'practice',percentageFamilies.length);
  if(action==='percentages-paper'||action==='percentages-lesson-paper'){
   const lesson=percentageLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='percentages-paper'?percentageFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown percentages lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:t('Using percentages','百分法');
   save();go('paper');
  }
  if(action==='percentages-lesson-practice'||action==='percentages-lesson-check'){const lesson=percentageLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='percentages-lesson-check'?'check':'learn',4);}
  if(action==='basic-practice'||action==='basic-check')start(basicFamilies.map(f=>f.id),action==='basic-check'?'check':'practice',basicFamilies.length);
  if(action==='basic-paper'){profile.paper=createPaper(basicFamilies.map(f=>f.id),seed(),basicFamilies.length,lang);save();go('paper');}
  if(action==='basic-lesson-paper'){const lesson=basicLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');profile.paper=createPaper(lesson.families,seed(),lesson.families.length,lang);save();go('paper');}
  if(action==='basic-lesson-practice'||action==='basic-lesson-check'){const lesson=basicLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='basic-lesson-check'?'check':'learn',lesson.id==='BC-L4'?lesson.families.length:4);}
  if (action === 'polygons-mixed-paper') {
    const ids = polygonFamilies.map(f => f.id);
    profile.paper = createPaper(ids, seed(), ids.length, lang);
    profile.paper.title = polygonPaperTitles.all[lang];
    save(); go('paper');
  }
  if(action==='solids-enrichment-paper'){
    const ids=solidFamilies.filter(f=>f.classification==='enrichment').map(f=>f.id);
    profile.paper=createPaper(ids,seed(),ids.length,lang);
    profile.paper.title=solidPaperTitles.enrichment[lang];
    save(); go('paper');
  }
  const topicAction = /^(investigations|fieldwork|simultaneous|identities|polynomials|probability|centres|mensuration|trigonometry|frequency|section|changes|expectation|formulae|quad|similar|sectors|grouped|pythagoras|congruent|solids|coordinates|polygons|organisation|central-tendency|measurement|presentation|inquiry)-(practice|check|paper)$/.exec(action);
  if (topicAction) {
    const topic = lessonTopics.find(t => t.route === topicAction[1]);
    const lesson = topic.lessons.find(l => l.id === control.dataset.lesson);
    if (control.dataset.lesson && !lesson) throw Error('Unknown lesson.');
    const scope=control.dataset.scope;
    if(scope&&(!topic.paperTitles||lesson||!Object.hasOwn(topic.paperTitles,scope)))throw Error('Unknown worksheet group.');
    const selected = topic.sections?.[scope||'foundation'] || topic.families.filter(scope?f=>f.classification===scope:defaultFamily);
    const ids = lesson ? lesson.families : selected.map(f => f.id);
    const count = lesson && topic.route!=='section' && topic.route!=='mensuration' && topic.route!=='trigonometry' && topic.route!=='frequency' && (topic.route === 'coordinates' || lesson.classification === 'foundation') ? 4 : ids.length;
    if (topicAction[2] === 'paper') {
      profile.paper = createPaper(ids, seed(), ['simultaneous','identities','polynomials','probability','centres','mensuration','trigonometry','frequency','section','changes','expectation','formulae','quad','similar','sectors','grouped','pythagoras','congruent','solids','coordinates','polygons','organisation','presentation','central-tendency','measurement'].includes(topic.route) ? ids.length : count, lang);
      if (topic.paperTitles) profile.paper.title = (lesson?.title || topic.paperTitles[scope|| (['investigations','fieldwork'].includes(topic.route)?'integrated':'foundation')])[lang];
      if (topic.route === 'solids') profile.paper.title = (lesson?.title || solidPaperTitles.foundation)[lang];
      if (topic.route === 'measurement') profile.paper.title = (lesson?.paperTitle || lesson?.title || measurementFoundationTitle)[lang];
      if (topic.route === 'inquiry') profile.paper.title = (lesson?.title || inquiryUnitTitle)[lang];
      if (topic.route === 'central-tendency') profile.paper.title = (lesson?.title || centralUnitTitle)[lang];
      if (topic.route === 'presentation') profile.paper.title = (lesson?.title || presentationUnitTitle)[lang];
      if (topic.route === 'organisation') profile.paper.title = (lesson?.title || organisationUnitTitle)[lang];
      if (topic.route === 'coordinates') profile.paper.title = (lesson?.title || coordinateUnitTitle)[lang];
      if (topic.route === 'polygons') profile.paper.title = (lesson?.title || polygonPaperTitles.foundation)[lang];
      save(); go('paper');
    } else {
      start(ids, topicAction[2], count);
    }
  }
  if(action==='angles-practice'||action==='angles-check')start(angleFamilies.map(f=>f.id),action==='angles-check'?'check':'practice',angleFamilies.length);
  if(action==='angles-paper'||action==='angle-lesson-paper'){
   const lesson=angleLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='angles-paper'?angleFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown angles lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:angleUnitTitle[lang];
   save();go('paper');
  }
  if(action==='angle-lesson-practice'||action==='angle-lesson-check'){const lesson=angleLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='angle-lesson-check'?'check':'learn',4);}
  if(action==='equations-practice'||action==='equations-check')start(equationFamilies.map(f=>f.id),action==='equations-check'?'check':'practice',equationFamilies.length);
  if(action==='equations-paper'||action==='equation-lesson-paper'){
   const lesson=equationLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='equations-paper'?equationFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown equations lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:equationUnitTitle[lang];
   save();go('paper');
  }
  if(action==='equation-lesson-practice'||action==='equation-lesson-check'){const lesson=equationLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='equation-lesson-check'?'check':'learn',4);}
  if(action==='expressions-practice'||action==='expressions-check')start(expressionFamilies.map(f=>f.id),action==='expressions-check'?'check':'practice',expressionFamilies.length);
  if(action==='expressions-paper'||action==='expression-lesson-paper'){
   const lesson=expressionLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='expressions-paper'?expressionFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown expressions lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title[lang]:expressionUnitTitle[lang];
   save();go('paper');
  }
  if(action==='expression-lesson-practice'||action==='expression-lesson-check'){const lesson=expressionLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='expression-lesson-check'?'check':'learn',4);}
  if(action==='signed-practice'||action==='signed-check')start(curriculumFamilies.map(f=>f.id),action==='signed-check'?'check':'practice',curriculumFamilies.length);
  if(action==='signed-paper'||action==='signed-lesson-paper'){
   const lesson=signedLessons.find(l=>l.id===control.dataset.lesson);
   const ids=action==='signed-paper'?curriculumFamilies.map(f=>f.id):lesson?.families;
   if(!ids)throw Error('Unknown Directed Numbers lesson.');
   profile.paper=createPaper(ids,seed(),ids.length,lang);
   profile.paper.title=lesson?lesson.title.en+' · '+lesson.title.zh:'Directed numbers · 有向數';
   save();go('paper');
  }
  if(action==='lesson-practice'||action==='lesson-check'){const lesson=signedLessons.find(l=>l.id===control.dataset.lesson);if(!lesson)throw Error('Unknown lesson.');start(lesson.families,action==='lesson-check'?'check':'learn',lesson.id==='SN-L4'?lesson.families.length:4);}
  if(action==='begin-after-learn'){if(!profile.studied.includes(control.dataset.session)){profile.studied.push(control.dataset.session);profile.studied=profile.studied.slice(-100);}save();go('session/'+control.dataset.session);}
  if(['hint','solution','self-review','next'].includes(action)){
   const s=active(),r=s.responses[s.index];if(action==='hint')r.hint=true;if(action==='solution'){e.preventDefault();r.solution=!r.solution;if(!r.solution)r.solution=true;}
   if(action==='self-review')selfReviewReason(s,s.index);
   if(action==='next'){if(!r.attempts.length)return;if(r.input!==r.attempts.at(-1).input)throw new Error(t('Check your revised answer before continuing.','繼續前，請先檢查已修改的答案。'));if(s.index===s.items.length-1)s.completedAt=new Date().toISOString();else s.index++;currentFeedback=null;}
   save();render();if(action==='next')document.querySelector('#main')?.focus();
  }
  if(action==='key'){const input=document.querySelector('#answer-input');if(input){const a=input.selectionStart??input.value.length,b=input.selectionEnd??a;const inserted=control.dataset.key==='sqrt('?'sqrt()':control.dataset.key;input.value=input.value.slice(0,a)+inserted+input.value.slice(b);input.focus();const caret=a+(control.dataset.key==='sqrt('?5:inserted.length);input.setSelectionRange(caret,caret);input.dispatchEvent(new Event('input',{bubbles:true}));}}
  if(action==='retry-session'){const s=profile.sessions.find(s=>s.id===control.dataset.session);start([...new Set(s.items.map(q=>q.id))],'check',s.items.length);}
  if(action==='export-progress')download('secondary-mathquiz-progress.json',JSON.stringify({kind:'secondary-mathquiz-progress',schema:1,profile},null,2));
  if(action==='review-progress'){
   clearBackupReview();
   const file=document.querySelector('#progress-import-file').files?.[0];
   const reviewed=file ? await backupReview.reviewFile(file,profile.id)
     : backupReview.review(JSON.parse(document.querySelector('#progress-import').value),profile.id);
   if(!reviewed)return;
   document.querySelector('#import-review').innerHTML=`<div class="notice"><p>${esc(t(`Ready to import ${reviewed.sessions} sessions into ${profile.name}. This replaces this profile’s current work.`,`將把 ${reviewed.sessions} 個練習紀錄匯入 ${profile.name}，並取代目前檔案的紀錄。`))}</p>${button(t('Replace this profile’s work','取代此學習者的紀錄'),'confirm-progress','',true)} ${button(t('Cancel import','取消匯入'),'cancel-progress','',true)}</div>`;
  }
  if(action==='confirm-progress'){profile=backupReview.apply(profile);save();render();}
  if(action==='cancel-progress')clearBackupReview();
  if(action==='reset-profile'){profile={...freshProfile(profile.id,profile.name),revision:profile.revision};save();render();}
  if(action==='import-paper'){const text=document.querySelector('#paper-import').value;if(text.length>1000000)throw Error('Paper too large.');profile.paper=validatePaper(JSON.parse(text));save();render();}
  if(action==='export-paper')download('secondary-mathquiz-paper.json',JSON.stringify(profile.paper,null,2));
  if(action==='paper-up'||action==='paper-down'){const i=Number(control.dataset.index),j=i+(action==='paper-up'?-1:1);if(j>=0&&j<profile.paper.items.length){[profile.paper.items[i],profile.paper.items[j]]=[profile.paper.items[j],profile.paper.items[i]];save();render();}}
  if(action==='toggle-key'){paperKey=!paperKey;render();}
  if(['print-paper','download-paper','download-key'].includes(action)){
   const key=action==='download-key'||action==='print-paper'&&paperKey,{spec,fingerprint:hash}=await preparePaper(profile.paper);
   if(action==='print-paper'){
    const frame=document.createElement('iframe');frame.className='print-frame';frame.title=t('Print paper','列印練習紙');frame.srcdoc=printableDocument(spec,hash,key);document.body.append(frame);frame.onload=()=>{frame.contentWindow.focus();frame.contentWindow.print();setTimeout(()=>frame.remove(),60000);};
   }else download(key?'Secondary_MathQuiz_Solutions.html':'Secondary_MathQuiz_Student_Paper.html',printableDocument(spec,hash,key),'text/html;charset=utf-8');
  }
 }catch(err){error(t('Unable to complete that action: ','未能完成：')+err.message);}
});
window.addEventListener('hashchange',()=>{currentFeedback=null;render();document.querySelector('#main')?.focus();window.scrollTo(0,0);});
window.addEventListener('storage',e=>{if(e.key===PREFIX+profile.id){storageIssue='conflict';updateStorageNotice();}});
// The skip link is an in-page focus action, not an application route.
window.addEventListener('click',e=>{
 if(e.target.closest?.('a.skip[href="#main"]')){e.preventDefault();if(menuOpen)setMenu(false);document.querySelector('#main')?.focus();}
});
window.addEventListener('keydown',e=>{
 if(!menuOpen)return;
 if(e.key==='Escape'){e.preventDefault();setMenu(false);}
 if(e.key==='Tab'){
  const controls=[...document.querySelectorAll('.sidebar a[href], .sidebar button')].filter(el=>el.getClientRects().length&&!el.disabled);
  const first=controls[0],last=controls.at(-1);
  if(!first)return;
  const current=document.activeElement;
  if(e.shiftKey&&(current===first||!controls.includes(current))){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&(current===last||!controls.includes(current))){e.preventDefault();first.focus();}
 }
});
window.addEventListener('resize',()=>{if(menuOpen&&window.innerWidth>900)setMenu(false);});
try{
 const embedded=document.querySelector('#embedded-curriculum');
 if(embedded)catalogue=JSON.parse(embedded.textContent).records;
 else {const response=await fetch(new URL('../../curriculum/catalogue.json',import.meta.url));if(!response.ok)throw Error('Curriculum catalogue unavailable.');catalogue=(await response.json()).records;}
 const map=new Map();for(const r of catalogue){const key=r.stage+'-'+r.unit;if(!map.has(key))map.set(key,{key,stage:r.stage,title:r.unit_title,records:[]});map.get(key).records.push(r);}units=[...map.values()];
 studyUnits=lessonTopics.map(topic=>{
   const family=families.find(f=>f.id===topic.lessons[0].families[0]);
   const key=family.topic;
   const unit=map.get(key);
   const year=topic.year||unit.records.find(record=>record.id===family.objective).suggested_route;
   return {...topic,key,year,pickerKey:topic.pickerKey||key,unit:unit.records[0].unit,title:topic.route==='frequency'?{en:'Frequency charts',zh:'頻數圖'}:topic.route==='changes'?changesTitles['non-foundation']:topic.route==='expectation'?expectationTitles['non-foundation']:topic.route==='formulae'?formulaeTitles.foundation:topic.route==='grouped'?groupedTitles.foundation:{en:unit.title.en,zh:unit.title['zh-Hant']}};
 }).sort((a,b)=>a.unit-b.unit);
 skillModel=buildSkillMap(catalogue,studyUnits,families);
 render();
}catch(err){root.innerHTML=`<main class="loading"><h1>${t('The workspace could not load','未能載入學習空間')}</h1><p>${t('Open the self-contained Secondary_MathQuiz_Prototype.html directly. For the modular index.html, start the included local server and open its HTTP address.','請直接開啟獨立版 Secondary_MathQuiz_Prototype.html；如使用模組版 index.html，請啟動隨附的本機伺服器並開啟其 HTTP 網址。')}</p><p>${esc(err.message)}</p><button onclick="location.reload()">${t('Retry','重試')}</button></main>`;}
