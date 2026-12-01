# Scientific notation and scale: v0.21.0

Foundation objective JS-10-4. The existing [Unit 10 source and language notes](../../planning/topics/indices.md) distinguish scientific notation from non-foundation binary and optional hexadecimal. The [EDB explanatory notes](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/EN_KS3_e.pdf), printed page 24, describe concise notation for very large and very small positive numbers in scientific and technical contexts.

- IX05: split coefficient/exponent fields with a single-line option; stable raw string survives reload and language switches. Accept explicit multiplication by a power of ten, not E notation. Boundary: coefficient at least 1 and less than 10.
- IX06: ordinary-decimal form, with internal and trailing zeros and positive, negative and zero exponents. An equal scientific answer receives requested-form feedback, not an incorrect-value diagnosis.
- IX07: compare fictional lengths in the same unit. Both different and equal exponent cases are included. Learner explanations are optional manual evidence, not automatically judged.
- IX-L4: bilingual examples, place-value table, exact scale comparison, and separate practice and independent-check actions. No rounding or significant-figures requirement.

The checker uses integer coefficients and powers of ten internally. Syntax and unsupported notation do not create submitted attempts. Saved attempts, mark contracts, backup and worksheet versions retain the existing formats. The published build and hosted results are verified separately; this record does not claim physical print or independent curriculum review.
