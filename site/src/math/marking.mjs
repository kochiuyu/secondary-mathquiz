import {mark} from './exact.mjs';
import {markSurd} from './quadratic-surds.mjs';
// New contracts opt in here; legacy parsers and stored snapshots remain unchanged.
export function markAnswer(contract,input,lang='en'){
 return contract?.type==='quadratic-surd'?markSurd(contract,input,lang):mark(contract,input);
}
