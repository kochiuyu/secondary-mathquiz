# Exact linear-inequality core - version 1

Standalone implementation of step 1 in the [Unit 14 brief](../../planning/topics/inequalities.md), 29 November 2026 (Hong Kong).

`src/math/inequalities.mjs` implements a bounded affine parser, exact real-ray comparison, structural solved-form checks and English/Traditional Chinese feedback. It is not yet connected to shared marking, question generation, answer entry, saved learner records or portable/QA bundles. The current application remains v0.16.0 with 65 curriculum families and 32 bilingual lessons; all 237 objective coverage records remain planned.

## API and contract

```js
import {
  parseLinearInequality,
  linearInequalitiesEquivalent,
  markInequality
} from './src/math/inequalities.mjs';

const contract = {
  type: 'linear-inequality', version: 1,
  variable: 'x', domain: 'real',
  relation: '>=', boundary: { n: '-3', d: '1' },
  form: 'solved'
};

markInequality(contract, 'x >= -3');       // correct
markInequality(contract, '-3 <= (x)');     // correct
markInequality(contract, '-2x+1 <= 7');    // wrong-form: same allowed values
markInequality(contract, 'x > -3');        // incorrect: boundary excluded
markInequality(contract, 'x <= -3');       // incorrect: different direction
markInequality(contract, 'x >= -2.999');   // incorrect: different exact boundary
markInequality(contract, '1 < x < 3');     // unsupported
markInequality(contract, 'x >= -3', 'zh'); // feedback language is en or zh
```

The required own fields are `type`, `version`, `variable`, `domain`, `relation` and `boundary`; `form` is the only optional field. Version 1 supports x over the real numbers and `<`, `<=`, `>` or `>=`. Boundary n/d must be canonical reduced integer strings with a positive denominator: no leading plus, leading zeros, -0, numeric JSON values, extra fields or unreduced fractions. Q's magnitude bound applies. Unknown versions/domains/forms are unsupported. This is a new opt-in contract; the legacy scalar/expression/finite-set/surd/choice/manual contracts are untouched.

Omitting `form` permits any supported affine comparison with the same allowed real values. `form: 'solved'` additionally requires x alone on one side and a number/finite decimal or signed-integer fraction on the other. Harmless parentheses/unary plus and reversed sides are accepted. Fractions need not already be reduced in learner input. Arithmetic such as `x < 1+2` can be equivalent to `x < 3` while still needing the requested final form. A finite decimal is compared as an exact rational, never with a tolerance.

## Parser and mathematical meaning

`parseLinearInequality('-2x+1 <= 7')` returns `{kind:'ray', relation:'>=', boundary: Q(-3)}`. The returned Q belongs to the caller; the parser has no shared mutable value cache. Convert its n/d BigInts to strings when creating a JSON contract. Do not JSON-stringify a raw Q as a persisted contract.

Supported arithmetic uses rational literals, x, addition/subtraction, brackets, multiplication by known constants and division by known nonzero constants. Implicit products such as `2x`, `2(x+1)` and `(1/2)x` are supported. A form such as `x(2)` means multiplication, not a function call. Both sides may contain affine expressions. Variable products/denominators, powers, roots, other variables, function names, interval notation and compound/chained comparisons are unsupported. Expressions such as `(x-x)*x` or `x/(x-x+1)` remain outside the syntactic scope even if cancellation would produce a simpler expression.

Canonicalisation subtracts the sides, calculates the exact rational boundary and reverses the relation only when the net coefficient is negative. Direction, strictness and boundary all participate in equality. `linearInequalitiesEquivalent` compares those canonical results; it does not sample candidate values.

Zero net coefficients are detected before division. The parser returns `{kind:'all'}` or `{kind:'empty'}` as an internal mathematical outcome, and the equivalence helper can compare such outcomes. The version-1 marking contract accepts only a proper ray: an all/empty result receives unsupported feedback. This internal detection does not introduce a new all/no-solution learner task.

Real and integer domains must remain distinct: `x < 3` and `x <= 2` are different real rays. Future integer-count contexts use their declared final-count contract until a separate discrete-inequality representation is specified.

## Limits and feedback

- At most 160 characters before and after normalisation, 80 tokens and combined parenthesis/unary depth 12.
- Numeric literals contain at most 12 digits. Intermediate rationals retain Q's numerator-magnitude/denominator limit of 10^60. Future authoring must keep final boundaries within the brief's much smaller readable bounds.
- Unicode relation/minus/fullwidth notation is normalised. Superscript/subscript digits are rejected before NFKC can silently turn an exponent such as 2² into 22.
- Learner input must be a string. It is parsed as data; no eval, code execution or object-to-string coercion is used.
- Statuses are correct, incorrect, wrong-form, empty, invalid or unsupported. Feedback distinguishes a different boundary, direction or endpoint inclusion. No scalar/floating-point fallback is used.

The module returns a result without modifying an answer or learner record. Draft retention, attempt filtering, review invalidation, preview rendering, shared-marker dispatch and snapshot/bundle integration still belong to the later integration step.

## Verification

The 14 focused tests cover 2,400 comparisons checked by an independent rational cross-product oracle and 1,200 independently constructed equivalent transformations, all four relations, sign reversal, solved form, exact decimal near misses, boundaries beyond floating precision, zero cases, Unicode, malformed/future contracts and resource limits. They also check caller-owned results, frozen input contracts and bilingual feedback. The independent oracle does not call Q or the production solver.

All 135 Node tests (121 existing plus 14 new), both existing bundle syntax checks and the new module syntax check pass. Output: inequality-core-tests.txt. [CI run 46281123063](https://github.com/kochiuyu/secondary-mathquiz/actions/runs/46281123063) also passed all 45 existing browser workflows and four worksheet HTML pages with the application identity unchanged. See inequality-core-checks.json and inequality-core-ci-provenance.json. The inherited browser/worksheet workflow verifies the existing application; it does not establish browser or UI integration of this standalone module. Historical construction reports remain intact. Module SHA-256: `1becac338f69b53ea807b1180e78a599a5f4d4ed4d6bcbe852d1042c1de29ed7`.

The next implementation step is the coordinated site-authored readiness update and LI01-LI04 with LI-L1/LI-L2. Do not expose LI05/LI06 until the new answer contract is connected through shared marking, entry, sessions/backups, papers and all builds. Independent mathematics/Traditional Chinese/classroom review and actual PDF/physical-print/accessibility observations remain separate pending work.
