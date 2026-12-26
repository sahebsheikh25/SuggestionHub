"""
Generates 12 clean, professional academic A4 (210 x 297 mm) MICRO SUGGESTION
sample preview PDFs in `public/samples/micro-suggestion/`.

Core editorial philosophy:
- Intelligently condensed study material (e.g. lengthy notes summarized into 4 crisp pages).
- Pure white (#FFFFFF) background with clean navy headings & subtle cyan keyword highlights.
- Comfortable, readable typography (never shrinks font size to force fewer pages).
- Proper headings, subheadings, short paragraphs, bullet points, highlighted definitions/formulas,
  consistent margins, and clear page numbering (Page X of 4).
- Strictly separate from the colorful 8-page Complete Subject Suggestion (₹29) PDFs.
"""

import importlib.util
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, Table, TableStyle

ROOT = Path(__file__).resolve().parent.parent
OUTPUT_DIR = ROOT / "public" / "samples" / "micro-suggestion"

_spec = importlib.util.spec_from_file_location(
    "sample_gen", ROOT / "scripts" / "generate-sample-pdfs.py"
)
_mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_mod)
SUBJECTS = _mod.SUBJECTS
BOOKLET_EXTRA = _mod.BOOKLET_EXTRA

PAGE_W, PAGE_H = A4
MARGIN_X = 15 * mm
CONTENT_W = PAGE_W - 2 * MARGIN_X

# Clean academic white-paper palette
NAVY = colors.HexColor("#0F172A")
NAVY_SOFT = colors.HexColor("#1E293B")
CYAN = colors.HexColor("#0284C7")
CYAN_BG = colors.HexColor("#F0F9FF")
CYAN_BORDER = colors.HexColor("#BAE6FD")
SLATE_TEXT = colors.HexColor("#334155")
SLATE_MUTED = colors.HexColor("#64748B")
SLATE_BG = colors.HexColor("#F8FAFC")
SLATE_BORDER = colors.HexColor("#CBD5E1")
WHITE = colors.white


