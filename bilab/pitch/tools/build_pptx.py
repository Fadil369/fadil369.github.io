#!/usr/bin/env python3
"""Build BILab-Deck-EN.pptx / BILab-Deck-AR.pptx from the deck data in index.html.
Usage: python3 bilab/pitch/tools/build_pptx.py   (run from repo root)
"""
import json, re, html, sys, os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

HERE = os.path.dirname(os.path.abspath(__file__))
PITCH = os.path.dirname(HERE)
SRC = os.path.join(PITCH, "index.html")

INK = RGBColor(0xF3, 0xF6, 0xF4)
DIM = RGBColor(0xB9, 0xBD, 0xBA)
MINT = RGBColor(0x8A, 0xFF, 0xC9)
BG = RGBColor(0x00, 0x00, 0x00)


def clean(s):
    if not s:
        return ""
    s = re.sub(r"<br\s*/?>", "\n", str(s))
    s = re.sub(r"<[^>]+>", "", s)
    return html.unescape(s).strip()


def load_deck():
    src = open(SRC, encoding="utf-8").read()
    m = re.search(r'<script id="deck-data">\s*const DECK = (\{.*?\});\s*</script>', src, re.S)
    return json.loads(m.group(1))


def add_par(tf, text, size, color=INK, bold=False, first=False, space_after=4, font=None):
    p = tf.paragraphs[0] if first else tf.add_paragraph()
    run = p.add_run()
    run.text = text
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    if font:
        run.font.name = font
    p.space_after = Pt(space_after)
    return p


def build(lang, deck, out):
    d = deck[lang]
    rtl = lang == "ar"
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]
    arfont = "Noto Kufi Arabic" if rtl else None

    for s in d["slides"]:
        sl = prs.slides.add_slide(blank)
        bg = sl.background.fill
        bg.solid()
        bg.fore_color.rgb = BG

        tb = sl.shapes.add_textbox(Inches(0.7), Inches(0.45), Inches(11.9), Inches(6.6))
        tf = tb.text_frame
        tf.word_wrap = True

        if s.get("sec"):
            add_par(tf, clean(s["sec"]).upper(), 10, DIM, first=True, space_after=10, font=arfont)
            first = False
        else:
            first = True

        title = clean(s.get("title") or s.get("say") or "")
        if title:
            p = add_par(tf, title.replace("\n", " "), 30, INK, bold=True, first=first, space_after=10, font=arfont)
            first = False

        lead = clean(s.get("lead") or "")
        if lead:
            add_par(tf, lead, 14, DIM, first=first, space_after=10, font=arfont)
            first = False

        for it in (s.get("items") or []):
            if isinstance(it, dict):
                head = clean(it.get("t") or it.get("k") or "")
                body = clean(it.get("d") or "")
                line = head + ((" — " + body) if body else "")
                add_par(tf, "• " + line, 12.5, INK, bold=False, first=first, space_after=6, font=arfont)
                first = False
        for st in (s.get("stats") or []):
            if isinstance(st, dict):
                add_par(tf, f"{clean(st.get('v',''))}  {clean(st.get('l',''))}  {clean(st.get('n',''))}".strip(),
                        13, MINT, bold=True, first=first, space_after=5, font=arfont)
                first = False
        for fc in (s.get("facts") or []):
            if isinstance(fc, dict):
                add_par(tf, f"• {clean(fc.get('t',''))} — {clean(fc.get('d',''))}", 12.5, INK,
                        first=first, space_after=5, font=arfont)
                first = False
        if s.get("solve"):
            sv = s["solve"]
            add_par(tf, clean(sv.get("k", "")).upper(), 10, MINT, first=first, space_after=3, font=arfont)
            first = False
            add_par(tf, clean(sv.get("d", "")), 12.5, INK, first=first, space_after=6, font=arfont)
            first = False
        for c in (s.get("chips") or []):
            add_par(tf, "· " + clean(c), 10.5, DIM, first=first, space_after=2, font=arfont)
            first = False
        if s.get("src"):
            add_par(tf, clean(s["src"]), 11, DIM, first=first, space_after=4, font=arfont)
            first = False
        if s.get("foot"):
            add_par(tf, clean(s["foot"]), 9, DIM, first=first, space_after=2, font=arfont)
            first = False

        if rtl:
            for p in tf.paragraphs:
                p.alignment = PP_ALIGN.RIGHT

        # page number
        nb = sl.shapes.add_textbox(Inches(11.9), Inches(7.0), Inches(0.9), Inches(0.3))
        ntf = nb.text_frame
        pr = ntf.paragraphs[0]
        r = pr.add_run(); r.text = f"{d['slides'].index(s)+1:02d}/{len(d['slides']):02d}"
        r.font.size = Pt(8); r.font.color.rgb = DIM
        pr.alignment = PP_ALIGN.RIGHT

    prs.save(out)
    print("wrote", out, "slides:", len(prs.slides))


if __name__ == "__main__":
    deck = load_deck()
    build("en", deck, os.path.join(PITCH, "BILab-Deck-EN.pptx"))
    build("ar", deck, os.path.join(PITCH, "BILab-Deck-AR.pptx"))
