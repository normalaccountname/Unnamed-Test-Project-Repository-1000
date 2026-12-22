#!/usr/bin/env python3
"""
Build data/sentences.json: short example sentences with English translations for HSK words.

Source: Tatoeba (https://tatoeba.org), sentences released under CC BY 2.0 FR. Needs about 110 MB of
downloads the first time (cached in tools/tatoeba_cache/) and the `jieba` package:

    pip install jieba
    python tools/build_sentences.py            # run from the repo root, after data/dictionary.json exists

For every HSK word it keeps up to 2 sentences: short, in simplified Chinese, and as easy as
possible (few words harder than the target word). Output: {"学习": [["我每天学习。", "I study every day."], ...]}
Use --dir PATH to read cmn_sentences.tsv.bz2, eng_sentences.tsv.bz2 and links.tar.bz2 from a folder instead of downloading.
"""
import argparse, bz2, collections, io, json, os, re, sys, tarfile, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://downloads.tatoeba.org/exports/"
FILES = {"cmn_sentences.tsv.bz2": BASE + "per_language/cmn/cmn_sentences.tsv.bz2",
         "eng_sentences.tsv.bz2": BASE + "per_language/eng/eng_sentences.tsv.bz2",
         "links.tar.bz2": BASE + "links.tar.bz2"}
PER_WORD = 2
ZH = re.compile(r"[\u4e00-\u9fff]")


def fetch_all(folder):
    os.makedirs(folder, exist_ok=True)
    for name, url in FILES.items():
        path = os.path.join(folder, name)
        if os.path.exists(path):
            continue
        print("Downloading", name, "...")
        req = urllib.request.Request(url, headers={"User-Agent": "chinese-reader-build/1.0"})
        with urllib.request.urlopen(req, timeout=120) as r, open(path + ".part", "wb") as f:
            while True:
                chunk = r.read(1 << 20)
                if not chunk:
                    break
                f.write(chunk)
        os.rename(path + ".part", path)
    return folder


def read_sentences(path):
    out = {}
    with bz2.open(path, "rt", encoding="utf-8") as f:
        for line in f:
            p = line.rstrip("\n").split("\t")
            if len(p) >= 3:
                out[p[0]] = p[2]
    return out


def read_links(path, cmn, eng):
    pairs = {}
    with tarfile.open(path, "r:bz2") as t:
        member = next(m for m in t.getmembers() if m.name.endswith("links.csv"))
        for raw in io.TextIOWrapper(t.extractfile(member), encoding="utf-8"):
            a, _, b = raw.rstrip("\n").partition("\t")
            if a in cmn and b in eng:
                en = eng[b]
                if a not in pairs or len(en) < len(pairs[a]):       # keep the shortest translation
                    pairs[a] = en
    return pairs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dir", default=os.path.join(ROOT, "tools", "tatoeba_cache"))
    ap.add_argument("--offline", action="store_true", help="do not download, only use files already in --dir")
    args = ap.parse_args()
    try:
        import jieba
    except ImportError:
        sys.exit("This script needs jieba. Install it with: pip install jieba")
    jieba.setLogLevel(60)

    dpath = os.path.join(ROOT, "data", "dictionary.json")
    if not os.path.exists(dpath):
        sys.exit("data/dictionary.json not found. Run tools/build_dictionary.py first (or copy the file in).")
    D = json.load(open(dpath, encoding="utf-8"))
    level, simp_chars, trad_only = {}, set(), set()
    for s, entries in D.items():
        hs = [e[3] for e in entries if len(e) > 3 and e[3]]
        if hs:
            level[s] = min(hs)
        if len(s) == 1:
            simp_chars.add(s)
    for s, entries in D.items():
        if len(s) == 1:
            for e in entries:
                if e[0] and len(e[0]) == 1 and e[0] != s and e[0] not in simp_chars:
                    trad_only.add(e[0])
    print("HSK words:", len(level), "| traditional-only characters:", len(trad_only))

    folder = args.dir if args.offline else fetch_all(args.dir)
    cmn = read_sentences(os.path.join(folder, "cmn_sentences.tsv.bz2"))
    eng = read_sentences(os.path.join(folder, "eng_sentences.tsv.bz2"))
    print("Mandarin sentences:", len(cmn), "| English sentences:", len(eng))
    pairs = read_links(os.path.join(folder, "links.tar.bz2"), cmn, eng)
    print("Mandarin sentences with an English translation:", len(pairs))

    cands = collections.defaultdict(list)
    kept = 0
    for sid, en in pairs.items():
        zh = cmn[sid].strip()
        if not 4 <= len(zh) <= 28 or len(en) > 110 or any(c in trad_only for c in zh) or not zh.endswith(("。", "？", "！", ".", "?", "!")):
            continue
        toks = [t for t in jieba.lcut(zh) if ZH.search(t)]
        if not toks:
            continue
        kept += 1
        for w in set(toks):
            if w not in level:
                continue
            wl = level[w]
            hard = sum(1 for t in toks if t != w and level.get(t, 8) > max(wl, 3))     # words outside the lists count as hard
            cands[w].append((hard * 10 + abs(len(zh) - 12), zh, en))
    out = {}
    for w, lst in cands.items():
        lst.sort()
        seen, picks = set(), []
        for _, zh, en in lst:
            if zh not in seen:
                seen.add(zh)
                picks.append([zh, en])
            if len(picks) >= PER_WORD:
                break
        out[w] = picks
    path = os.path.join(ROOT, "data", "sentences.json")
    json.dump(out, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("Usable sentences:", kept, "| HSK words with an example:", len(out), "of", len(level), "| file: %.1f MB" % (os.path.getsize(path) / 1e6))

    note = os.path.join(ROOT, "data", "NOTICE.txt")
    credit = ("\nExample sentences: Tatoeba (https://tatoeba.org), released under CC BY 2.0 FR\n"
              "(https://creativecommons.org/licenses/by/2.0/fr/). Selected and filtered for HSK learners.\n")
    text = open(note, encoding="utf-8").read() if os.path.exists(note) else ""
    if "Tatoeba" not in text:
        open(note, "a", encoding="utf-8").write(credit)


if __name__ == "__main__":
    main()
