import {radixFamilies,generateRadixFamily} from './radix-families.mjs';
import {scientificFamilies,generateScientificFamily} from './scientific-families.mjs';
import {indexFamilies,generateIndexFamily} from './index-families.mjs';
import {inequalityContextFamilies,generateInequalityContext} from './inequality-contexts.mjs';
import {inequalitySolvingFamilies,generateInequalitySolving} from './inequality-solving.mjs';
import {inequalityConceptFamilies,generateInequalityConcept} from './inequality-concepts.mjs';
import {constructionFamilies,generateConstruction} from './construction.mjs';
import {surdFamilies,generateSurd} from './surds.mjs';
import {rationalFamilies,generateRational} from './rational.mjs';
import {estimationFamilies,generateEstimation} from './estimation.mjs';
import {ratioFamilies,generateRatio} from './ratios.mjs';
import {percentageFamilies,generatePercentage} from './percentages.mjs';
import {families as fixtureFamilies,generate as generateFixture,FIXTURE_VERSION,seededRandom} from './fixtures.mjs';
import {curriculumFamilies,generateCurriculum} from './signed.mjs';
import {expressionFamilies,generateExpression} from './expressions.mjs';
import {equationFamilies,generateEquation} from './equations.mjs';
import {inquiryFamilies,generateInquiry} from './inquiry.mjs';
import {presentationFamilies,generatePresentation} from './presentation.mjs';
import {investigationsFamilies,generateInvestigations} from './investigations.mjs';
import {fieldworkFamilies,generateFieldwork} from './fieldwork.mjs';
import {simultaneousFamilies,generateSimultaneous} from './simultaneous.mjs';
import {identitiesFamilies,generateIdentities} from './identities.mjs';
import {polynomialsFamilies,generatePolynomials} from './polynomials.mjs';
import {probabilityFamilies,generateProbability} from './probability.mjs';
import {centresFamilies,generateCentres} from './centres.mjs';
import {mensurationFamilies,generateMensuration} from './mensuration.mjs';
import {trigonometryFamilies,generateTrigonometry} from './trigonometry.mjs';
import {frequencyFamilies,generateFrequency} from './frequency.mjs';
import {sectionFamilies,generateSection} from './section.mjs';
import {changesFamilies,generateChanges} from './changes.mjs';
import {expectationFamilies,generateExpectation} from './expectation.mjs';
import {formulaeFamilies,generateFormulae} from './formulae.mjs';
import {quadFamilies,generateQuad} from './quad.mjs';
import {similarFamilies,generateSimilar} from './similar.mjs';
import {sectorFamilies,generateSector} from './sectors.mjs';
import {groupedFamilies,generateGrouped} from './grouped.mjs';
import {pythagorasFamilies,generatePythagoras} from './pythagoras.mjs';
import {congruentFamilies,generateCongruent} from './congruent.mjs';
import {solidFamilies,generateSolid} from './solids.mjs';
import {measurementFamilies,generateMeasurement} from './measurement.mjs';
import {centralFamilies,generateCentral} from './central-tendency.mjs';
import {organisationFamilies, generateOrganisation} from './organisation.mjs';
import {coordinateFamilies, generateCoordinate} from './coordinates.mjs';
import {polygonFamilies, generatePolygon} from './polygons.mjs';
import {angleFamilies,generateAngle} from './angles.mjs';
import {basicFamilies,generateBasic} from './basic.mjs';
export {FIXTURE_VERSION};
export const maxQuestionCount=13;
export const families=[...inequalityConceptFamilies,...inequalitySolvingFamilies,...inequalityContextFamilies,...constructionFamilies,...surdFamilies,...rationalFamilies,...estimationFamilies,...ratioFamilies,...percentageFamilies,...basicFamilies,...curriculumFamilies,...expressionFamilies,...equationFamilies,...angleFamilies,...polygonFamilies,...coordinateFamilies,...organisationFamilies,...centralFamilies,...groupedFamilies,...investigationsFamilies,...fieldworkFamilies,...simultaneousFamilies,...identitiesFamilies,...polynomialsFamilies,...probabilityFamilies,...centresFamilies,...mensurationFamilies,...trigonometryFamilies,...frequencyFamilies,...sectionFamilies,...changesFamilies,...expectationFamilies,...formulaeFamilies,...quadFamilies,...similarFamilies,...sectorFamilies,...measurementFamilies,...solidFamilies,...congruentFamilies,...pythagorasFamilies,...presentationFamilies,...inquiryFamilies,...indexFamilies,...scientificFamilies,...radixFamilies,...fixtureFamilies.map(f=>({...f,development:true}))];
export function generate(id,seed,version){
 if (investigationsFamilies.some(f=>f.id===id)) return generateInvestigations(id,seed,version??1);
 if (fieldworkFamilies.some(f=>f.id===id)) return generateFieldwork(id,seed,version??1);
 if (simultaneousFamilies.some(f=>f.id===id)) return generateSimultaneous(id,seed,version??1);
 if (identitiesFamilies.some(f=>f.id===id)) return generateIdentities(id,seed,version??1);
 if (polynomialsFamilies.some(f=>f.id===id)) return generatePolynomials(id,seed,version??1);
 if (probabilityFamilies.some(f=>f.id===id)) return generateProbability(id,seed,version??1);
 if (centresFamilies.some(f=>f.id===id)) return generateCentres(id,seed,version??1);
 if (mensurationFamilies.some(f=>f.id===id)) return generateMensuration(id,seed,version??1);
 if (trigonometryFamilies.some(f=>f.id===id)) return generateTrigonometry(id,seed,version??1);
 if (frequencyFamilies.some(f=>f.id===id)) return generateFrequency(id,seed,version??1);
 if (sectionFamilies.some(f=>f.id===id)) return generateSection(id,seed,version??1);
 if (changesFamilies.some(f=>f.id===id)) return generateChanges(id,seed,version??1);
 if (expectationFamilies.some(f=>f.id===id)) return generateExpectation(id,seed,version??1);
 if (formulaeFamilies.some(f=>f.id===id)) return generateFormulae(id,seed,version??1);
 if (quadFamilies.some(f=>f.id===id)) return generateQuad(id,seed,version??1);
 if (similarFamilies.some(f=>f.id===id)) return generateSimilar(id,seed,version??1);
 if (sectorFamilies.some(f=>f.id===id)) return generateSector(id,seed,version??1);
 if (groupedFamilies.some(f=>f.id===id)) return generateGrouped(id,seed,version??1);
 if (pythagorasFamilies.some(f=>f.id===id)) return generatePythagoras(id,seed,version??1);
 if (congruentFamilies.some(f=>f.id===id)) return generateCongruent(id,seed,version??1);
 if (solidFamilies.some(f=>f.id===id)) return generateSolid(id,seed,version??1);
 if (inquiryFamilies.some(f=>f.id===id)) return generateInquiry(id,seed,version??1);
 if (presentationFamilies.some(f=>f.id===id)) return generatePresentation(id,seed,version??1);
 if (measurementFamilies.some(f=>f.id===id)) return generateMeasurement(id,seed,version??1);
 if (centralFamilies.some(f=>f.id===id)) return generateCentral(id,seed,version??1);
 if (organisationFamilies.some(f => f.id === id)) return generateOrganisation(id, seed, version ?? 1);
 if (coordinateFamilies.some(f => f.id === id)) return generateCoordinate(id, seed, version ?? 1);
 if (polygonFamilies.some(f => f.id === id)) return generatePolygon(id, seed, version ?? 1);
 return radixFamilies.some(f=>f.id===id)?generateRadixFamily(id,seed,version??1):scientificFamilies.some(f=>f.id===id)?generateScientificFamily(id,seed,version??1):indexFamilies.some(f=>f.id===id)?generateIndexFamily(id,seed,version??1):inequalityContextFamilies.some(f=>f.id===id)?generateInequalityContext(id,seed,version??1):inequalitySolvingFamilies.some(f=>f.id===id)?generateInequalitySolving(id,seed,version??1):inequalityConceptFamilies.some(f=>f.id===id)?generateInequalityConcept(id,seed,version??1):constructionFamilies.some(f=>f.id===id)?generateConstruction(id,seed,version??1):surdFamilies.some(f=>f.id===id)?generateSurd(id,seed,version??1):rationalFamilies.some(f=>f.id===id)?generateRational(id,seed,version??1):estimationFamilies.some(f=>f.id===id)?generateEstimation(id,seed,version):ratioFamilies.some(f=>f.id===id)?generateRatio(id,seed,version??1):percentageFamilies.some(f=>f.id===id)?generatePercentage(id,seed,version):basicFamilies.some(f=>f.id===id)?generateBasic(id,seed,version??1):angleFamilies.some(f=>f.id===id)?generateAngle(id,seed,version??1):equationFamilies.some(f=>f.id===id)?generateEquation(id,seed,version):expressionFamilies.some(f=>f.id===id)?generateExpression(id,seed,version):curriculumFamilies.some(f=>f.id===id)?generateCurriculum(id,seed,version??1):generateFixture(id,seed,version??FIXTURE_VERSION);
}
const familyById=new Map(families.map(family=>[family.id,family]));

function sampleFamilyIds(ids,seed,count){
 const random=seededRandom('topic-selection:'+seed);
 const groups=new Map();
 for(const id of ids){
  const topic=familyById.get(id).topic;
  if(!groups.has(topic))groups.set(topic,[]);
  groups.get(topic).push(id);
 }
 const selected=[];
 // Give each remaining topic one turn per round. Draw families without replacement.
 while(selected.length<count){
  const round=[...groups.values()].filter(group=>group.length);
  while(round.length&&selected.length<count){
   const [group]=round.splice(Math.floor(random()*round.length),1);
   const [id]=group.splice(Math.floor(random()*group.length),1);
   selected.push(id);
  }
 }
 return selected;
}

export function makeItems(ids,seed,count=6){
 if(!Array.isArray(ids)||!ids.length||ids.some(id=>!familyById.has(id))||!Number.isInteger(count)||count<1||count>maxQuestionCount)throw Error(`Choose 1–${maxQuestionCount} questions and at least one available set.`);
 // Keep the authored sequence when every selected family fits.
 const order=ids.length>count?sampleFamilyIds(ids,seed,count):ids;
 return Array.from({length:count},(_,i)=>generate(order[i%order.length],`${seed}:${i}`));
}
