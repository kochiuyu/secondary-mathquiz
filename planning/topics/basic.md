# Basic computation — author-draft scope

Source check on 4 December 2026 (Hong Kong). [EDB English explanatory notes, Unit 1](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/EN_KS3_e.pdf), PDF pages 6–8 (printed 1–3), and [Traditional Chinese notes](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/EN_KS3_tc.pdf), PDF pages 5–6 (printed 1–2). The 2017 supplement sets out all six objectives on PDF pages 6–8 (printed 3–5). [English learning content](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/jsmc2017_e.pdf) · [Traditional Chinese learning content](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/jsmc2017_tc.pdf).

| Objective | Official classification | Bounded implementation |
| --- | --- | --- |
| JS-1-1 | Foundation | BC01: apply divisibility tests for 4, 6, 8, 9, including failures; explain the application, without requiring a proof of the general rule. |
| JS-1-2 | Foundation | BC02: evaluate powers and recover the positive exponent from a given base/value. Positive integer bases 1–6; exponents 1–4. Reverse tasks exclude base 1 to ensure uniqueness. No laws of indices. |
| JS-1-3 | Foundation | BC03 and BC09. Recognise a complete prime factorisation and write one from scratch. Collect repeated primes as powers. Any factor order is valid. Written tasks include primes, prime powers and products of different primes. The number 1 is neither prime nor composite. |
| JS-1-4 | Foundation | BC04/05 use prime factorisation and BC10/11 use short division. Find the GCD and LCM of two or three positive integers, including 1, repeated and coprime inputs. For the GCD, divide every column. For the LCM, divide at least two columns, carry the others, and include the bottom row in the final product. |
| JS-1-5 | Foundation | BC06: nested positive-integer calculations with inner/outer brackets and a nonzero divisor. Parentheses and square brackets are sampled; braces are explained as another grouping notation. |
| JS-1-6 | Foundation | BC07/08: four-operand mixed fractions and terminating decimals; denominators may exceed 12. Exact rational answers, equivalent final fractions and decimals; no rounding tolerance. |

These authoring bounds choose manageable practice examples; they do not redefine the official objectives. The notes permit two or more inputs for GCD/LCM, mixed operations with more than three operands and denominators above 12. Divisibility by 6 requires both 2 and 3; the analogous claim for 2 and 4 versus 8 fails. Avoid excessively complicated arithmetic. General surds, index laws and simultaneous equations remain separate work.

Four bilingual lessons connect divisibility and powers, prime-factor comparisons, written prime products and short division, and exact mixed calculations. Each includes explanations, worked models, guided practice, a separate check and a printable worksheet. The short-division activity compares the effect of starting with 2 or 3 when finding the LCM of 12, 18 and 20. The factor-tree lesson figure has a matching text alternative. Question diagrams display givens rather than a requested answer. MathML displays positive exponents and an unknown exponent; the bounded expression-input parser still rejects degree-three polynomial input.

BC09 checks both the value and the prime-power form. BC01, BC03, BC04, BC05, BC10 and BC11 collect written reasons for human review. The short-division keys accept alternative valid orders of prime divisors. Other written calculation methods require paper review. A numerical score does not verify those methods. Exposure records include fixed and generated lesson examples; reordering GCD/LCM inputs is not fresh. This is retained-model freshness, not universal semantic novelty.

Arithmetic checks sample 2,400 original variants and 1,200 written prime-product and short-division variants. Archived eight-question papers remain regression fixtures. Additional checks cover exact near misses, three-input boundaries, MathML, snapshots, bilingual lessons, review invalidation, session and paper wiring, and bundled/module parity. The pull-request workflow prints and checks a full eleven-question A4 pupil paper and key in each language with six lines of working space on pupil sheets. It publishes all four PDFs as the `basic-computation-pdfs` artifact. Physical copies, independent maths and Traditional Chinese review and pupil trials remain pending. All 237 coverage records retain `planned` status.

## Classroom trial A

This suggested 15-minute trial focuses on writing a prime factorisation and using short division for a greatest common divisor and a least common multiple (JS-1-3 and JS-1-4). Use one language per pupil. Print the two pupil pages single-sided and hand out the second after collecting the first. The teacher copy has the worked key on page 1 and a blank observation record on page 2.

| Language | Pupil pages | Teacher guide and record |
| --- | --- | --- |
| English | [Prime factors and short division](../../site/samples/basic-trial/en-pupil.html) | [Running the short-division trial](../../site/samples/basic-trial/en-teacher.html) |
| 繁體中文 | [質因數與短除法](../../site/samples/basic-trial/zh-pupil.html) | [短除法課堂試做指引](../../site/samples/basic-trial/zh-teacher.html) |

Trial questions 1–3 reproduce questions 9–11 from the fixed eleven-question Unit 1 worksheet. The three original questions allow five marks. The new, unscored example changes 15, 10, 6 to 15, 10, 14. Pupils decide whether the row 3, 1, 7 allows them to stop and show how the whole record gives the LCM. The observation sheet distinguishes an independent answer from one elicited by a prompt and provides space for pupils' wording, independent maths and language findings, and a physical print check.

The four two-page PDFs are in the `basic-computation-classroom-trial` artifact of the pull-request checks. To recreate them from the checkout, set `MATHQUIZ_CHROME` to the print browser and run `node tools/proof-basic-trial.mjs <output-directory>` from `site` with Poppler on the path. The supplied HTML also prints directly with its adjacent stylesheet. Record real observations before changing a classroom or independent-review status.