def esc(text: str) -> str:
    return (
        str(text)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def make_styles() -> dict:
    return {
        "body": ParagraphStyle(
            "body",
            fontName="Helvetica",
            fontSize=9.0,
            leading=13.0,
            textColor=NAVY_SOFT,
        ),
        "small": ParagraphStyle(
            "small",
            fontName="Helvetica",
            fontSize=8.4,
            leading=11.8,
            textColor=SLATE_TEXT,
        ),
        "bold_small": ParagraphStyle(
            "bold_small",
            fontName="Helvetica-Bold",
            fontSize=8.4,
            leading=11.6,
            textColor=NAVY,
        ),
        "q": ParagraphStyle(
            "q",
            fontName="Helvetica-Bold",
            fontSize=9.0,
            leading=12.4,
            textColor=NAVY,
        ),
        "tiny": ParagraphStyle(
            "tiny",
            fontName="Helvetica",
            fontSize=7.7,
            leading=10.5,
            textColor=SLATE_MUTED,
        ),
    }


def draw_para(c: canvas.Canvas, text: str, style: ParagraphStyle, x: float, y: float, w: float) -> float:
    p = Paragraph(text, style)
    _, h = p.wrap(w, PAGE_H)
    p.drawOn(c, x, y - h)
    return y - h


def draw_watermark(c: canvas.Canvas):
    c.saveState()
    c.translate(PAGE_W / 2, PAGE_H / 2)
    c.rotate(34)
    c.setFillColor(colors.Color(0.06, 0.14, 0.28, alpha=0.045))
    c.setFont("Helvetica-Bold", 34)
    c.drawCentredString(0, 10, "MICRO SUGGESTION")
    c.setFont("Helvetica-Bold", 15)
    c.drawCentredString(0, -15, "SAMPLE PREVIEW  •  COMPRESSED NOTES")
    c.restoreState()


def draw_header_footer(c: canvas.Canvas, subj: dict, page_num: int, total: int = 4):
    c.saveState()
    # Clean minimal top rule
    top_y = PAGE_H - 11.5 * mm
    c.setFont("Helvetica-Bold", 7.6)
    c.setFillColor(NAVY)
    c.drawString(MARGIN_X, top_y, f"SuggestionHub  •  Micro Suggestion  |  {subj['paperCode']}")
    c.setFont("Helvetica-Bold", 7.2)
    c.setFillColor(CYAN)
    c.drawRightString(PAGE_W - MARGIN_X, top_y, "SAMPLE PREVIEW  •  FREE WITH Rs. 29")
    c.setStrokeColor(SLATE_BORDER)
    c.setLineWidth(0.75)
    c.line(MARGIN_X, top_y - 3.5, PAGE_W - MARGIN_X, top_y - 3.5)

    # Clean footer
    bot_y = 10.5 * mm
    c.setStrokeColor(SLATE_BORDER)
    c.setLineWidth(0.6)
    c.line(MARGIN_X, bot_y + 7.5, PAGE_W - MARGIN_X, bot_y + 7.5)
    c.setFont("Helvetica-Bold", 7.2)
    c.setFillColor(NAVY)
    c.drawString(MARGIN_X, bot_y, "SuggestionHub  •  Powered by SN Security")
    c.setFont("Helvetica", 7.0)
    c.setFillColor(SLATE_MUTED)
    c.drawCentredString(PAGE_W / 2, bot_y, "Less Pages. Focused Content. Smart Revision.")
    c.setFont("Helvetica-Bold", 7.4)
    c.setFillColor(CYAN)
    c.drawRightString(PAGE_W - MARGIN_X, bot_y, f"Page {page_num} of {total}")
    c.restoreState()


def draw_heading(c: canvas.Canvas, num_label: str, title: str, y: float) -> float:
    c.saveState()
    c.setFillColor(CYAN)
    c.rect(MARGIN_X, y - 6.8 * mm, 2.8, 6.8 * mm, stroke=0, fill=1)
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 10.0)
    c.drawString(MARGIN_X + 7.5, y - 5.0 * mm, f"{num_label}  {title}")
    c.setStrokeColor(SLATE_BORDER)
    c.setLineWidth(0.6)
    c.line(MARGIN_X, y - 8.2 * mm, PAGE_W - MARGIN_X, y - 8.2 * mm)
    c.restoreState()
    return y - 11.4 * mm


def draw_callout(c: canvas.Canvas, label: str, text: str, styles: dict, y: float, bg=CYAN_BG, border=CYAN) -> float:
    p = Paragraph(f"<b><font color='#0284C7'>{esc(label)}:</font></b> {esc(text)}", styles["body"])
    _, h = p.wrap(CONTENT_W - 16, PAGE_H)
    box_h = h + 12
    c.saveState()
    c.setFillColor(bg)
    c.setStrokeColor(CYAN_BORDER if bg == CYAN_BG else SLATE_BORDER)
    c.setLineWidth(0.65)
    c.roundRect(MARGIN_X, y - box_h, CONTENT_W, box_h, 3, stroke=1, fill=1)
    c.setFillColor(border)
    c.rect(MARGIN_X, y - box_h, 2.8, box_h, stroke=0, fill=1)
    c.restoreState()
    p.drawOn(c, MARGIN_X + 9, y - 6 - h)
    return y - box_h - 4.2 * mm


