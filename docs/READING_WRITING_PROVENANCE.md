# Reading and Writing questions: provenance and review (2026-12-04)

## Source

1,400 questions drafted with Codex for Scoreleap (ids RW-0001 to RW-1400) from 342 original scenario families: short literary and everyday scenes, fictional two-group trials, fictional archive puzzles and quantitative records. All passages, people, trials and data are invented. The reviewed bank is `tools/reading-writing/questions.json`; `node tools/build-rw-questions.mjs` builds `app/questions-rw.js` from it.

Domains match the SAT specification: Information and Ideas 360, Craft and Structure 380, Expression of Ideas 300, Standard English Conventions 360.

## Originality

All 1,400 were compared with 794 official College Board Question Bank Reading and Writing items (public export, the same source used for the math check). No passage shares more than one five-word phrase with any official item, and the highest overall similarity (0.42, word-weighted cosine) is an invented embroidery trial against an official blanket-art passage that share only sewing vocabulary. No passage quotes a real author, so nothing needs a license. Bluebook practice-test PDFs and Khan Academy items were not compared (same limit as the math check).

## Answer keys

72 items were solved blind (48 stratified across every skill plus 24 from the harder literary and archive families); every key matched. A script recomputed every count-difference and percentage-point table item; all were correct.

## Editorial fixes before release

The drafts had answer patterns a student could learn without reading. 530 items were changed; no passage, key or answer position changed.

- Central Ideas (70): the recurring “The passage explains how the meaning of … changed over several generations” choice was replaced with a passage-specific wrong reading.
- Text Structure, scene items (70): the key always began “It supplies a concrete detail…” and the wrong choices used fixed frames, including “…historical origin of…”. All four choices now share one frame, and a new passage-specific wrong reading was added.
- Text Structure, competing-explanation items (25): the three question types now share the same four function choices, so each function is right in some items and wrong in others.
- Inferences, trial items (70): the key always began “For this task under the conditions studied…”. Keys now rotate among three phrasings, and the wrong choices include the reversed result in the same phrasing.
- Inferences (75 more): constant throwaway choices replaced with item-specific wrong uses or conclusions.
- Cross-Text Connections (95): the three choices reused in all 70 trial items now come from the other response types, which are right in other items; archive items got two item-specific wrong readings each.
- Rhetorical Synthesis (125): the key always began “Among equal-sized groups…”; keys now rotate phrasings and the swapped-numbers choice uses the same phrasing. Constant “Both methods serve…” and “The sources have led…” choices replaced.
- Skill names unified (“Rhetorical synthesis”, “Words in context”).

After the fixes, no answer-choice opening of four words is used only for keys in any skill, and “pick the longest choice” now works 9–32% of the time in every skill except Rhetorical Synthesis (it was 83% for Inferences and 93% for Text Structure). Rhetorical Synthesis is at 50%, mostly because the key and its swapped-numbers twin are the same length; the archive notes items still have longer keys.

## Known limits

- Easier than the real test. The median passage is 32 words (the SAT's are mostly 60–150) and most items come from repeating patterns. Good for skill drills; not a score predictor.
- Difficulty labels are by item family (scene drills foundation, trials medium, archive and competing-explanation items advanced), not calibrated with students.
- Grammar items within a family reuse the same four choices.
- Timed Reading and Writing modules (added 2026-12-04) draw from this bank, so they are labeled practice tests with no predicted score until longer, harder passages are added.
