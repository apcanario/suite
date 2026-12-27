# fnt in the suite

A typeface from sliders, on the real engine of fnt (`apps/fnt/`, commit in `apps/lock.json`). The mirror is `src/mirrors/fnt.ts` with its parts in `src/mirrors/fnt/`.

| File | What |
|---|---|
| `fnt.ts` | what it says to the wrapper |
| `controls.ts` | every control of the table in `start/strip/SPEC.md`, section 10 |
| `setting.ts` | the setting as plain data: the numbers that a person sees, the name in a file, Shuffle |
| `bench.ts` | the letters on their sheet, and the font file. It draws in the worker |

## What to know
- **The letters come from `place` of the engine**, the file from `fontFile`. The mirror only decides where a letter stands.
- **Coarse and exact:** while a finger moves, the engine draws in its own quick way (`fast`); when it rests, in full.
- **The size stays while a slider moves.** It is found with the letters of the start, with 14 % of room; only letters that need more make it smaller. So Width is seen as width.
- **A slider has 101 places**, 0 to 100, as the strip has whole numbers. The real app can stand between two of them. The place of the start gives the exact start.
- **Works when ...:** Serif thickness and Serif curve change no letter without serifs, End cut none past Smooth, the boxes none with serifs. They are closed then, and say why.
- **Shape** is a list: None, then the styles of the engine (`SHAPES`), so a later one comes in by itself with its name and its drawings (`docs/fnt-shape.png`). **Intensity** says how far the letters go to the style. It is there while Shape has a style.
- **What rests with a style in fnt rests here** (`resting` of the engine): it leaves the strip, and in Advanced it says "Rests with Pen". Weight says when a style is at its thickest or thinnest.
- **Old work:** `letters` in the work says for which letters its numbers are. Work without it is of letters 10c, and goes once through the two conversions of fnt (`since10c`, `rounded`). A Shape over 50 stays as a number: no control moves it, as in fnt. Marks for other letters are dropped, as in fnt. When fnt changes the meaning of a number again, `readSetting` needs that conversion too: no test can see it by itself.
- **The form of g** changes only when a person chooses it (`docs/one-g.png`), at Letter g or with Start from: Book, High contrast and Slab have two storeys. The engine up to letters 10f has "nobody chose" (`g: null`), and its g then follows Serifs. So `doors/fnt.ts` gives the start and the tests with a number, and `gThen` in `setting.ts` writes into old work the form that it showed: the same rule as `gThen` of fnt pull request 37, written here because the fnt of the lock does not have it. From Intensity 50 on a drawn style has its own g; that of Pen has two storeys.
- **`whole`**, the mark of a kept g. Up to letters 10f the g of ten styles was the whole drawing from Intensity 50 on, when Serifs still stood at 35 or more after the style had made them smaller (70 on the slider at Intensity 50); from 10g on (fnt pull request 37) it grows to the style like the others. So work of letters 10d to 10f gets the mark when it is read, by the rule of the engine (`wholeThen`). An engine before 10g does not have the rule and needs no mark: `doors/fnt.ts` then says no. The mark stays with every setting but another Shape, comes back with the same Shape, and is a part of the name of the file. It covers only what 10g changed: letters 10f have another drawing of the g with two storeys, and kept fonts get that one.
- **The drawings** of the styles, 0.6 MB, are in the one bundle (`doors/fnt.ts`), because the worker runs that same file.
- **Shuffle** is new. It leaves the form of g as it is. It has the numbers of the base letter and Round, not yet the drawn styles. It takes only settings inside the limits where the tests of fnt promise that every letter is right (`inside9`).
- **The sheet** is new: eight colours, by Shuffle or in the menu. It is no part of the font. Paper and Night are the light and the dark page of the real app.
- **The file** has the name that the real app gives: `Letter Mine 1` or `Letter Test 1`, and a code of the setting. So the bytes are the same.
- **Into rstr** the font goes as "My letters". The name stays, so the poster keeps its design when the letters change. When a person comes back to rstr, the wrapper makes the font again if the work in fnt is another one (`ties` in `src/shell/store.ts`).

## Words that are placeholders, not approved
All words of the suite are drafts (`words.md`). Those of the decorative group are less than that: they only hold the place.

| Where | Words |
|---|---|
| Tabs | Decorative, One letter |
| The boxes | Change capitals; Closed tops, A slash through, Raised on a line, Notched stem, Feet, Bars, no stem, Dot inside, Arches, One cut, Filled; Plain and changed in one word |
| One letter | Letter to change, Form of A, Plain, No bar, Low bar, Bent bar, Dot, Arch, Cut, Filled, Bars, On a line, Feet, Second stroke, Slash, Diamond, Six sides, Notch, Closed; All plain |
| Lines | Works when Serifs is 0; Set serifs to 0; Small letters give the plain ones, capitals the changed ones; stays plain; No changed letter is in your text; What is grey does not fit this weight and width; Cut needs an a with one storey; Rests while plain and changed letters stand in one word |

New drafts outside that group: Shuffle, Even, Circles, Book, Narrow, High contrast, Slab (the six tests), the names of the colours, "Rough Paper", "My letters".

## Tests
- `src/mirrors/fnt/setting.test.ts`: the numbers, reading, the boxes, 300 times Shuffle, the lines, the styles, what rests, and old work beside the conversion of fnt.
- `src/mirrors/fnt/whole.test.ts`: the mark `whole`, with the rule of fnt written out for an engine that does not have it yet.
- `tests/page/fnt.mjs`: 24 settings and more than 36 of Shape (each style, on the way, old work) beside the page of the real app of the same commit, the same bytes in the file and the same letters on the screen; every control changes the letters; the strip while the bench works; the way into rstr by touch.

## Not there, or not seen
- Not seen on a real phone, in Safari or in Firefox.
- If "My letters" is deleted in rstr and fnt changes after that, it comes back into the list of rstr. No poster takes it by itself.