def render_page_1(c: canvas.Canvas, subj: dict, extra: dict, styles: dict):
    c.setFillColor(WHITE)
    c.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    y = PAGE_H - 18 * mm

    # Clean Academic Title Card (white background, crisp cyan top accent)
    card_h = 33 * mm
    c.saveState()
    c.setFillColor(SLATE_BG)
    c.setStrokeColor(SLATE_BORDER)
    c.setLineWidth(0.8)
    c.roundRect(MARGIN_X, y - card_h, CONTENT_W, card_h, 4, stroke=1, fill=1)
    c.setFillColor(NAVY)
    c.rect(MARGIN_X, y - 2.2 * mm, CONTENT_W * 0.72, 2.2 * mm, stroke=0, fill=1)
    c.setFillColor(CYAN)
    c.rect(MARGIN_X + CONTENT_W * 0.72, y - 2.2 * mm, CONTENT_W * 0.28, 2.2 * mm, stroke=0, fill=1)

    c.setFillColor(CYAN)
    c.roundRect(PAGE_W - MARGIN_X - 44 * mm, y - 11.2 * mm, 40 * mm, 6.6 * mm, 3, stroke=0, fill=1)
    c.setFillColor(WHITE)
    c.setFont("Helvetica-Bold", 7.1)
    c.drawCentredString(PAGE_W - MARGIN_X - 24 * mm, y - 8.8 * mm, "FREE MICRO • SAMPLE")

    c.setFillColor(SLATE_MUTED)
    c.setFont("Helvetica-Bold", 7.4)
    c.drawString(MARGIN_X + 9, y - 9.0 * mm, "COMPRESSED EXAM-ORIENTED NOTES  •  4-PAGE CONDENSED EDITION")
    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 17.5)
    c.drawString(MARGIN_X + 9, y - 18.2 * mm, subj["paperName"])
    c.setFillColor(SLATE_TEXT)
    c.setFont("Helvetica", 8.8)
    c.drawString(MARGIN_X + 9, y - 24.4 * mm, f"Paper Code: {subj['paperCode']}   |   {subj['department']}  •  Semester {subj['semester']}   |   {subj['paperType']}")
    c.setFillColor(CYAN)
    c.setFont("Helvetica-Bold", 7.8)
    c.drawString(MARGIN_X + 9, y - 29.4 * mm, "Less Pages. Focused Content. Smart Revision.")
    c.restoreState()

    y -= card_h + 6.5 * mm

    # Summary metadata table
    meta = [
        [
            Paragraph("<b>Subject</b>", styles["bold_small"]),
            Paragraph(esc(subj["paperName"]), styles["small"]),
            Paragraph("<b>Paper Code</b>", styles["bold_small"]),
            Paragraph(f"<b><font color='#0284C7'>{esc(subj['paperCode'])}</font></b>", styles["bold_small"]),
        ],
        [
            Paragraph("<b>Department</b>", styles["bold_small"]),
            Paragraph(f"{esc(subj['department'])} (Sem {subj['semester']})", styles["small"]),
            Paragraph("<b>Format</b>", styles["bold_small"]),
            Paragraph("Micro Suggestion (4 Condensed Pages)", styles["small"]),
        ],
    ]
    mt = Table(meta, colWidths=[CONTENT_W * 0.16, CONTENT_W * 0.35, CONTENT_W * 0.16, CONTENT_W * 0.33])
    mt.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), SLATE_BG),
        ("BACKGROUND", (2, 0), (2, -1), SLATE_BG),
        ("GRID", (0, 0), (-1, -1), 0.6, SLATE_BORDER),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 4.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]))
    _, mth = mt.wrap(CONTENT_W, PAGE_H)
    mt.drawOn(c, MARGIN_X, y - mth)
    y -= mth + 6.5 * mm

    y = draw_heading(c, "01", "CONCISE SUBJECT OVERVIEW", y)
    y = draw_para(c, esc(extra["overview"]), styles["body"], MARGIN_X, y, CONTENT_W) - 5.5 * mm

    y = draw_heading(c, "02", "CORE CONCEPTS (SMARTLY SUMMARIZED)", y)
    for ch_title, ch_body in extra["conceptNotes"]:
        y = draw_callout(c, ch_title, ch_body, styles, y)
    y -= 2 * mm

    y = draw_heading(c, "03", "ESSENTIAL DEFINITIONS & KEYWORDS", y)
    def_rows = [
        [
            Paragraph("<b><font color='#FFFFFF'>Key Term</font></b>", styles["bold_small"]),
            Paragraph("<b><font color='#FFFFFF'>Clear, Concise Definition</font></b>", styles["bold_small"]),
        ]
    ] + [
        [
            Paragraph(f"<b><font color='#0F172A'>{esc(term)}</font></b>", styles["bold_small"]),
            Paragraph(esc(defn), styles["small"]),
        ]
        for (term, defn) in extra["definitions"]
    ]
    dt = Table(def_rows, colWidths=[CONTENT_W * 0.27, CONTENT_W * 0.73])
    dt.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, SLATE_BG]),
        ("GRID", (0, 0), (-1, -1), 0.55, SLATE_BORDER),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 4.6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4.6),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
    ]))
    _, dth = dt.wrap(CONTENT_W, PAGE_H)
    dt.drawOn(c, MARGIN_X, y - dth)

    # Bottom honest sample note
    note_h = 15.5 * mm
    c.saveState()
    c.setFillColor(CYAN_BG)
    c.setStrokeColor(CYAN_BORDER)
    c.setLineWidth(0.7)
    c.roundRect(MARGIN_X, 20 * mm, CONTENT_W, note_h, 3, stroke=1, fill=1)
    c.restoreState()
    draw_para(
        c,
        "<b><font color='#0F172A'>SAMPLE PREVIEW NOTICE:</font></b> This 4-page <b>Micro Suggestion</b> PDF demonstrates intelligent note compression "
        f"(preserving core concepts, definitions, formulas &amp; concise answers without shrinking fonts) for {esc(subj['paperName'])} ({esc(subj['paperCode'])}). "
        "It is illustrative study material — not an official MAKAUT release or guaranteed exam paper.",
        styles["tiny"],
        MARGIN_X + 7,
        20 * mm + note_h - 4.5,
        CONTENT_W - 14,
    )

    draw_watermark(c)
    draw_header_footer(c, subj, 1, 4)


