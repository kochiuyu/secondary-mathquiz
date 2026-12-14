# S1 measures of central tendency

Four English and Traditional Chinese lessons cover the three Unit 30 objectives assigned to S1 in the project's suggested route. All example records are fictional. [Year routes](../../site/curriculum/routes.json)

| Lesson | Practice | What pupils do | Objectives |
| --- | --- | --- | --- |
| The mean as a fair share | CT01–CT02, CT09 | Calculate an exact mean, including zero and signed observations. Recover a missing entry using the mean and the number of records. Read the key of a stem-and-leaf diagram or the frequencies of exact waiting times to calculate the mean. | JS30.1, JS30.2 |
| Locate the median | CT03–CT04, CT10 | Order an odd or even list and locate its middle. In an ungrouped frequency table, count the positions occupied by each exact value. Try all the permitted missing waits against a reported median. | JS30.1, JS30.2 |
| Read a mode or a modal class | CT05–CT06 | Give all tied modes or report no mode. Interpret what a reported modal interval tells a reader about the individual observations. | JS30.1, JS30.2 |
| Which average supports the claim? | CT07–CT08, CT11 | Choose a measure for a stated purpose. Use actual counts or ordered positions to evaluate claims about delays, popular sizes and majorities. Construct a second sample with the same mean and a different median. | JS30.4 |

Open `#central-tendency` from the S1 catalogue. Each lesson opens its own practice, independent check and worksheet. The topic check draws one question from each of the eleven sets. Each lesson worksheet includes one question per type taught in that lesson. Numeric questions accept exact fractions and decimals. Modes can be entered in any order. The No mode control records an explicit answer, so an unfilled response and a mode of zero remain distinct. Written reasoning is reviewed separately.

In the second lesson, pupils can insert a fifth wait alongside 2, 4, 7 and 9 minutes. Trying 3 and 4 gives the same middle value of 4. Trying 5 moves the median to 5. The activity highlights the third position after each change.

The fourth lesson starts from five waits of 2, 3, 4, 4 and 7 minutes. Changing the final wait to 37 raises the mean from 4 to 10 while the median stays at 4. Changing it to 1 moves the median to 3. Changing it to 3 produces two modes. The activity keeps the original record visible alongside the new summary.

In the sample worksheet, seven leaves represent waits of 2.0, 2.1, 2.1, 3.3, 3.4, 3.9 and 4.2 minutes. The total is 21 minutes and the mean is 3 minutes. Another question gives four waits of 8, 5, 4 and 9 minutes. Of the candidate times from 3 through 10, exactly 8, 9 and 10 keep the median at 8 minutes. In the final question the first group is 3, 0, 6, 3. A pupil can give 2, 2, 3, 5 (median 2.5) or 1, 3, 4, 4 (median 3.5). Both groups have mean 3. The checker accepts any four permitted whole-minute waits satisfying the conditions, in any order. A teacher can review the written explanation separately.

Print the four A4 PDFs (pupil sheets and worked keys) in English and Traditional Chinese with `node tools/proof-central-tendency.mjs <output-directory>` from `site/` with `MATHQUIZ_CHROME` set to the print browser. The command checks the extracted text, numbering and physical page sizes of each PDF.

The worksheet key fills the missing observation, marks the middle positions in sorted lists, and shows the position ranges in ungrouped frequency tables. Modal-class questions supply the reported interval. The later route covers grouped calculations and weighted means in S2 and transformations of every observation in S3.

## Curriculum sources

The Education Bureau lists the definitions and limitations, calculations on ungrouped data, and applications and misuses in daily life under JS30.1, JS30.2 and JS30.4. All three are Foundation objectives. [English, printed pp. 40–41](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/jsmc2017_e.pdf#page=43) · [繁體中文，印刷第 33 頁](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/jsmc2017_tc.pdf#page=36)

The explanatory notes encourage changing a data set to explore the measures. They ask pupils to evaluate survey claims, including the influence of extreme observations and how little a modal value or interval may reveal when frequencies are close. [English, printed pp. 72–73](https://www.edb.gov.hk/attachment/en/curriculum-development/kla/ma/curr/EN_KS3_e.pdf#page=77) · [繁體中文，印刷第 61–62 頁](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/ma/curr/EN_KS3_tc.pdf#page=65)

For the next year, see [S2 grouped data and weighted means](grouped.md). Its lessons, skills and practice selections are separate from this S1 route.

The next topic in the S1 review sequence is [Unit 32, Inquiry and investigation](inquiry.md), shared across the junior secondary years.
