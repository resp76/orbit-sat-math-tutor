# SAT-length Reading and Writing questions

Harder, original questions written for the timed Reading and Writing practice tests. Each has its own passage of roughly 25–150 words, like the digital SAT.

Source format (one question per block, blocks separated by a line with `---`):

```
skill: Words in Context
P: passage text (may run over several lines; "Text 1"/"Text 2" labels, "• " notes, "a | b" table rows and ____ blanks work as in the main bank)
Q: question
A: choice
B: choice
C: choice
D: choice
K: letter of the answer
E: explanation
```

`node tools/build-rw-questions.mjs` reads every `batch-*.txt` file here, numbers the questions RW-1401 onward in file order, and adds them to `app/questions-rw.js`. Append new questions at the end of the last batch so earlier ids never change.