def render_page_2(c: canvas.Canvas, subj: dict, extra: dict, styles: dict):
    c.setFillColor(WHITE)
    c.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    y = PAGE_H - 18 * mm

    y = draw_heading(c, "04", f"IMPORTANT SHORT Q&A (CONCISE 2-MARK ANSWERS)  •  {subj['paperCode']}", y)
    for idx, (q, a) in enumerate(extra["shortQs"], start=1):
        p_q = Paragraph(f"<b>Q{idx}. {esc(q)}</b> <font color='#0284C7'>(2M)</font>", styles["q"])
        p_a = Paragraph(f"<b><font color='#0284C7'>Answer:</font></b> {esc(a)}", styles["body"])
        _, hq = p_q.wrap(CONTENT_W - 12, PAGE_H)
        _, ha = p_a.wrap(CONTENT_W - 12, PAGE_H)
        bh = hq + ha + 14
        c.saveState()
        c.setFillColor(SLATE_BG)
        c.setStrokeColor(SLATE_BORDER)
        c.setLineWidth(0.6)
        c.roundRect(MARGIN_X, y - bh, CONTENT_W, bh, 3, stroke=1, fill=1)
        c.restoreState()
        p_q.drawOn(c, MARGIN_X + 7, y - 5 - hq)
        p_a.drawOn(c, MARGIN_X + 7, y - 8 - hq - ha)
        y -= bh + 4.0 * mm

    y -= 2.5 * mm
    y = draw_heading(c, "05", "FOCUSED MEDIUM Q&A (KEY 4-MARK EXPLANATIONS)", y)
    for idx, (q, a) in enumerate(extra["mediumQs"], start=len(extra["shortQs"]) + 1):
        y = draw_callout(c, f"Q{idx}. {q} (4M)", a, styles, y)

    y -= 2.5 * mm
    y = draw_heading(c, "06", "HIGHLIGHTED FORMULAS, RULES & QUICK REFERENCES", y)
    f_rows = [
        [
            Paragraph("<b><font color='#FFFFFF'>Concept / Formula</font></b>", styles["bold_small"]),
            Paragraph("<b><font color='#FFFFFF'>Key Expression / Rule</font></b>", styles["bold_small"]),
        ]
    ] + [
        [
            Paragraph(f"<b><font color='#0F172A'>{esc(k)}</font></b>", styles["bold_small"]),
            Paragraph(esc(v), styles["small"]),
        ]
        for (k, v) in extra["formulas"]
    ]
    ft = Table(f_rows, colWidths=[CONTENT_W * 0.30, CONTENT_W * 0.70])
    ft.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, CYAN_BG]),
        ("GRID", (0, 0), (-1, -1), 0.55, SLATE_BORDER),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 5.0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5.0),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
    ]))
    _, fth = ft.wrap(CONTENT_W, PAGE_H)
    ft.drawOn(c, MARGIN_X, y - fth)

    draw_watermark(c)
    draw_header_footer(c, subj, 2, 4)


