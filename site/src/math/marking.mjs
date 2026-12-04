import {markLinkedRatio} from './ratio-applications.mjs';
import {markPrimeProduct} from './basic-methods.mjs';
import {markCentralModes,markCentralWaits} from './central-tendency.mjs';
import {markFrequencyTable} from './organisation.mjs';
import {markCoordinatePair} from './coordinates.mjs';
import {markRadixInteger} from './radix-integer.mjs';
import {markScientificNotation} from './scientific-notation.mjs';
import {markIndexMonomial} from './index-monomial.mjs';
import {mark} from './exact.mjs';
import {markInequality} from './inequalities.mjs';
import {markSurd} from './quadratic-surds.mjs';
// New contracts opt in here; legacy parsers and stored snapshots remain unchanged.
export function markAnswer(contract,input,lang='en'){
 if (contract?.type === 'linked-ratio') return markLinkedRatio(contract,input,lang);
 if (contract?.type === 'prime-product') return markPrimeProduct(contract,input,lang);
 if (contract?.type === 'median-candidates' || contract?.type === 'mean-counterexample') return markCentralWaits(contract,input,lang);
 if (contract?.type === 'mode-list') return markCentralModes(contract,input,lang);
 if (contract?.type === 'frequency-table' || contract?.type === 'class-plan') return markFrequencyTable(contract,input,lang);
 if (contract?.type === 'ordered-pair') return markCoordinatePair(contract,input,lang);
 return contract?.type==='radix-integer'?markRadixInteger(contract,input,lang):contract?.type==='scientific-notation'?markScientificNotation(contract,input,lang):contract?.type==='index-monomial'?markIndexMonomial(contract,input,lang):contract?.type==='linear-inequality'?markInequality(contract,input,lang):contract?.type==='quadratic-surd'?markSurd(contract,input,lang):mark(contract,input);
}
