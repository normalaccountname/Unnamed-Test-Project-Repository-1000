# Chinese Reader

A static site: paste Chinese, click words for meanings, save them as flashcards. No build step.

## Files
- `index.html`, `style.css`, `app.js` : the site
- `data/dictionary.json` : dictionary (CC-CEDICT + HSK levels), built by `tools/build_dictionary.py`
- `data/NOTICE.txt` : data credits (keep this file)

## Run it
The site loads `data/dictionary.json`, so it must be served over http. Opening `index.html` by double-click will not work.
- Locally: open a terminal in this folder, run `python -m http.server`, then visit http://localhost:8000
- Online: push the folder to GitHub, then Settings > Pages > Deploy from branch (main, /root)

## Library photos
Tiles show a colour gradient until you add photos. Put JPEGs in an `img/` folder with these names:
`news.jpg`, `technology.jpg`, `business-economy.jpg`, `science-health.jpg`, `culture-lifestyle.jpg`, `sports.jpg`, `my-texts.jpg`.
Use free-to-use photos (Unsplash, Pexels, Pixabay), check each licence, and keep them under about 300 KB each (roughly 1200 px wide).

## Sync between devices (free)
Settings > Sync across devices. Create a GitHub token at https://github.com/settings/tokens/new?scopes=gist (tick only "gist"), paste it into Settings on each device, and press Connect. The site keeps your deck, library, review history and settings in a private Gist named `chinese-reader.json` and merges changes item by item (newest change wins, deletions are remembered). It syncs on load, when you return to the tab, and a few seconds after any change.
The token is stored in that browser only. Disconnect removes it from the device; revoke it in GitHub to cut access completely. A secret Gist is unlisted, not locked, so anyone with its link could read it.

## Flashcards
Scheduling uses FSRS (the FSRS-4.5 formulas with the published default weights). After flipping a card you answer Again, Hard, Good or Easy (keys 1-4); each button shows when the card will come back. Z or the Undo button reverses the last answer. New cards are introduced up to a daily limit (Settings > New cards per day, default 15). Words saved from several texts keep several sentences, and the card rotates through them. Older cards were converted with their current gap as their starting stability, so nothing was reset.

## Practice types
Flashcards (My words and HSK sets) can mix several question types; switch them on or off under "Practice types" on the Flashcards screen. New words are always introduced with a flip card first. Listening: hear the word, pick the meaning. Multiple choice: pick the Chinese word for an English meaning (wrong answers are look-alikes from the same HSK level). Type the pinyin: see the English meaning, optionally the character, and type pinyin with tone marks or tone numbers (xue2xi2); right sounds with wrong tones counts as Hard. Fill in the blank: a sentence with the word hidden, taken from the card's saved sentences or from your own texts. In these types a correct answer counts as Good (you can mark it Easy afterwards) and a wrong one as Again; the FSRS schedule is updated either way. Keys: 1-4 pick an option, Enter for next, Z undo.

## HSK sets
Flashcards > HSK sets: ready-made lists of about 22 words, grouped by HSK 3.0 level (7 means 7-9) and by topic. Topics are guessed from the English meanings, so a few words will look out of place; words that fit no topic go to "Actions & verbs" or "Other words". Progress in the sets is separate from My words (it has its own schedule and never changes your main deck). On a card's back, "Add to my words" copies that word into My words. Reset clears one list's progress only. The sets sync through your Gist like everything else, storing only the words you have practised.

## Audio
Play buttons: reader (word and sentence panels, plus **Listen** for the whole text with speed, pause and sentence highlighting), flashcards (word, sentence, optional autoplay on flip) and Translate. Settings > Audio chooses the engine: Auto (device voice, switching to the online voice if the device stays silent, which happens on some iPhones), Device voice, or Online voice. The online voice uses Google's and Baidu's public text-to-speech addresses, which are unofficial and could stop working, so treat it as a fallback. Audio settings are stored per device.

## Text levels
Each text shows "HSK ≈n" with a coloured bar. It is the lowest HSK 3.0 level (7 means 7-9) that covers about 93% of the words that appear in the HSK lists; names and words outside the lists are shown in grey and not counted. Colours: green = beginner (1-2), blue = intermediate (3-4), orange = upper-intermediate (5-6), purple = advanced (7+). In a category list you can filter by level and sort easiest or hardest first. It is an estimate, best for comparing texts with each other.

## Importing texts
Settings > Import accepts a `.json` file with a `lib` list (like `my-texts.json`). Texts from other publishers are kept out of this public repo on purpose: import them in your browser and they sync through your private Gist.

## Reading texts
The library starts with one sample text in each category (written for this site) plus a tennis text you added. Add more with **+ Paste a text** and pick a category. To extend any article, open it and press **Add full text** or **Edit text**. There is no automatic news fetching.
The **Random Wikipedia article** button fetches one passage from Chinese Wikipedia on request (CC BY-SA 4.0, credited in the reader).

## Update the dictionary
`python tools/build_dictionary.py` downloads the latest CC-CEDICT and rebuilds `data/dictionary.json`.

## Your data
Saved words, review history and settings live in your browser (localStorage). Use Settings > Export deck to back up or move to another device.

## Keys
Library: tiles open category lists; paste a text and pick its category. Read: P pinyin, T traditional, Esc close panels. Dictionary: / focus search. Flashcards: Space flip, 1 Again, 2 Hard, 3 Good, 4 Easy, Z undo, T traditional, S sentence.