def render_page_3(c: canvas.Canvas, subj: dict, extra: dict, styles: dict):
    c.setFillColor(WHITE)
    c.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    y = PAGE_H - 18 * mm

    for unit_idx, unit in enumerate((subj["unit1"], subj["unit2"]), start=1):
        y = draw_heading(c, f"07.{unit_idx}", f"{unit['title']} (CONDENSED OUTLINE)", y)
        y = draw_callout(c, f"Key Term — {unit['term']}", unit["definition"], styles, y)
        q_text, _marks, q_intro, q_points, q_example = unit["descQ"]
        y = draw_para(
            c,
            f"<b>Core Question:</b> {esc(q_text)}",
            styles["q"],
            MARGIN_X + 2,
            y,
            CONTENT_W - 4,
        ) - 2.2 * mm
        y = draw_para(
            c,
            f"<b>In Brief:</b> {esc(q_intro)}",
            styles["small"],
            MARGIN_X + 2,
            y,
            CONTENT_W - 4,
        ) - 2.2 * mm
        for pt in q_points:
            y = draw_para(
                c,
                f"<font color='#0284C7'><b>•</b></font>  {esc(pt)}",
                styles["small"],
                MARGIN_X + 6,
                y,
                CONTENT_W - 8,
            ) - 1.8 * mm
        y = draw_para(
            c,
            f"<b><font color='#0284C7'>Example:</font></b> {esc(q_example)}",
            styles["small"],
            MARGIN_X + 2,
            y - 1.0 * mm,
            CONTENT_W - 4,
        ) - 3.0 * mm

        headers = unit["table"][0]
        rows = unit["table"][1:]
        t_data = [[Paragraph(f"<b><font color='#FFFFFF'>{esc(h)}</font></b>", styles["bold_small"]) for h in headers]]
        for r in rows:
            t_data.append([Paragraph(esc(cell), styles["small"]) for cell in r])
        col_w = CONTENT_W / len(headers)
        ut = Table(t_data, colWidths=[col_w] * len(headers))
        ut.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), NAVY),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, SLATE_BG]),
            ("GRID", (0, 0), (-1, -1), 0.55, SLATE_BORDER),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 3.6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3.6),
            ("LEFTPADDING", (0, 0), (-1, -1), 6),
            ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ]))
        _, uth = ut.wrap(CONTENT_W, PAGE_H)
        ut.drawOn(c, MARGIN_X, y - uth)
        y -= uth + 6.5 * mm

    draw_watermark(c)
    draw_header_footer(c, subj, 3, 4)


