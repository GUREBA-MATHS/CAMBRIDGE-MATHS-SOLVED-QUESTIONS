# Cambridge Solved Questions

Every Cambridge **IGCSE Mathematics 0580** and **AS & A Level Mathematics 9709**
past-paper question from 269 papers, solved step by step, with a button on each
question that opens the exact second it is solved on video.

**Live site:** https://gureba-maths.github.io/cambridge-solutions/

| | |
|---|---|
| Solved questions | 8,485 |
| Topic books | 25 |
| Past papers | 269 |
| Vector diagrams | 9,778 |
| Video solutions | 266 |

## How it is organised

Questions follow the Cambridge syllabus structure, not paper order.

- **IGCSE 0580** — Core and Extended kept separate, 10 topics each
- **AS & A Level 9709** — Pure Mathematics 1, Pure Mathematics 2 & 3,
  Mechanics, Probability & Statistics 1, Probability & Statistics 2

Each question card carries its paper reference, the question text, the diagram,
a step-by-step solution hidden behind a button, and a link to the video solution.
Scheduled videos show their release date and open by themselves once it passes.

## Structure

```
index.html        book list
book.html         one book, loaded from ?b=<slug>
app.js            rendering: KaTeX, diagrams, solution toggle, search
style.css
data/books.json   the 25 books
data/<slug>.json  one file per book
```

Static files only — no build step, no server. Maths is typeset with
[KaTeX](https://katex.org/) in the browser.

## Credits

Solutions, diagrams and video by **Umut Kalaycı** — [Digital HOD](https://www.youtube.com/@DigitalHOD),
published under **Gureba Yayınları**.

Question texts are © Cambridge Assessment International Education and are
reproduced here for study purposes. Cambridge is not affiliated with this
project and has not endorsed it.
