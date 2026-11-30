// Standalone exact Unit 10 helper; legacy number/polynomial parsing is unchanged.
import {Q,InputError} from './exact.mjs';

export const INTEGER_POWER_LIMITS=Object.freeze({exponent:24,magnitudeDigits:60});
const powerMagnitude=10n**60n;
function powerError(message,code='unsupported'){throw new InputError(message,code);}
function powerProduct(a,b){
 const x=a<0n?-a:a,y=b<0n?-b:b;
 if(y&&x>powerMagnitude/y)powerError('The power exceeds the supported exact-arithmetic limits.');
 return a*b;
}
export function integerPower(value,exponent){
 if(!(value instanceof Q)||!Number.isInteger(exponent)||Math.abs(exponent)>INTEGER_POWER_LIMITS.exponent)powerError('Use an exact rational base and an integer exponent from -24 to 24.');
 // Revalidate mutable Q fields at this public boundary.
 if(typeof value.n!=='bigint'||typeof value.d!=='bigint'||value.d<=0n)powerError('Use a valid exact rational base.');
 const base=new Q(value.n,value.d);
 if(!base.n&&exponent===0)powerError('Zero to the zero power is undefined.','invalid');
 if(!base.n&&exponent<0)powerError('Zero to a negative power is undefined.','invalid');
 let numerator=1n,denominator=1n;
 const n=exponent<0?base.d:base.n,d=exponent<0?base.n:base.d;
 for(let i=0;i<Math.abs(exponent);i++){
  numerator=powerProduct(numerator,n);denominator=powerProduct(denominator,d);
 }
 return new Q(numerator,denominator);
}