def render_page_4(c: canvas.Canvas, subj: dict, extra: dict, styles: dict):
    c.setFillColor(WHITE)
    c.rect(0, 0, PAGE_W, PAGE_H, stroke=0, fill=1)
    y = PAGE_H - 18 * mm

    y = draw_heading(c, "08", f"RAPID REVISION SUMMARY  •  {subj['paperCode']}", y)
    all_rev = list(subj["revision"]) + list(extra.get("revisionExtra", []))
    for idx, line in enumerate(all_rev, start=1):
        p = Paragraph(f"<b><font color='#0284C7'>{idx}.</font></b>  {esc(line)}", styles["body"])
        _, ph = p.wrap(CONTENT_W - 14, PAGE_H)
        rh = ph + 10
        c.saveState()
        c.setFillColor(CYAN_BG if idx % 2 == 1 else WHITE)
        c.setStrokeColor(SLATE_BORDER)
        c.setLineWidth(0.55)
        c.roundRect(MARGIN_X, y - rh, CONTENT_W, rh, 2.5, stroke=1, fill=1)
        c.restoreState()
        p.drawOn(c, MARGIN_X + 7, y - 5 - ph)
        y -= rh + 2.8 * mm

    y -= 3 * mm
    y = draw_heading(c, "09", "SELF-CHECK REVISION QUESTIONS", y)
    practice_items = (
        list(extra["practice"]["short"][:3])
        + list(extra["practice"]["medium"][:2])
        + list(extra["practice"]["long"][:1])
    )
    for idx, pq in enumerate(practice_items, start=1):
        y = draw_para(
            c,
            f"<b><font color='#0F172A'>[{idx}]</font></b>  {esc(pq)}",
            styles["small"],
            MARGIN_X + 4,
            y,
            CONTENT_W - 6,
        ) - 3.0 * mm

    y -= 3.5 * mm
    y = draw_heading(c, "10", "KEY REAL-WORLD APPLICATIONS", y)
    for app in extra["applications"]:
        y = draw_para(
            c,
            f"<font color='#0284C7'><b>•</b></font>  {esc(app)}",
            styles["small"],
            MARGIN_X + 5,
            y,
            CONTENT_W - 6,
        ) - 2.3 * mm

    # Clean product comparison card at bottom
    box_h = 27 * mm
    box_y = 21 * mm + box_h
    c.saveState()
    c.setFillColor(SLATE_BG)
    c.setStrokeColor(CYAN)
    c.setLineWidth(1.0)
    c.roundRect(MARGIN_X, 21 * mm, CONTENT_W, box_h, 4, stroke=1, fill=1)
    c.restoreState()
    draw_para(
        c,
        "<b><font color='#0F172A'>SUGGESTIONHUB — CHOOSE YOUR PREPARATION FORMAT</font></b>",
        styles["bold_small"],
        MARGIN_X + 9,
        box_y - 6,
        CONTENT_W - 18,
    )
    draw_para(
        c,
        "• <b>Micro Suggestion (FREE):</b> Smartly compressed 4–5 page notes included FREE with every Rs. 29 &amp; Rs. 149 order.<br/>"
        "• <b>Complete Subject Suggestion (Rs. 29):</b> Comprehensive 8-page colorful A4 sample format + FREE Micro Suggestion.<br/>"
        "• <b>Complete Semester Bundle (Rs. 149):</b> Flat bundle covering all listed subjects + FREE Micro notes in one semester.",
        styles["tiny"],
        MARGIN_X + 9,
        box_y - 16.5,
        CONTENT_W - 18,
    )
    draw_para(
        c,
        "Support: tmsnsecure@gmail.com  •  Telegram: @tmsnsecurity  •  POWERED BY SN SECURITY",
        styles["bold_small"],
        MARGIN_X + 9,
        25.5 * mm + 5,
        CONTENT_W - 18,
    )

    draw_watermark(c)
    draw_header_footer(c, subj, 4, 4)


def generate_micro_pdf(subj: dict) -> Path:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUTPUT_DIR / f"{subj['slug']}.pdf"
    c = canvas.Canvas(str(out_path), pagesize=A4)
    c.setTitle(f"SuggestionHub Micro Suggestion (Sample) — {subj['paperCode']} {subj['paperName']}")
    c.setAuthor("SuggestionHub — Powered by SN Security")
    c.setSubject(f"{subj['department']} Semester {subj['semester']} Condensed A4 Micro Suggestion Sample")

    styles = make_styles()
    extra = BOOKLET_EXTRA[subj["slug"]]

    render_page_1(c, subj, extra, styles)
    c.showPage()
    render_page_2(c, subj, extra, styles)
    c.showPage()
    render_page_3(c, subj, extra, styles)
    c.showPage()
    render_page_4(c, subj, extra, styles)
    c.showPage()
    c.save()
    return out_path


def main():
    generated = []
    for subj in SUBJECTS:
        p = generate_micro_pdf(subj)
        size = p.stat().st_size
        generated.append((p, size))
        print(f"OK  {p.as_posix()}  ({size:,} bytes, 4 condensed A4 pages)")
    print(f"\nTOTAL GENERATED: {len(generated)} 4-page academic Micro Suggestion PDFs.")


if __name__ == "__main__":
    main()
