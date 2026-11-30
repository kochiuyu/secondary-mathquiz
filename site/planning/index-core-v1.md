# Integer-index core — version 1

Implemented 1 December 2026 (Hong Kong). This is the standalone mathematical core for step 2 of the [Unit 10 plan](../../planning/topics/indices.md). It is not yet connected to learner tasks, the shared marking router or either application bundle. The current application remains v0.19.0, with 73 curriculum families, 36 bilingual lessons and all 237 coverage records planned.

## Behaviour and domain

`integer-powers.mjs` raises an exact rational Q to an integer power. It handles signs and reciprocals exactly, rejects 0^0 and zero negative powers, and checks multiplication magnitude before exceeding 10^60 in numerator or denominator. `index-monomial.mjs` parses bounded products, quotients and integer powers with a rational coefficient and a vector of variable indices. There is no sampling-based equivalence check and no execution of input.

Every declared variable denotes a nonzero real number. That domain survives a/a, a^0 and cancellation; the checker does not extend a simplified expression to zero. Undefined subexpressions are rejected before a later zero power or multiplication could hide them. Sums, functions and rational/variable powers are unsupported in this contract.

Unary minus has lower precedence than a power: -2^4 = -16, while (-2)^4 = 16. The grammar supports implicit multiplication for 2ab and a(b), explicit * / ^, signed integer exponent literals and optional parentheses around the exponent. Juxtaposed number literals, chained powers and additive expressions are rejected. ASCII/fullwidth notation, whitespace and explicit Unicode minus/multiplication/division operators are normalised; compatibility superscript/subscript letters and digits are rejected before normalisation. Previews will need to preserve the original learner string when this is integrated.

## Public API

```js
import {Q} from '../src/math/exact.mjs';
import {integerPower} from '../src/math/integer-powers.mjs';
import {
  parseIndexMonomial, parseIntegerPowerExpression, markIndexMonomial
} from '../src/math/index-monomial.mjs';

integerPower(new Q(2), -3).toString(); // '1/8'
parseIntegerPowerExpression('(-2)^4').toString(); // '16'
parseIndexMonomial('a^-2*b^3/b', {
  variables: ['a', 'b'], domain: 'nonzero-real'
}); // coefficient Q(1), powers {a: -2, b: 2}, declared domain retained

const contract = {
  type: 'index-monomial', version: 1,
  variables: ['a', 'b'], domain: 'nonzero-real',
  coefficient: {n: '1', d: '1'}, powers: {a: -2, b: 2},
  form: 'positive-indices'
};
markIndexMonomial(contract, 'b^2/a^2', 'en'); // correct
markIndexMonomial(contract, 'b^2*a^-2', 'zh'); // wrong-form + Chinese feedback
```

Contracts use canonical reduced, nonzero rational coefficient strings, one or two distinct variables chosen from a/b/x/y, an explicit nonzero-real domain and an integer exponent component for every declared variable, including zero. Unknown fields, malformed coefficients, missing variables, future versions and other domains are rejected before reading the response. Optional `form` may only be `positive-indices`; omit it for equivalence-only checking.

The marker returns correct, incorrect, wrong-form, invalid, unsupported or empty. English and Traditional Chinese feedback separates syntax/domain errors, a different coefficient/index vector and an equivalent value in an unfinished form. No manual explanation credit is inferred.

Collected positive-index form uses each variable at most once across numerator and denominator, with positive explicit indices. The numerical coefficient is a single literal or reduced integer fraction, possibly split across the main numerator/denominator. Factor order, parentheses and harmless signs are allowed. Repeated variables, cancelling factors, zero/negative indices, nested powers, powers of products, unsimplified numeric products and unreduced fractions need form feedback. For example, a*a^2, a^4/a and (a^1)^3 have the value a^3 but are not collected; (-a)^2 needs its sign simplified to a^2.

## Bounds and plan correction

Input is limited to 160 characters, 80 tokens, combined parenthesis/unary recursion depth 12 and 12 digits per numerical literal. Literal integer exponents and each intermediate/result variable index are bounded by magnitude 24. Exact coefficient arithmetic is bounded by 10^60. Contract coefficient numerator/denominator strings have at most 12 magnitude digits so the expected collected answer is enterable within the literal bound. Returned objects are fresh; parsing and marking do not mutate the contract.

The initial plan proposed literal exponents of magnitude at most six but resultant indices up to 24. That could make a collected answer such as a^24 impossible to enter. The core now permits literal exponents up to 24; proposed generated examples still use indices up to six. An exhaustive test confirms a collected answer for every one of the 2,401 permitted exponent pairs. Bounds are project choices and do not alter curriculum requirements.

## Verification

All 174 Node tests pass locally, including 20 new tests. The new independent checks cover 845 rational-base/exponent cases (including undefined zero cases), 2,000 rational monomials, 343 powers of products/quotients and all 2,401 enterable exponent pairs. Oracles use direct BigInt exponentiation and separately implemented rational/vector arithmetic, not the production power helper or parser. Additional cases cover precedence, domains, wrong forms, Unicode ambiguity, unsupported input, exact limits, invalid/future contracts, Chinese feedback and fresh return values.

The normal build, both existing bundle syntax checks and syntax checks for both new modules pass. The generated application, legacy parser, existing marking router, curriculum/prerequisite data and all old snapshots are unchanged. Raw [Node output](index-core-tests.txt) and [hash/check record](index-core-checks.json) identify this candidate. Browser regression evidence, when available, must identify its own CI run and source commit; retained historical reports must not be treated as new index-entry integration evidence.

Next: author IX01–IX04 and IX-L1–IX-L3, coordinate readiness changes, then explicitly integrate the new contracts with original-entry previews, bilingual feedback, retained drafts, sessions, backups, student/key papers and both bundles before exposing free-entry questions. Default route exclusion must be generalised before binary/enrichment families are available. Independent mathematics/Chinese/classroom review and actual PDF/physical-print/native-accessibility checks remain pending.
