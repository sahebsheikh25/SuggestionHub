#!/usr/bin/env python3
"""
Generate 12 professionally typeset A4 (210 x 297 mm) Sample Copy PDFs
for SuggestionHub (POWERED BY SN SECURITY).

Output directory: public/samples/<slug>.pdf
NOTE: These are watermarked ILLUSTRATIVE SAMPLE COPY documents only.
Paid full suggestion PDFs must NEVER be placed in public/.
"""

import os
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from booklet_data import BOOKLET_EXTRA
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER

PAGE_W, PAGE_H = A4  # 210mm x 297mm (595.28 x 841.89 pt)
MARGIN_X = 16 * mm
CONTENT_W = PAGE_W - 2 * MARGIN_X

# Academic dark-navy + refined orange/cyan/violet palette (print-friendly light pages!)
NAVY = colors.HexColor("#0B132B")
NAVY_MID = colors.HexColor("#1E293B")
ORANGE = colors.HexColor("#EA580C")
ORANGE_SOFT = colors.HexColor("#FFF7ED")
ORANGE_BORDER = colors.HexColor("#FDBA74")
CYAN = colors.HexColor("#0284C7")
CYAN_SOFT = colors.HexColor("#F0F9FF")
CYAN_BORDER = colors.HexColor("#7DD3FC")
VIOLET = colors.HexColor("#6D28D9")
VIOLET_SOFT = colors.HexColor("#F5F3FF")
VIOLET_BORDER = colors.HexColor("#C4B5FD")
EMERALD = colors.HexColor("#059669")
EMERALD_SOFT = colors.HexColor("#ECFDF5")
EMERALD_BORDER = colors.HexColor("#6EE7B7")
SLATE_BG = colors.HexColor("#F8FAFC")
SLATE_BORDER = colors.HexColor("#CBD5E1")
TEXT_DARK = colors.HexColor("#0F172A")
TEXT_BODY = colors.HexColor("#1E293B")
TEXT_MUTED = colors.HexColor("#475569")
WATERMARK = colors.Color(0.07, 0.12, 0.25, alpha=0.045)

OUTPUT_DIR = Path("public/samples")


# ============================================================
# Vector SuggestionHub Logo Mark (Open Book + Knowledge Portal)
# ============================================================
def draw_suggestionhub_logo(c: canvas.Canvas, x: float, y: float, size: float):
    """Draws the crisp geometric SuggestionHub mark inside (x, y, size, size)."""
    s = size / 64.0
    c.saveState()
    # Dark rounded emblem tile
    c.setFillColor(NAVY)
    c.setStrokeColor(CYAN)
    c.setLineWidth(max(0.8, 1.8 * s))
    c.roundRect(x + 2 * s, y + 2 * s, 60 * s, 60 * s, 14 * s, stroke=1, fill=1)

    # Knowledge portal arch (top arc)
    c.setStrokeColor(ORANGE)
    c.setLineWidth(max(1.5, 4.0 * s))
    c.setLineCap(1)
    c.arc(x + 17 * s, y + 18 * s, x + 47 * s, y + 48 * s, startAng=0, extent=180)

    # Radiant hub diamond/star
    cx, cy = x + 32 * s, y + 38 * s
    r_out, r_in = 8.5 * s, 3.0 * s
    p = c.beginPath()
    p.moveTo(cx, cy + r_out)
    p.lineTo(cx + r_in, cy + r_in)
    p.lineTo(cx + r_out, cy)
    p.lineTo(cx + r_in, cy - r_in)
    p.lineTo(cx, cy - r_out)
    p.lineTo(cx - r_in, cy - r_in)
    p.lineTo(cx - r_out, cy)
    p.lineTo(cx - r_in, cy + r_in)
    p.close()
    c.setFillColor(colors.HexColor("#F59E0B"))
    c.drawPath(p, stroke=0, fill=1)

    # Left open-book wing (cyan)
    pl = c.beginPath()
    pl.moveTo(x + 12 * s, y + 32 * s)
    pl.curveTo(x + 19 * s, y + 34 * s, x + 26 * s, y + 31 * s, x + 30.8 * s, y + 26 * s)
    pl.lineTo(x + 30.8 * s, y + 14 * s)
    pl.curveTo(x + 26 * s, y + 19 * s, x + 19 * s, y + 21.5 * s, x + 12 * s, y + 21.5 * s)
    pl.close()
    c.setFillColor(colors.HexColor("#38BDF8"))
    c.drawPath(pl, stroke=0, fill=1)

    # Right open-book wing (orange)
    pr = c.beginPath()
    pr.moveTo(x + 52 * s, y + 32 * s)
    pr.curveTo(x + 45 * s, y + 34 * s, x + 38 * s, y + 31 * s, x + 33.2 * s, y + 26 * s)
    pr.lineTo(x + 33.2 * s, y + 14 * s)
    pr.curveTo(x + 38 * s, y + 19 * s, x + 45 * s, y + 21.5 * s, x + 52 * s, y + 21.5 * s)
    pr.close()
    c.setFillColor(colors.HexColor("#FF8A24"))
    c.drawPath(pr, stroke=0, fill=1)

    # Base cradle line
    c.setStrokeColor(colors.HexColor("#F5F7FF"))
    c.setLineWidth(max(1.0, 2.0 * s))
    cradle = c.beginPath()
    cradle.moveTo(x + 15 * s, y + 16.5 * s)
    cradle.curveTo(x + 22 * s, y + 16 * s, x + 27 * s, y + 14 * s, x + 32 * s, y + 10.5 * s)
    cradle.curveTo(x + 37 * s, y + 14 * s, x + 42 * s, y + 16 * s, x + 49 * s, y + 16.5 * s)
    c.drawPath(cradle, stroke=1, fill=0)
    c.restoreState()


def draw_watermark(c: canvas.Canvas, label: str = "SAMPLE COPY"):
    c.saveState()
    c.translate(PAGE_W / 2, PAGE_H / 2)
    c.rotate(38)
    c.setFillColor(WATERMARK)
    c.setFont("Helvetica-Bold", 62)
    c.drawCentredString(0, 0, label)
    c.setFont("Helvetica-Bold", 16)
    c.drawCentredString(0, -34, "SuggestionHub  •  NOT FOR RESALE")
    c.restoreState()


def draw_running_header_footer(c: canvas.Canvas, subj: dict, page_num: int, total_pages: int = 8):
    # Top accent bar
    c.saveState()
    c.setFillColor(NAVY)
    c.rect(0, PAGE_H - 4 * mm, PAGE_W * 0.55, 4 * mm, stroke=0, fill=1)
    c.setFillColor(ORANGE)
    c.rect(PAGE_W * 0.55, PAGE_H - 4 * mm, PAGE_W * 0.25, 4 * mm, stroke=0, fill=1)
    c.setFillColor(CYAN)
    c.rect(PAGE_W * 0.80, PAGE_H - 4 * mm, PAGE_W * 0.20, 4 * mm, stroke=0, fill=1)

    if page_num > 1:
        # Running academic header
        c.setFont("Helvetica-Bold", 8.5)
        c.setFillColor(NAVY)
        c.drawString(MARGIN_X, PAGE_H - 12 * mm, f"SuggestionHub  |  {subj['department']}  •  Semester {subj['semester']}  •  {subj['paperCode']}")
        c.setFont("Helvetica-Bold", 7.5)
        c.setFillColor(ORANGE)
        c.drawRightString(PAGE_W - MARGIN_X, PAGE_H - 12 * mm, "SAMPLE COPY — ILLUSTRATIVE NOTES")
        c.setStrokeColor(SLATE_BORDER)
        c.setLineWidth(0.75)
        c.line(MARGIN_X, PAGE_H - 14.5 * mm, PAGE_W - MARGIN_X, PAGE_H - 14.5 * mm)

    # Consistent academic footer on every page
    c.setStrokeColor(SLATE_BORDER)
    c.setLineWidth(0.75)
    c.line(MARGIN_X, 14 * mm, PAGE_W - MARGIN_X, 14 * mm)
    c.setFont("Helvetica-Bold", 7.4)
    c.setFillColor(NAVY)
    c.drawString(MARGIN_X, 9.5 * mm, "SuggestionHub  •  POWERED BY SN SECURITY")
    c.setFont("Helvetica", 7.4)
    c.setFillColor(TEXT_MUTED)
    c.drawCentredString(PAGE_W / 2 + 12 * mm, 9.5 * mm, f"{subj['paperCode']}  •  {subj['department']}")
    c.setFont("Helvetica-Bold", 7.4)
    c.setFillColor(ORANGE)
    c.drawRightString(PAGE_W - MARGIN_X, 9.5 * mm, f"SAMPLE COPY  |  Page {page_num} of {total_pages}")
    c.restoreState()


# ============================================================
# Helper: Draw Diagram Frame + Box/Arrow primitives
# ============================================================
def draw_diagram_frame(c: canvas.Canvas, x: float, y: float, w: float, h: float, title: str, accent=CYAN):
    c.saveState()
    c.setFillColor(SLATE_BG)
    c.setStrokeColor(SLATE_BORDER)
    c.setLineWidth(0.8)
    c.roundRect(x, y, w, h, 5, stroke=1, fill=1)
    # Header bar
    c.setFillColor(accent)
    c.roundRect(x, y + h - 18, w, 18, 4, stroke=0, fill=1)
    c.rect(x, y + h - 18, w, 6, stroke=0, fill=1)
    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 8.2)
    c.drawString(x + 8, y + h - 12.5, f"FIG.  {title.upper()}")
    c.restoreState()


def draw_box(c: canvas.Canvas, x: float, y: float, w: float, h: float, title: str, subtitle: str = "", fill=colors.white, stroke=NAVY, title_color=NAVY, font_size=7.6):
    c.saveState()
    c.setFillColor(fill)
    c.setStrokeColor(stroke)
    c.setLineWidth(1.0)
    c.roundRect(x, y, w, h, 4, stroke=1, fill=1)
    c.setFillColor(title_color)
    c.setFont("Helvetica-Bold", font_size)
    if subtitle:
        lines = subtitle.split("\n")
        if len(lines) == 1:
            c.drawCentredString(x + w / 2, y + h / 2 + 2.5, title)
            c.setFont("Helvetica", max(6.0, font_size - 1.2))
            c.setFillColor(TEXT_MUTED)
            c.drawCentredString(x + w / 2, y + h / 2 - 7.5, lines[0])
        else:
            c.drawCentredString(x + w / 2, y + h / 2 + 7.5, title)
            c.setFont("Helvetica", max(5.9, font_size - 1.3))
            c.setFillColor(TEXT_MUTED)
            c.drawCentredString(x + w / 2, y + h / 2 - 2.5, lines[0])
            c.drawCentredString(x + w / 2, y + h / 2 - 11.0, lines[1])
    else:
        c.drawCentredString(x + w / 2, y + h / 2 - 2.5, title)
    c.restoreState()


def draw_arrow_h(c: canvas.Canvas, x1: float, x2: float, y: float, color=NAVY, lw=1.2):
    c.saveState()
    c.setStrokeColor(color)
    c.setFillColor(color)
    c.setLineWidth(lw)
    c.line(x1, y, x2 - 4 if x2 > x1 else x2 + 4, y)
    p = c.beginPath()
    if x2 > x1:
        p.moveTo(x2, y)
        p.lineTo(x2 - 5, y + 3)
        p.lineTo(x2 - 5, y - 3)
    else:
        p.moveTo(x2, y)
        p.lineTo(x2 + 5, y + 3)
        p.lineTo(x2 + 5, y - 3)
    p.close()
    c.drawPath(p, stroke=0, fill=1)
    c.restoreState()


def draw_arrow_v(c: canvas.Canvas, x: float, y1: float, y2: float, color=NAVY, lw=1.2):
    c.saveState()
    c.setStrokeColor(color)
    c.setFillColor(color)
    c.setLineWidth(lw)
    c.line(x, y1, x, y2 + 4 if y2 < y1 else y2 - 4)
    p = c.beginPath()
    if y2 < y1:
        p.moveTo(x, y2)
        p.lineTo(x - 3, y2 + 5)
        p.lineTo(x + 3, y2 + 5)
    else:
        p.moveTo(x, y2)
        p.lineTo(x - 3, y2 - 5)
        p.lineTo(x + 3, y2 - 5)
    p.close()
    c.drawPath(p, stroke=0, fill=1)
    c.restoreState()


# ============================================================
# Subject-Specific Vector Diagrams (TRUE technical diagrams!)
# ============================================================
def draw_diagram(c: canvas.Canvas, kind: str, x: float, y: float, w: float, h: float, title: str):
    accent = CYAN
    if kind in ("cia_triad", "gantt_cpm", "lifecycle", "auth_flow"):
        accent = ORANGE
    elif kind in ("forensics_cycle", "evidence_chain"):
        accent = EMERALD
    elif kind in ("malware_arch", "cnn_layers", "vision_pipeline", "comm_loop"):
        accent = VIOLET
    elif kind in ("cloud_stack", "cloud_models", "erp_hub", "pid_loop"):
        accent = NAVY

    draw_diagram_frame(c, x, y, w, h, title, accent=accent)
    inner_x = x + 12
    inner_y = y + 10
    inner_w = w - 24
    inner_h = h - 32

    if kind == "cloud_stack":
        # Vertical layered virtualization stack + deployment columns
        lw = inner_w * 0.57
        layers = [
            ("Cloud Applications (SaaS)", "Web / Mobile / Analytics", ORANGE_SOFT, ORANGE),
            ("Virtual Machines / Guest OS", "Isolated CPU, RAM & Storage", CYAN_SOFT, CYAN),
            ("Hypervisor Layer (VMM)", "Type 1: ESXi / KVM  |  Type 2: VirtualBox", VIOLET_SOFT, VIOLET),
            ("Physical Data-Center Hardware", "Servers • Storage Arrays • Network", colors.HexColor("#E2E8F0"), NAVY),
        ]
        lh = (inner_h - 14) / 4
        for idx, (t, sub, bg, st) in enumerate(layers):
            ly = inner_y + inner_h - (idx + 1) * lh - idx * 3
            draw_box(c, inner_x, ly, lw, lh, t, sub, fill=bg, stroke=st, title_color=NAVY, font_size=7.4)
        # Right column: Deployment models
        rx = inner_x + lw + 14
        rw = inner_w - lw - 14
        c.setFont("Helvetica-Bold", 7.2)
        c.setFillColor(NAVY)
        c.drawCentredString(rx + rw / 2, inner_y + inner_h - 8, "DEPLOYMENT MODELS")
        models = [
            ("PUBLIC CLOUD", "Shared / Internet", CYAN_SOFT, CYAN),
            ("PRIVATE CLOUD", "Single Org Dedicated", VIOLET_SOFT, VIOLET),
            ("HYBRID CLOUD", "Private + Public Burst", ORANGE_SOFT, ORANGE),
        ]
        mh = (inner_h - 28) / 3
        for idx, (t, sub, bg, st) in enumerate(models):
            my = inner_y + inner_h - 18 - (idx + 1) * mh - idx * 5
            draw_box(c, rx, my, rw, mh, t, sub, fill=bg, stroke=st, title_color=NAVY, font_size=7.1)

    elif kind == "cloud_models":
        # Shared responsibility matrix diagram (On-Prem vs IaaS vs PaaS vs SaaS)
        cols = ["On-Premises", "IaaS", "PaaS", "SaaS"]
        rows = ["Applications", "Data", "Runtime / OS", "Virtualization", "Servers & Net"]
        # 1 = Customer manages, 0 = Provider manages
        matrix = [
            [1, 1, 1, 0],
            [1, 1, 1, 0],
            [1, 1, 0, 0],
            [1, 0, 0, 0],
            [1, 0, 0, 0],
        ]
        label_w = 88
        col_w = (inner_w - label_w - 18) / 4
        row_h = (inner_h - 26) / 5
        top_y = inner_y + inner_h - 14
        for j, col in enumerate(cols):
            cx = inner_x + label_w + j * (col_w + 6)
            c.setFont("Helvetica-Bold", 7.6)
            c.setFillColor(NAVY)
            c.drawCentredString(cx + col_w / 2, top_y + 3, col)
        for i, row in enumerate(rows):
            ry = top_y - (i + 1) * row_h - 2
            c.setFont("Helvetica-Bold", 6.9)
            c.setFillColor(TEXT_MUTED)
            c.drawRightString(inner_x + label_w - 8, ry + row_h / 2 - 2.5, row)
            for j in range(4):
                cx = inner_x + label_w + j * (col_w + 6)
                cust = matrix[i][j] == 1
                c.setFillColor(ORANGE_SOFT if cust else CYAN_SOFT)
                c.setStrokeColor(ORANGE if cust else CYAN)
                c.setLineWidth(0.8)
                c.roundRect(cx, ry + 1.5, col_w, row_h - 3, 3, stroke=1, fill=1)
                c.setFont("Helvetica-Bold", 6.6)
                c.setFillColor(ORANGE if cust else CYAN)
                c.drawCentredString(cx + col_w / 2, ry + row_h / 2 - 2.2, "CUSTOMER" if cust else "PROVIDER")

    elif kind == "cia_triad":
        # Authentic geometric CIA Triangle + defense cycle
        tri_cx = inner_x + inner_w * 0.28
        top = (tri_cx, inner_y + inner_h - 16)
        left = (tri_cx - 72, inner_y + 18)
        right = (tri_cx + 72, inner_y + 18)
        c.saveState()
        c.setFillColor(CYAN_SOFT)
        c.setStrokeColor(NAVY)
        c.setLineWidth(2.0)
        p = c.beginPath()
        p.moveTo(*top); p.lineTo(*left); p.lineTo(*right); p.close()
        c.drawPath(p, stroke=1, fill=1)
        c.setFont("Helvetica-Bold", 8.2)
        c.setFillColor(NAVY)
        c.drawCentredString(tri_cx, inner_y + inner_h * 0.44, "SECURE")
        c.drawCentredString(tri_cx, inner_y + inner_h * 0.34, "DATA")
        # Three node pills
        draw_box(c, top[0] - 46, top[1] - 8, 92, 20, "CONFIDENTIALITY", fill=ORANGE_SOFT, stroke=ORANGE, title_color=ORANGE, font_size=6.8)
        draw_box(c, left[0] - 28, left[1] - 12, 74, 20, "INTEGRITY", fill=EMERALD_SOFT, stroke=EMERALD, title_color=EMERALD, font_size=6.8)
        draw_box(c, right[0] - 46, right[1] - 12, 78, 20, "AVAILABILITY", fill=CYAN_SOFT, stroke=CYAN, title_color=CYAN, font_size=6.8)
        c.restoreState()
        # Right side: Security Controls mapping
        rx = inner_x + inner_w * 0.56
        rw = inner_w * 0.44
        items = [
            ("Confidentiality", "AES Encryption, MFA, RBAC", ORANGE_SOFT, ORANGE),
            ("Integrity", "SHA-256 Hashing, Digital Signatures", EMERALD_SOFT, EMERALD),
            ("Availability", "Redundancy, Offline Backups, DDoS", CYAN_SOFT, CYAN),
        ]
        ih = (inner_h - 14) / 3
        for idx, (t, sub, bg, st) in enumerate(items):
            iy = inner_y + inner_h - (idx + 1) * ih - idx * 5
            draw_box(c, rx, iy, rw, ih, t, sub, fill=bg, stroke=st, title_color=NAVY, font_size=7.4)

    elif kind == "auth_flow":
        steps = [
            ("Plaintext", "Original Data", SLATE_BG, NAVY),
            ("Encrypt", "AES / RSA + Key", ORANGE_SOFT, ORANGE),
            ("Ciphertext", "TLS Transit", VIOLET_SOFT, VIOLET),
            ("Decrypt", "Secret Key", CYAN_SOFT, CYAN),
            ("Plaintext", "Verified Output", EMERALD_SOFT, EMERALD),
        ]
        gap = 12
        bw = (inner_w - gap * 4) / 5
        bh = min(48, inner_h * 0.58)
        by = inner_y + (inner_h - bh) / 2 + 6
        for i, (t, sub, bg, st) in enumerate(steps):
            bx = inner_x + i * (bw + gap)
            draw_box(c, bx, by, bw, bh, t, sub, fill=bg, stroke=st, title_color=NAVY, font_size=7.4)
            if i < 4:
                draw_arrow_h(c, bx + bw + 1, bx + bw + gap - 1, by + bh / 2, color=NAVY)
        c.setFont("Helvetica-Oblique", 7.0)
        c.setFillColor(TEXT_MUTED)
        c.drawCentredString(inner_x + inner_w / 2, inner_y + 4, "Firewall & IDS/IPS inspect packets across the transit boundary  •  HTTPS = RSA/ECDHE key exchange + AES bulk encryption")

    elif kind == "forensics_cycle":
        steps = [
            ("1. IDENTIFY", "Find devices & data", CYAN_SOFT, CYAN),
            ("2. PRESERVE", "Write-blocker & copy", EMERALD_SOFT, EMERALD),
            ("3. EXAMINE", "Files, logs & deleted", VIOLET_SOFT, VIOLET),
            ("4. ANALYSE", "Timeline & findings", ORANGE_SOFT, ORANGE),
            ("5. REPORT", "Court-ready witness", SLATE_BG, NAVY),
        ]
        gap = 10
        bw = (inner_w - gap * 4) / 5
        bh = 48
        by = inner_y + inner_h - bh - 12
        for i, (t, sub, bg, st) in enumerate(steps):
            bx = inner_x + i * (bw + gap)
            draw_box(c, bx, by, bw, bh, t, sub, fill=bg, stroke=st, title_color=NAVY, font_size=7.2)
            if i < 4:
                draw_arrow_h(c, bx + bw + 1, bx + bw + gap - 1, by + bh / 2, color=EMERALD)
        # Chain of custody bar across bottom
        draw_box(c, inner_x, inner_y + 4, inner_w, 24, "CONTINUOUS CHAIN OF CUSTODY  •  NEUTRALITY  •  PRIVACY PROTECTION", "Log every person, time, date, seal number, and SHA-256 hash", fill=EMERALD_SOFT, stroke=EMERALD, title_color=EMERALD, font_size=7.0)

    elif kind == "evidence_chain":
        steps = [
            ("COLLECTION", "Photo, label & isolate\n(original device)", ORANGE_SOFT, ORANGE),
            ("FORENSIC COPY", "Bit-stream image\nwith write-blocker", CYAN_SOFT, CYAN),
            ("SEARCHING", "Keywords, dates,\ndeleted & hidden areas", VIOLET_SOFT, VIOLET),
            ("SEALED STORAGE", "Tamper-evident bag;\nno heat / water / magnet", EMERALD_SOFT, EMERALD),
        ]
        gap = 14
        bw = (inner_w - gap * 3) / 4
        bh = inner_h - 14
        by = inner_y + 7
        for i, (t, sub, bg, st) in enumerate(steps):
            bx = inner_x + i * (bw + gap)
            s_lines = sub.split("\n")
            draw_box(c, bx, by, bw, bh, t, "", fill=bg, stroke=st, title_color=NAVY, font_size=7.5)
            c.setFont("Helvetica", 6.6)
            c.setFillColor(TEXT_MUTED)
            c.drawCentredString(bx + bw / 2, by + bh / 2 - 12, s_lines[0])
            if len(s_lines) > 1:
                c.drawCentredString(bx + bw / 2, by + bh / 2 - 21, s_lines[1])
            if i < 3:
                draw_arrow_h(c, bx + bw + 1, bx + bw + gap - 1, by + bh / 2, color=EMERALD)

    elif kind == "malware_arch":
        # Sample -> split Static + Dynamic -> IOC Report
        bw = 104
        bh = 38
        mid_y = inner_y + inner_h / 2
        draw_box(c, inner_x, mid_y - bh / 2, bw, bh, "UNKNOWN SAMPLE", "Clean VM Snapshot", fill=ORANGE_SOFT, stroke=ORANGE, title_color=ORANGE, font_size=7.1)
        mid_x = inner_x + bw + 28
        mid_w = inner_w - bw - 148
        # Top branch: Static
        draw_box(c, mid_x, mid_y + 8, mid_w, 34, "STATIC ANALYSIS (No Execution)", "SHA-256 Hash • Strings • PE Headers • Packer", fill=CYAN_SOFT, stroke=CYAN, title_color=NAVY, font_size=7.1)
        # Bottom branch: Dynamic
        draw_box(c, mid_x, mid_y - 42, mid_w, 34, "DYNAMIC ANALYSIS (Isolated Sandbox)", "Processes • Registry • File I/O • C2 Network", fill=VIOLET_SOFT, stroke=VIOLET, title_color=NAVY, font_size=7.1)
        # Right: IOC Output
        rx = inner_x + inner_w - 102
        draw_box(c, rx, mid_y - 24, 102, 48, "DETECTION & IOCs", "Hashes • Domains\nIPs • Firewall Rules", fill=EMERALD_SOFT, stroke=EMERALD, title_color=EMERALD, font_size=7.1)
        c.saveState()
        c.setStrokeColor(NAVY); c.setLineWidth(1.2)
        c.line(inner_x + bw, mid_y, mid_x - 14, mid_y)
        c.line(mid_x - 14, mid_y + 25, mid_x - 14, mid_y - 25)
        draw_arrow_h(c, mid_x - 14, mid_x, mid_y + 25, CYAN)
        draw_arrow_h(c, mid_x - 14, mid_x, mid_y - 25, VIOLET)
        c.line(mid_x + mid_w, mid_y + 25, rx - 14, mid_y + 25)
        c.line(mid_x + mid_w, mid_y - 25, rx - 14, mid_y - 25)
        c.line(rx - 14, mid_y + 25, rx - 14, mid_y - 25)
        draw_arrow_h(c, rx - 14, rx, mid_y, EMERALD)
        c.restoreState()

    elif kind == "multimedia_pipe":
        steps = [
            ("RAW MEDIA", "Audio / Image / Video", SLATE_BG, NAVY),
            ("TRANSFORM", "DCT / Sampling\n(fs >= 2 fmax)", CYAN_SOFT, CYAN),
            ("QUANTIZE", "Drop imperceptible\n(Lossy only)", ORANGE_SOFT, ORANGE),
            ("ENTROPY CODE", "Huffman / LZW\n(Lossless)", VIOLET_SOFT, VIOLET),
            ("BITSTREAM", "JPEG / MP3 / H.264", EMERALD_SOFT, EMERALD),
        ]
        gap = 10
        bw = (inner_w - gap * 4) / 5
        bh = 52
        by = inner_y + (inner_h - bh) / 2
        for i, (t, sub, bg, st) in enumerate(steps):
            bx = inner_x + i * (bw + gap)
            draw_box(c, bx, by, bw, bh, t, "", fill=bg, stroke=st, title_color=NAVY, font_size=7.0)
            s_lines = sub.split("\n")
            c.setFont("Helvetica", 6.2)
            c.setFillColor(TEXT_MUTED)
            c.drawCentredString(bx + bw / 2, by + bh / 2 - 11, s_lines[0])
            if len(s_lines) > 1:
                c.drawCentredString(bx + bw / 2, by + bh / 2 - 19, s_lines[1])
            if i < 4:
                draw_arrow_h(c, bx + bw + 1, bx + bw + gap - 1, by + bh / 2, color=VIOLET)

    elif kind == "video_gop":
        # Visual GOP frame dependency diagram (I, B, B, P, B, B, I)
        labels = [
            ("I", "Intra\n(Full)", ORANGE_SOFT, ORANGE),
            ("B", "Bi-dir", VIOLET_SOFT, VIOLET),
            ("B", "Bi-dir", VIOLET_SOFT, VIOLET),
            ("P", "Pred.", CYAN_SOFT, CYAN),
            ("B", "Bi-dir", VIOLET_SOFT, VIOLET),
            ("B", "Bi-dir", VIOLET_SOFT, VIOLET),
            ("I", "Intra\n(Full)", ORANGE_SOFT, ORANGE),
        ]
        gap = 10
        bw = (inner_w - gap * 6) / 7
        bh = 44
        by = inner_y + 18
        for i, (t, sub, bg, st) in enumerate(labels):
            bx = inner_x + i * (bw + gap)
            draw_box(c, bx, by, bw, bh, f"{t}-FRAME", sub.replace("\n", " "), fill=bg, stroke=st, title_color=NAVY, font_size=6.9)
        # Forward prediction arc I -> P -> I
        c.saveState()
        c.setStrokeColor(ORANGE); c.setLineWidth(1.2)
        x_i1 = inner_x + bw / 2
        x_p = inner_x + 3 * (bw + gap) + bw / 2
        x_i2 = inner_x + 6 * (bw + gap) + bw / 2
        c.arc(x_i1, by + bh - 12, x_p, by + bh + 22, 0, 180)
        c.arc(x_p, by + bh - 12, x_i2, by + bh + 22, 0, 180)
        c.setFont("Helvetica-Bold", 6.5)
        c.setFillColor(ORANGE)
        c.drawCentredString((x_i1 + x_p) / 2, by + bh + 23, "Forward Reference (I → P)")
        c.drawCentredString((x_p + x_i2) / 2, by + bh + 23, "Group of Pictures (GOP)")
        c.restoreState()

    elif kind == "gantt_cpm":
        # Real Gantt chart bars on left + simple CPM network on right
        tasks = [
            ("Initiation", 0.0, 0.22, CYAN),
            ("Planning & WBS", 0.16, 0.30, ORANGE),
            ("Execution", 0.40, 0.38, VIOLET),
            ("Monitoring", 0.35, 0.46, EMERALD),
            ("Closure", 0.80, 0.20, NAVY),
        ]
        label_w = 70
        gw = inner_w * 0.56 - label_w
        row_h = (inner_h - 14) / 5
        for i, (name, start, dur, col) in enumerate(tasks):
            ry = inner_y + inner_h - (i + 1) * row_h - 4
            c.setFont("Helvetica-Bold", 6.8)
            c.setFillColor(TEXT_BODY)
            c.drawRightString(inner_x + label_w - 6, ry + row_h / 2 - 2, name)
            c.setFillColor(colors.HexColor("#E2E8F0"))
            c.rect(inner_x + label_w, ry + 3, gw, row_h - 6, stroke=0, fill=1)
            c.setFillColor(col)
            c.roundRect(inner_x + label_w + start * gw, ry + 3, dur * gw, row_h - 6, 2.5, stroke=0, fill=1)

        # Right side: Simple CPM Network (A -> B / C -> D)
        nx = inner_x + inner_w * 0.61
        nw = inner_w * 0.39
        mid_y = inner_y + inner_h / 2
        c.setFont("Helvetica-Bold", 7.0)
        c.setFillColor(NAVY)
        c.drawCentredString(nx + nw / 2, inner_y + inner_h - 7, "CPM CRITICAL PATH")
        for (cx, cy, lbl, col) in [
            (nx + 18, mid_y, "A", ORANGE),
            (nx + nw * 0.5, mid_y + 22, "B*", ORANGE),
            (nx + nw * 0.5, mid_y - 22, "C", CYAN),
            (nx + nw - 18, mid_y, "D", ORANGE),
        ]:
            c.setFillColor(ORANGE_SOFT if col == ORANGE else CYAN_SOFT)
            c.setStrokeColor(col)
            c.setLineWidth(1.5)
            c.circle(cx, cy, 13, stroke=1, fill=1)
            c.setFont("Helvetica-Bold", 7.5)
            c.setFillColor(NAVY)
            c.drawCentredString(cx, cy - 2.5, lbl)
        c.saveState()
        c.setStrokeColor(ORANGE); c.setLineWidth(1.5)
        c.line(nx + 31, mid_y + 4, nx + nw * 0.5 - 13, mid_y + 20)
        c.line(nx + nw * 0.5 + 13, mid_y + 20, nx + nw - 31, mid_y + 4)
        c.setStrokeColor(CYAN); c.setLineWidth(1.0)
        c.line(nx + 31, mid_y - 4, nx + nw * 0.5 - 13, mid_y - 20)
        c.line(nx + nw * 0.5 + 13, mid_y - 20, nx + nw - 31, mid_y - 4)
        c.setFont("Helvetica", 6.2)
        c.setFillColor(TEXT_MUTED)
        c.drawCentredString(nx + nw / 2, inner_y + 2, "*Orange path = Critical Path (0 slack)")
        c.restoreState()

    elif kind == "lifecycle":
        steps = [
            ("1. INITIATE", "Charter & Goal", CYAN_SOFT, CYAN),
            ("2. PLAN", "WBS, Budget, Risk", ORANGE_SOFT, ORANGE),
            ("3. EXECUTE", "Build Deliverables", VIOLET_SOFT, VIOLET),
            ("4. MONITOR", "PV / EV / AC Check", EMERALD_SOFT, EMERALD),
            ("5. CLOSE", "Handover & Review", SLATE_BG, NAVY),
        ]
        gap = 10
        bw = (inner_w - gap * 4) / 5
        bh = 48
        by = inner_y + (inner_h - bh) / 2
        for i, (t, sub, bg, st) in enumerate(steps):
            bx = inner_x + i * (bw + gap)
            draw_box(c, bx, by, bw, bh, t, sub, fill=bg, stroke=st, title_color=NAVY, font_size=7.0)
            if i < 4:
                draw_arrow_h(c, bx + bw + 1, bx + bw + gap - 1, by + bh / 2, color=ORANGE)

    elif kind == "comm_loop":
        steps = [
            ("SENDER", "Idea / Intent", ORANGE_SOFT, ORANGE),
            ("ENCODING", "Words / Tone", CYAN_SOFT, CYAN),
            ("CHANNEL", "Speech / Email", VIOLET_SOFT, VIOLET),
            ("DECODING", "Interpret", CYAN_SOFT, CYAN),
            ("RECEIVER", "Understands", EMERALD_SOFT, EMERALD),
        ]
        gap = 10
        bw = (inner_w - gap * 4) / 5
        bh = 38
        by = inner_y + inner_h - bh - 12
        for i, (t, sub, bg, st) in enumerate(steps):
            bx = inner_x + i * (bw + gap)
            draw_box(c, bx, by, bw, bh, t, sub, fill=bg, stroke=st, title_color=NAVY, font_size=7.0)
            if i < 4:
                draw_arrow_h(c, bx + bw + 1, bx + bw + gap - 1, by + bh / 2, color=VIOLET)
        # Feedback return arrow
        c.saveState()
        c.setStrokeColor(EMERALD); c.setLineWidth(1.4)
        rx_mid = inner_x + 4 * (bw + gap) + bw / 2
        sx_mid = inner_x + bw / 2
        fb_y = inner_y + 14
        c.line(rx_mid, by, rx_mid, fb_y)
        c.line(rx_mid, fb_y, sx_mid, fb_y)
        draw_arrow_v(c, sx_mid, fb_y, by, EMERALD)
        draw_box(c, inner_x + inner_w / 2 - 90, fb_y - 9, 180, 18, "FEEDBACK LOOP  •  Minimize Noise Barriers", fill=EMERALD_SOFT, stroke=EMERALD, title_color=EMERALD, font_size=6.6)
        c.restoreState()

    elif kind == "vision_pipeline":
        steps = [
            ("INPUT IMAGE", "RGB Pixel Grid", SLATE_BG, NAVY),
            ("PREPROCESS", "Gaussian / Median\nNoise Removal", CYAN_SOFT, CYAN),
            ("EDGE / FEATURE", "Sobel / Canny\nSIFT / HOG", VIOLET_SOFT, VIOLET),
            ("DETECTION", "Objects & Boxes\n(IoU / mAP)", ORANGE_SOFT, ORANGE),
            ("OUTPUT", "Labeled Scene", EMERALD_SOFT, EMERALD),
        ]
        gap = 10
        bw = (inner_w - gap * 4) / 5
        bh = 52
        by = inner_y + (inner_h - bh) / 2
        for i, (t, sub, bg, st) in enumerate(steps):
            bx = inner_x + i * (bw + gap)
            draw_box(c, bx, by, bw, bh, t, "", fill=bg, stroke=st, title_color=NAVY, font_size=6.9)
            s_lines = sub.split("\n")
            c.setFont("Helvetica", 6.2)
            c.setFillColor(TEXT_MUTED)
            c.drawCentredString(bx + bw / 2, by + bh / 2 - 11, s_lines[0])
            if len(s_lines) > 1:
                c.drawCentredString(bx + bw / 2, by + bh / 2 - 19, s_lines[1])
            if i < 4:
                draw_arrow_h(c, bx + bw + 1, bx + bw + gap - 1, by + bh / 2, color=VIOLET)

    elif kind == "cnn_layers":
        layers = [
            (36, 60, "Input\n224×224", SLATE_BG, NAVY),
            (32, 52, "Conv\n+ ReLU", CYAN_SOFT, CYAN),
            (26, 42, "Max\nPool", VIOLET_SOFT, VIOLET),
            (32, 34, "Conv\n+ ReLU", CYAN_SOFT, CYAN),
            (24, 26, "Pool", VIOLET_SOFT, VIOLET),
            (30, 46, "FC\nDense", ORANGE_SOFT, ORANGE),
            (54, 28, "Softmax\nClass", EMERALD_SOFT, EMERALD),
        ]
        total_w = sum(l[0] for l in layers) + 18 * (len(layers) - 1)
        cx = inner_x + (inner_w - total_w) / 2
        mid_y = inner_y + inner_h / 2 + 2
        for i, (lw, lh, lbl, bg, st) in enumerate(layers):
            c.setFillColor(bg); c.setStrokeColor(st); c.setLineWidth(1.2)
            c.roundRect(cx, mid_y - lh / 2, lw, lh, 3, stroke=1, fill=1)
            c.setFont("Helvetica-Bold", 6.1); c.setFillColor(NAVY)
            parts = lbl.split("\n")
            if len(parts) == 2:
                c.drawCentredString(cx + lw / 2, mid_y + 2, parts[0])
                c.drawCentredString(cx + lw / 2, mid_y - 7, parts[1])
            else:
                c.drawCentredString(cx + lw / 2, mid_y - 2, lbl)
            if i < len(layers) - 1:
                draw_arrow_h(c, cx + lw + 1, cx + lw + 17, mid_y, NAVY, 1.0)
            cx += lw + 18

    elif kind == "pid_loop":
        mid_y = inner_y + inner_h * 0.62
        draw_box(c, inner_x, mid_y - 16, 68, 32, "TARGET", "Desired Pose", ORANGE_SOFT, ORANGE, font_size=7.0)
        # Summing junction
        jx = inner_x + 92
        c.setFillColor(colors.white); c.setStrokeColor(NAVY); c.setLineWidth(1.3)
        c.circle(jx, mid_y, 10, stroke=1, fill=1)
        c.setFont("Helvetica-Bold", 9); c.setFillColor(NAVY); c.drawCentredString(jx, mid_y - 3, "Σ")
        draw_arrow_h(c, inner_x + 68, jx - 10, mid_y, ORANGE)
        draw_box(c, jx + 28, mid_y - 18, 92, 36, "PID CONTROLLER", "P + I + D Gains", VIOLET_SOFT, VIOLET, font_size=6.8)
        draw_arrow_h(c, jx + 10, jx + 28, mid_y, NAVY)
        draw_box(c, jx + 142, mid_y - 18, 94, 36, "ACTUATORS", "Servo / DC Motors", CYAN_SOFT, CYAN, font_size=6.9)
        draw_arrow_h(c, jx + 120, jx + 142, mid_y, NAVY)
        draw_box(c, jx + 258, mid_y - 18, 92, 36, "ROBOT ARM", "End Effector", EMERALD_SOFT, EMERALD, font_size=6.9)
        draw_arrow_h(c, jx + 236, jx + 258, mid_y, NAVY)
        # Feedback sensors loop
        fb_y = inner_y + 14
        end_x = jx + 304
        c.saveState()
        c.setStrokeColor(EMERALD); c.setLineWidth(1.3)
        c.line(end_x, mid_y - 18, end_x, fb_y)
        c.line(end_x, fb_y, jx, fb_y)
        draw_arrow_v(c, jx, fb_y, mid_y - 10, EMERALD)
        draw_box(c, inner_x + inner_w / 2 - 82, fb_y - 10, 164, 20, "SENSORS FEEDBACK (Encoders • IMU • LiDAR)", fill=EMERALD_SOFT, stroke=EMERALD, title_color=EMERALD, font_size=6.5)
        c.restoreState()

    elif kind == "erp_hub":
        # Central ERP DB hub surrounded by 6 connected enterprise modules
        cx = inner_x + inner_w / 2
        cy = inner_y + inner_h / 2
        modules = [
            (cx - 195, cy + 20, "FINANCE & ACCOUNTS", CYAN_SOFT, CYAN),
            (cx - 195, cy - 38, "HR & PAYROLL", VIOLET_SOFT, VIOLET),
            (cx + 85, cy + 20, "INVENTORY / SCM", ORANGE_SOFT, ORANGE),
            (cx + 85, cy - 38, "CRM & SALES", EMERALD_SOFT, EMERALD),
        ]
        c.saveState()
        c.setStrokeColor(NAVY); c.setLineWidth(1.2)
        for mx, my, _, _, _ in modules:
            c.line(mx + (110 if mx < cx else 0), my + 13, cx, cy)
        c.restoreState()
        for mx, my, lbl, bg, st in modules:
            draw_box(c, mx, my, 110, 26, lbl, fill=bg, stroke=st, title_color=NAVY, font_size=6.8)
        draw_box(c, cx - 58, cy - 26, 116, 52, "CENTRAL ERP", "", fill=NAVY, stroke=CYAN, title_color=colors.white, font_size=8.0)
        c.setFillColor(colors.HexColor("#7DD3FC"))
        c.setFont("Helvetica-Bold", 6.5)
        c.drawCentredString(cx, cy - 10, "Single Shared DB")
        c.setFont("Helvetica", 6.1)
        c.setFillColor(colors.HexColor("#CBD5E1"))
        c.drawCentredString(cx, cy - 19, "Real-Time Sync")

    else:
        # Clean generic 4-box flow fallback
        steps = [
            ("STEP 1", "Input / Define", CYAN_SOFT, CYAN),
            ("STEP 2", "Analyze / Design", VIOLET_SOFT, VIOLET),
            ("STEP 3", "Implement / Build", ORANGE_SOFT, ORANGE),
            ("STEP 4", "Verify / Deliver", EMERALD_SOFT, EMERALD),
        ]
        gap = 12
        bw = (inner_w - gap * 3) / 4
        bh = 44
        by = inner_y + (inner_h - bh) / 2
        for i, (t, sub, bg, st) in enumerate(steps):
            bx = inner_x + i * (bw + gap)
            draw_box(c, bx, by, bw, bh, t, sub, fill=bg, stroke=st, title_color=NAVY, font_size=7.4)
            if i < 3:
                draw_arrow_h(c, bx + bw + 1, bx + bw + gap - 1, by + bh / 2, color=NAVY)


# ============================================================
# Subject Catalogue (12 Verified Subjects — 100% Distinct!)
# ============================================================
SUBJECTS = [
    {
        "slug": "cse-sem-7-pec-cs701b",
        "department": "CSE (Regular)",
        "semester": 7,
        "paperCode": "PEC-CS701B",
        "paperName": "Cloud Computing",
        "paperType": "Theory",
        "subtitle": "Virtualization, Service Models & Deployment Architectures",
        "unit1": {
            "title": "UNIT 1 — VIRTUALIZATION & CLOUD FUNDAMENTALS",
            "term": "Cloud Computing",
            "definition": "Cloud computing is the on-demand delivery of computing power, storage, databases, and applications over the internet with pay-as-you-go pricing instead of owning physical servers.",
            "shortQ": ("Define Hypervisor in Cloud Computing.", "2 Marks", "A hypervisor (Virtual Machine Monitor) is software that creates, isolates, and manages multiple virtual machines (VMs) running concurrently on a single physical host server."),
            "descQ": ("What is virtualization in cloud computing? Compare Type 1 and Type 2 hypervisors with a suitable diagram.", "5 Marks", "Virtualization creates multiple isolated virtual machines on a single physical server to maximize hardware utilization, accelerate deployment, and isolate faults.", [
                "Type 1 (Bare-Metal): Runs directly on physical hardware (e.g., VMware ESXi, KVM, Hyper-V) for enterprise production performance.",
                "Type 2 (Hosted): Runs on top of a host operating system (e.g., VirtualBox, VMware Workstation) for testing and labs.",
                "Resource Pooling: CPU, RAM, and storage are dynamically allocated to workloads on demand.",
                "Snapshots & Live Migration: Running VMs can be backed up or shifted between servers with minimal downtime."
            ], "An e-commerce company runs separate web, payment, and analytics VMs on one physical cluster to scale during festival traffic."),
            "diagram": ("cloud_stack", "Hypervisor Virtualization Stack & Deployment Models"),
            "conclusion": "Virtualization forms the technical backbone of elastic, multi-tenant cloud infrastructure.",
            "table": [["Criteria", "Type 1 (Bare-Metal)", "Type 2 (Hosted)"], ["Runs On", "Physical Hardware", "Host OS"], ["Performance", "High / Low Overhead", "Moderate"], ["Examples", "ESXi, KVM, Hyper-V", "VirtualBox, Workstation"]],
        },
        "unit2": {
            "title": "UNIT 2 — CLOUD SERVICE & DEPLOYMENT MODELS",
            "term": "SPI Service Model",
            "definition": "Cloud services are structured into three primary layers — IaaS, PaaS, and SaaS — based on how much infrastructure and software is managed by the provider versus the customer.",
            "shortQ": ("What is a Hybrid Cloud?", "2 Marks", "A hybrid cloud combines private and public cloud environments so sensitive data remains on internal servers while variable workloads burst elastically into the public cloud."),
            "descQ": ("Explain IaaS, PaaS, and SaaS with a shared responsibility diagram, and compare deployment models.", "5 Marks", "Each service model balances control against convenience, while deployment models define who owns and accesses the underlying cloud infrastructure.", [
                "IaaS (Infrastructure as a Service): Virtual machines, storage, and networking (customer manages OS and applications).",
                "PaaS (Platform as a Service): Managed runtime and deployment environment (customer focuses strictly on application code).",
                "SaaS (Software as a Service): Complete browser-based software delivered ready for end users.",
                "Public / Private / Hybrid: Shared third-party cloud, single-org dedicated cloud, and linked combined deployment."
            ], "A college keeps confidential student exam records in a private cloud while hosting public course notices on a public cloud."),
            "diagram": ("cloud_models", "Cloud Shared Responsibility Matrix (On-Prem → SaaS)"),
            "conclusion": "Selecting the right service and deployment model optimizes cost, governance, and scaling speed.",
            "table": [["Model", "Customer Manages", "Provider Manages"], ["IaaS", "OS, Runtime, App, Data", "Hardware, Virtualization"], ["PaaS", "App & Data Only", "OS, Runtime, Hardware"], ["SaaS", "User Access & Config", "Entire Stack"]],
        },
        "revision": [
            "Five NIST traits: on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.",
            "Type 1 hypervisor = bare-metal (production data centers); Type 2 = hosted (desktop/lab).",
            "IaaS offers maximum control; PaaS speeds up development; SaaS requires zero installation.",
            "Hybrid cloud balances strict privacy compliance with elastic public scaling.",
        ],
    },
    {
        "slug": "cse-sem-7-pec-cs702e",
        "department": "CSE (Regular)",
        "semester": 7,
        "paperCode": "PEC-CS702E",
        "paperName": "Cyber Security",
        "paperType": "Theory",
        "subtitle": "Security Principles, Threats, Cryptography & Defense",
        "unit1": {
            "title": "UNIT 1 — SECURITY PRINCIPLES & THREAT LANDSCAPE",
            "term": "CIA Triad",
            "definition": "The CIA Triad is the foundational cybersecurity model comprising Confidentiality, Integrity, and Availability — ensuring data stays private, unaltered, and accessible when needed.",
            "shortQ": ("Define Network Security.", "2 Marks", "Network security refers to the policies, technologies, and monitoring practices used to protect computer networks and transmitted data from unauthorized access, misuse, and cyber threats."),
            "descQ": ("Explain the CIA Triad with a suitable diagram and outline three common cyber threats with prevention controls.", "5 Marks", "Every security architecture protects systems around confidentiality, integrity, and availability against both external attackers and insider errors.", [
                "Confidentiality: Prevents unauthorized reading via encryption, MFA, and least-privilege access control.",
                "Integrity: Prevents tampering via cryptographic hashing (SHA-256) and digital signatures.",
                "Availability: Keeps services online using redundancy, offline backups, and DDoS mitigation.",
                "Common Threats: Phishing (use awareness + MFA), Ransomware (offline backups + patching), SQL Injection (parameterized queries)."
            ], "HTTPS protects a banking login by encrypting credentials (confidentiality) and validating the bank's TLS certificate (integrity)."),
            "diagram": ("cia_triad", "The CIA Triad & Core Security Controls"),
            "conclusion": "Balanced protection across all three pillars builds resilient, trustworthy information systems.",
            "table": [["Threat", "Primary Impact", "Key Countermeasure"], ["Phishing", "Confidentiality", "MFA & User Awareness"], ["Ransomware", "Availability / Integrity", "Offline Backups & Patching"], ["SQL Injection", "Integrity / Confidentiality", "Parameterized Queries"]],
        },
        "unit2": {
            "title": "UNIT 2 — CRYPTOGRAPHY & NETWORK PROTECTION",
            "term": "Cryptography",
            "definition": "Cryptography transforms readable plaintext into unreadable ciphertext using mathematical algorithms and keys so unauthorized observers cannot read sensitive messages.",
            "shortQ": ("What is a Digital Signature?", "2 Marks", "A digital signature is a cryptographic value created using the sender's private key and verified with their public key, proving authenticity and message integrity."),
            "descQ": ("Differentiate between symmetric and asymmetric encryption and explain how TLS/firewalls protect networks.", "5 Marks", "Symmetric cryptography uses a single shared secret key for fast bulk encryption, while asymmetric cryptography uses a linked public/private key pair to solve key exchange.", [
                "Symmetric (e.g., AES): Very fast, ideal for encrypting large files and sessions, requires secure key sharing.",
                "Asymmetric (e.g., RSA / ECC): Slower, solves secure key exchange and enables digital signatures.",
                "Firewall: Inspects incoming and outgoing network packets against security rules to block unauthorized traffic.",
                "Defense in Depth: Layers firewalls, IDS/IPS, patching, encryption, and least privilege together."
            ], "TLS/HTTPS uses asymmetric RSA/ECDHE to negotiate a session key, then fast symmetric AES to encrypt page traffic."),
            "diagram": ("auth_flow", "Cryptographic Encryption & Protected Transit Flow"),
            "conclusion": "Combining asymmetric key exchange with symmetric AES encryption delivers both strong security and high speed.",
            "table": [["Feature", "Symmetric (AES)", "Asymmetric (RSA/ECC)"], ["Keys Used", "1 Shared Secret Key", "Public + Private Key Pair"], ["Speed", "Very Fast (Bulk Data)", "Slower (Key Exchange)"], ["Primary Use", "Session / Disk Encryption", "Key Exchange & Signatures"]],
        },
        "revision": [
            "CIA Triad = Confidentiality (privacy), Integrity (accuracy), Availability (uptime).",
            "Symmetric = single shared key (fast); Asymmetric = public + private keys (secure exchange).",
            "Pair SHA-256 hashing with digital signatures to detect tampered files.",
            "Offline backups remain the strongest recovery control against ransomware attacks.",
        ],
    },
    {
        "slug": "cse-sem-7-oeccs701b",
        "department": "CSE (Regular)",
        "semester": 7,
        "paperCode": "OECCS701B",
        "paperName": "Multimedia Systems",
        "paperType": "Theory",
        "subtitle": "Digital Media Representation, Compression & Streaming",
        "unit1": {
            "title": "UNIT 1 — MULTIMEDIA DATA & COMPRESSION BASICS",
            "term": "Multimedia System",
            "definition": "A multimedia system integrates text, graphics, audio, images, and video digitally into a synchronized interactive experience for storage, transmission, and playback.",
            "shortQ": ("Distinguish Spatial and Temporal Redundancy.", "2 Marks", "Spatial redundancy exists when neighboring pixels in a single image share similar colors, whereas temporal redundancy exists when consecutive video frames share static backgrounds."),
            "descQ": ("Explain the multimedia compression pipeline and compare lossless vs lossy compression techniques.", "5 Marks", "Compression reduces storage requirements and network bandwidth by removing statistical or perceptual redundancy from raw digital media.", [
                "Lossless Compression: Restores the exact original bits after decompression (e.g., PNG, FLAC, Huffman, LZW).",
                "Lossy Compression: Discards minor details humans barely perceive for much smaller sizes (e.g., JPEG, MP3, H.264).",
                "Transform & Quantization: Converts spatial data to frequency coefficients and drops high-frequency noise.",
                "Entropy Coding: Assigns shorter binary codes to frequent symbols for compact bitstreams."
            ], "A UI screenshot suits PNG (lossless crisp text), while a camera photograph suits JPEG (lossy smaller size)."),
            "diagram": ("multimedia_pipe", "Multimedia Encoding & Compression Pipeline"),
            "conclusion": "Choosing lossless vs lossy coding depends on whether exact fidelity or compact file size is critical.",
            "table": [["Type", "Exact Recovery?", "Typical Formats / Algorithms"], ["Lossless", "Yes (100% Bit-exact)", "PNG, FLAC, GIF, Huffman, LZW"], ["Lossy", "No (Perceptual)", "JPEG, MP3, AAC, H.264 / MP4"]],
        },
        "unit2": {
            "title": "UNIT 2 — AUDIO SAMPLING & VIDEO CODING",
            "term": "Nyquist Sampling Theorem",
            "definition": "To reconstruct an analog audio signal accurately without aliasing distortion, it must be sampled at least twice its highest frequency component (fs ≥ 2 × fmax).",
            "shortQ": ("Why does CD audio use a 44.1 kHz sampling rate?", "2 Marks", "Human hearing reaches roughly 20 kHz, so by Nyquist's theorem sampling must exceed 40 kHz; 44.1 kHz prevents aliasing safely."),
            "descQ": ("Explain how I, P, and B frames compress video streams using a Group of Pictures (GOP) diagram.", "5 Marks", "Modern video codecs achieve massive compression ratios by storing differences across frames instead of full images every frame.", [
                "I-Frame (Intra-coded): Complete standalone reference image encoded without other frames.",
                "P-Frame (Predicted): Stores only motion vectors and differences from a previous I or P frame.",
                "B-Frame (Bidirectional): References both past and future frames for maximum compression efficiency.",
                "Streaming Benefit: Adaptive bitrate video combines GOP structure with buffering for smooth playback."
            ], "Video conferencing apps stream live lectures efficiently using H.264 I/P/B frame compression."),
            "diagram": ("video_gop", "Video Compression — Group of Pictures (I / P / B Frames)"),
            "conclusion": "GOP prediction enables HD video streaming over modest consumer internet bandwidth.",
            "table": [["Frame Type", "Dependencies", "Compression Ratio"], ["I-Frame", "None (Self-contained)", "Lowest"], ["P-Frame", "Previous I or P Frame", "Medium"], ["B-Frame", "Past + Future Frames", "Highest"]],
        },
        "revision": [
            "Lossless preserves every bit (PNG, FLAC, Huffman); Lossy drops imperceptible detail (JPEG, MP3).",
            "Nyquist theorem: Sampling rate fs ≥ 2 × fmax prevents aliasing distortion.",
            "Spatial redundancy = within one image; Temporal redundancy = across consecutive video frames.",
            "I-frame = standalone reference; P-frame = forward prediction; B-frame = bidirectional prediction.",
        ],
    },
    {
        "slug": "cse-sem-7-hsmc701",
        "department": "CSE (Regular)",
        "semester": 7,
        "paperCode": "HSMC701",
        "paperName": "Project Management and Entrepreneurship",
        "paperType": "Theory",
        "subtitle": "Project Planning, Risk, Budgeting & Venture Building",
        "unit1": {
            "title": "UNIT 1 — PROJECT LIFE CYCLE & SCHEDULING",
            "term": "Project Management",
            "definition": "Project management applies structured knowledge, skills, tools, and techniques to plan, execute, monitor, and close a temporary endeavor meeting defined scope, time, and budget goals.",
            "shortQ": ("What is the Triple Constraint in Project Management?", "2 Marks", "The Triple Constraint links Scope, Time, and Cost with Quality at the center — altering one constraint typically requires adjusting at least one other."),
            "descQ": ("Explain the five project management phases and illustrate scheduling with a Gantt chart and CPM network.", "5 Marks", "Every structured project moves from goal definition through formal handover while continuously controlling variances against baseline plans.", [
                "Initiation: Define objective, feasibility, project charter, and stakeholders.",
                "Planning: Build Work Breakdown Structure (WBS), Gantt/CPM schedule, budget, and risk register.",
                "Execution: Allocate resources, coordinate teams, and produce deliverables.",
                "Monitoring & Control: Measure progress against baselines (PV, EV, AC) and manage change requests.",
                "Closure: Formal handover, resource release, and lessons-learned documentation."
            ], "Adding extra software modules (scope) normally extends the delivery deadline (time) or raises development costs."),
            "diagram": ("gantt_cpm", "Sample Gantt Schedule & CPM Critical Path Network"),
            "conclusion": "Disciplined scheduling and critical-path tracking protect deadlines without sacrificing quality.",
            "table": [["Phase", "Primary Output", "Core Focus"], ["Initiation", "Project Charter", "Goals & Feasibility"], ["Planning", "WBS, Gantt, Budget", "Roadmap & Risk"], ["Execution / Monitor", "Deliverables & Reports", "Cost / Time Control"]],
        },
        "unit2": {
            "title": "UNIT 2 — RISK MANAGEMENT & ENTREPRENEURSHIP",
            "term": "Entrepreneurship",
            "definition": "Entrepreneurship is the process of identifying a real market problem, designing a viable solution, mobilizing resources, and managing business risk to create a sustainable venture.",
            "shortQ": ("Define Break-Even Point.", "2 Marks", "Break-even point is the sales volume where total revenue equals total fixed plus variable costs (Break-Even = Fixed Costs ÷ Contribution Margin per unit)."),
            "descQ": ("Explain the steps in project risk management and outline the core sections of a business plan.", "5 Marks", "Systematic risk planning minimizes schedule/cost surprises, while a structured business plan aligns teams, mentors, and investors.", [
                "Risk Identification & Analysis: List potential threats and rank probability versus impact.",
                "Risk Response Strategies: Avoid, Mitigate, Transfer (insurance/contracts), or Accept.",
                "Earned Value Basics: Compare Planned Value (PV), Earned Value (EV), and Actual Cost (AC).",
                "Business Plan Sections: Executive summary, problem/solution, target market, revenue model, operations, and financial forecast."
            ], "A campus SaaS startup tests a small MVP with one department before investing heavily in full-scale marketing."),
            "diagram": ("lifecycle", "Five-Phase Project Management Life Cycle"),
            "conclusion": "Combining proactive risk mitigation with validated MVP execution increases both project and venture success.",
            "table": [["Risk Strategy", "Meaning", "Example"], ["Avoid", "Eliminate root cause", "Switch unstable vendor"], ["Mitigate", "Reduce impact/chance", "Add automated backups"], ["Transfer", "Shift financial risk", "Service contract / Insurance"]],
        },
        "revision": [
            "Five phases: Initiation → Planning → Execution → Monitoring & Control → Closure.",
            "Triple Constraint: Scope, Time, and Cost directly govern overall Quality.",
            "Risk response toolkit: Avoid, Mitigate, Transfer, or Accept.",
            "Break-Even Point = Fixed Costs ÷ (Selling Price − Variable Cost per unit).",
        ],
    },
    {
        "slug": "cse-cs-sem-7-pecicb701a",
        "department": "CSE-CS",
        "semester": 7,
        "paperCode": "PECICB701A",
        "paperName": "Digital Forensics",
        "paperType": "Theory",
        "subtitle": "Evidence Acquisition, Preservation & Investigation",
        "unit1": {
            "title": "UNIT 1 — INTRODUCTION TO DIGITAL FORENSICS",
            "term": "Digital Forensics",
            "definition": "Digital Forensics is the science of finding, collecting, saving, examining and presenting data from computers, mobiles, networks and other digital devices so that it can be used as evidence in a court of law.",
            "shortQ": ("Who can use computer forensic evidence?", "2 Marks", "Police and law enforcement agencies, courts/lawyers/judges, companies (insider leaks), military and intelligence agencies, and insurance/banking investigators."),
            "descQ": ("What is Digital Forensics? What is the role of a forensics investigator? Illustrate the investigation lifecycle.", "5 Marks", "Simple idea: It is like a detective's work, but the crime scene is a computer or phone. Computer forensics started in the 1980s, mainly to investigate financial fraud and early hacking cases, and has grown to cover mobiles, networks, and the cloud.", [
                "Identify: Find which devices and data may hold evidence.",
                "Preserve: Protect the evidence so it does not change (make a copy, use a writeblocker).",
                "Examine and Analyse: Search files, deleted data, logs, emails and internet history to find what happened.",
                "Report: Write a clear report and explain the findings in court as an expert witness.",
                "Follow rules: Stay neutral, protect privacy and keep a proper chain of custody."
            ], "Police investigate fraud, hacking and cyber stalking, while companies investigate insider theft, data leaks and employee misuse."),
            "diagram": ("forensics_cycle", "Digital Forensic Investigation Lifecycle & Chain of Custody"),
            "conclusion": "Following strict preservation and chain-of-custody discipline keeps digital findings admissible in court.",
            "table": [["Stage", "Investigator Action", "Critical Safeguard"], ["Identify", "Locate relevant devices", "Document scene & labels"], ["Preserve", "Create forensic copy", "Hardware writeblocker"], ["Report", "Explain findings clearly", "Neutral expert testimony"]],
        },
        "unit2": {
            "title": "UNIT 2 — ELECTRONIC EVIDENCE & MEDIA HANDLING",
            "term": "Electronic (digital) evidence",
            "definition": "Electronic (digital) evidence is any information stored or sent in digital form that can help prove or disprove a fact in a case.",
            "shortQ": ("List four examples of electronic media.", "2 Marks", "Hard disk, SSD, pen drive, memory card, CD/DVD, mobile phone, SIM card, server, cloud storage, and CCTV recorder."),
            "descQ": ("Explain electronic evidence and describe the collection, searching, and storage of electronic media.", "5 Marks", "Electronic evidence is easy to change or delete, can be copied exactly (a perfect copy is possible), and is often hidden, deleted or encrypted.", [
                "Collection: Photograph the scene, label every device, switch off or isolate it carefully, and make a forensic copy.",
                "Searching: Work only on the copy. Search by keywords, file type, date and time, deleted files and hidden areas.",
                "Storage: Keep the original in a sealed, labelled bag in a safe place, away from heat, water and magnets. Record every person who handles it."
            ], "Emails, chat messages, documents, photos, videos, call records, log files, browser history, and bank records."),
            "diagram": ("evidence_chain", "Electronic Evidence Handling & Storage Workflow"),
            "conclusion": "Investigators must never examine an original storage device — always work exclusively on a verified forensic copy.",
            "table": [["Phase", "Key Practice", "What to Avoid"], ["Collection", "Photograph & label", "Altering timestamps"], ["Searching", "Analyze verified copy", "Touching original media"], ["Storage", "Sealed bag + logbook", "Heat, water, magnets"]],
        },
        "revision": [
            "Investigator roles: Identify → Preserve (writeblocker) → Examine & Analyse → Report → Follow rules.",
            "Early computer forensics began in the 1980s for financial fraud and early hacking cases.",
            "Never examine the original device — always work strictly on a verified forensic copy.",
            "Store originals sealed, labelled, away from heat, water, and magnets with chain of custody.",
        ],
    },
    {
        "slug": "cse-cs-sem-7-pecicb702b",
        "department": "CSE-CS",
        "semester": 7,
        "paperCode": "PECICB702B",
        "paperName": "Malware Analysis",
        "paperType": "Theory",
        "subtitle": "Malware Types, Static/Dynamic Analysis & Detection",
        "unit1": {
            "title": "UNIT 1 — MALWARE TAXONOMY & BEHAVIOR",
            "term": "Malware",
            "definition": "Malware (malicious software) is any program designed to disrupt systems, steal sensitive data, bypass authentication, or gain unauthorized control over a computer or network.",
            "shortQ": ("How does a Virus differ from a Worm?", "2 Marks", "A virus attaches to a host file and requires user execution to spread, whereas a worm self-replicates across networks automatically without user interaction."),
            "descQ": ("Explain the main types of malware and how analysts isolate and inspect suspicious samples safely.", "5 Marks", "Recognizing how malware propagates, persists, and hides enables accurate containment, eradication, and detection rules.", [
                "Virus & Worm: File-attaching parasites vs self-propagating network malware.",
                "Trojan: Disguises itself as useful software to deliver a hidden malicious payload.",
                "Ransomware: Encrypts victim files and demands payment for decryption keys.",
                "Spyware / Keylogger: Secretly captures credentials, keystrokes, or screenshots.",
                "Rootkit: Hides malicious processes or drivers deep inside the operating system."
            ], "A fake invoice attachment containing a Trojan dropper downloads ransomware onto an employee laptop."),
            "diagram": ("malware_arch", "Malware Analysis Lab Architecture (Static + Dynamic)"),
            "conclusion": "Combined static and dynamic inspection reveals both malware structure and live malicious behavior.",
            "table": [["Type", "Propagation / Trick", "Primary Goal"], ["Worm", "Self-spreads over network", "Rapid infection / DoS"], ["Trojan", "Fake benign app", "Backdoor / Dropper"], ["Ransomware", "Phishing / Exploit", "Extortion via encryption"]],
        },
        "unit2": {
            "title": "UNIT 2 — STATIC VS DYNAMIC ANALYSIS & IOCs",
            "term": "Indicators of Compromise (IOCs)",
            "definition": "IOCs are observable forensic artifacts — such as malicious file hashes, domains, C2 IP addresses, mutex names, and registry keys — used to detect and block malware.",
            "shortQ": ("Why take a clean VM snapshot before dynamic analysis?", "2 Marks", "A clean snapshot allows analysts to revert the infected sandbox immediately back to its safe baseline state after observing live malware execution."),
            "descQ": ("Compare basic static and dynamic malware analysis and describe key safety controls in a lab VM.", "5 Marks", "Analysts inspect hashes and headers before carefully detonating a sample inside an isolated virtual sandbox.", [
                "Static Analysis: SHA-256 hashing, readable strings, PE header inspection, and checking packed/obfuscated sections.",
                "Dynamic Analysis: Monitors file creation, Windows registry edits, spawned processes, and outbound C2 network calls.",
                "Lab Safety Controls: Disable shared folders, clipboard sharing, and live internet inside the analysis VM.",
                "Actionable Output: Extract IOCs to write YARA signatures, EDR rules, and firewall blocklists."
            ], "Extracting a repeated C2 domain from a sandbox capture enables immediate firewall blocking across the campus network."),
            "diagram": ("auth_flow", "Evidence-Safe Sample Handling & IOC Extraction"),
            "conclusion": "Never analyze unknown binaries on a production host; enforce strict isolation and snapshot reversion.",
            "table": [["Method", "Executes Sample?", "Typical Artifacts"], ["Static", "No", "SHA-256, Strings, Imports"], ["Dynamic", "Yes (Isolated VM)", "Registry, Processes, C2 IPs"]],
        },
        "revision": [
            "Virus needs a host file; Worm self-spreads across networks without user clicks.",
            "Static analysis = inspect without executing; Dynamic analysis = observe live in isolated VM.",
            "Key IOCs: file hashes, domains, C2 IPs, registry persistence keys, and mutexes.",
            "Always disable shared folders/clipboard and snapshot the clean VM before detonation.",
        ],
    },
    {
        "slug": "cse-cs-sem-7-hsmc701",
        "department": "CSE-CS",
        "semester": 7,
        "paperCode": "HSMC701",
        "paperName": "Project Management and Entrepreneurship",
        "paperType": "Theory",
        "subtitle": "Project Planning, Risk, Budgeting & Venture Building (PM&E)",
        "unit1": {
            "title": "UNIT 1 — PROJECT LIFE CYCLE & SCHEDULING",
            "term": "Project Management",
            "definition": "Project management applies structured knowledge, skills, tools, and techniques to plan, execute, monitor, and close a temporary endeavor meeting defined scope, time, and budget goals.",
            "shortQ": ("What is the Triple Constraint in Project Management?", "2 Marks", "The Triple Constraint links Scope, Time, and Cost with Quality at the center — altering one constraint typically requires adjusting at least one other."),
            "descQ": ("Explain the five project management phases and illustrate scheduling with a Gantt chart and CPM network.", "5 Marks", "Every structured project moves from goal definition through formal handover while continuously controlling variances against baseline plans.", [
                "Initiation: Define objective, feasibility, project charter, and stakeholders.",
                "Planning: Build Work Breakdown Structure (WBS), Gantt/CPM schedule, budget, and risk register.",
                "Execution: Allocate resources, coordinate teams, and produce deliverables.",
                "Monitoring & Control: Measure progress against baselines (PV, EV, AC) and manage change requests.",
                "Closure: Formal handover, resource release, and lessons-learned documentation."
            ], "Adding new audit modules to a security platform (scope) normally extends the delivery deadline (time) or raises development costs."),
            "diagram": ("gantt_cpm", "Sample Gantt Schedule & CPM Critical Path Network"),
            "conclusion": "Disciplined scheduling and critical-path tracking protect deadlines without sacrificing quality.",
            "table": [["Phase", "Primary Output", "Core Focus"], ["Initiation", "Project Charter", "Goals & Feasibility"], ["Planning", "WBS, Gantt, Budget", "Roadmap & Risk"], ["Execution / Monitor", "Deliverables & Reports", "Cost / Time Control"]],
        },
        "unit2": {
            "title": "UNIT 2 — RISK MANAGEMENT & ENTREPRENEURSHIP",
            "term": "Entrepreneurship",
            "definition": "Entrepreneurship is the process of identifying a real market problem, designing a viable solution, mobilizing resources, and managing business risk to create a sustainable venture.",
            "shortQ": ("Define Break-Even Point.", "2 Marks", "Break-even point is the sales volume where total revenue equals total fixed plus variable costs (Break-Even = Fixed Costs ÷ Contribution Margin per unit)."),
            "descQ": ("Explain the steps in project risk management and outline the core sections of a business plan.", "5 Marks", "Systematic risk planning minimizes schedule/cost surprises, while a structured business plan aligns teams, mentors, and investors.", [
                "Risk Identification & Analysis: List potential threats and rank probability versus impact.",
                "Risk Response Strategies: Avoid, Mitigate, Transfer (insurance/contracts), or Accept.",
                "Earned Value Basics: Compare Planned Value (PV), Earned Value (EV), and Actual Cost (AC).",
                "Business Plan Sections: Executive summary, problem/solution, target market, revenue model, operations, and financial forecast."
            ], "A student cybersecurity startup validates a small compliance-audit MVP with one college lab before full launch."),
            "diagram": ("lifecycle", "Five-Phase Project Management Life Cycle"),
            "conclusion": "Combining proactive risk mitigation with validated MVP execution increases both project and venture success.",
            "table": [["Risk Strategy", "Meaning", "Example"], ["Avoid", "Eliminate root cause", "Switch unstable vendor"], ["Mitigate", "Reduce impact/chance", "Add automated backups"], ["Transfer", "Shift financial risk", "Service contract / Insurance"]],
        },
        "revision": [
            "Five phases: Initiation → Planning → Execution → Monitoring & Control → Closure.",
            "Triple Constraint: Scope, Time, and Cost directly govern overall Quality.",
            "Risk response toolkit: Avoid, Mitigate, Transfer, or Accept.",
            "Break-Even Point = Fixed Costs ÷ (Selling Price − Variable Cost per unit).",
        ],
    },
    {
        "slug": "cse-cs-sem-7-oecicb701a",
        "department": "CSE-CS",
        "semester": 7,
        "paperCode": "OECICB701A",
        "paperName": "Soft Skill and Interpersonal Communication",
        "paperType": "Theory",
        "subtitle": "Communication, Teamwork, Presentations & Workplace Ethics",
        "unit1": {
            "title": "UNIT 1 — EFFECTIVE COMMUNICATION & BARRIERS",
            "term": "Interpersonal Communication",
            "definition": "Interpersonal communication is the two-way exchange of ideas, emotions, and feedback between individuals through verbal, non-verbal, and written channels.",
            "shortQ": ("Why is Feedback essential in the communication cycle?", "2 Marks", "Feedback confirms whether the receiver decoded the message as intended, closing the communication loop and preventing costly assumptions."),
            "descQ": ("Explain the 7 Cs of effective communication and identify barriers with a communication-cycle diagram.", "5 Marks", "Clear communication prevents misunderstandings, accelerates team coordination, and builds professional trust across stakeholders.", [
                "The 7 Cs: Clear, Concise, Concrete, Correct, Coherent, Complete, and Courteous.",
                "Active Listening: Maintain attention, avoid interrupting, paraphrase key points, and ask clarifying questions.",
                "Physical & Noise Barriers: Poor audio, environmental distractions, or crowded channels.",
                "Psychological & Cultural Barriers: Stress, confirmation bias, assumptions, or differing language nuances."
            ], "Summarizing a blocker in two concise sentences with the owner and deadline during stand-up exemplifies clear communication."),
            "diagram": ("comm_loop", "Two-Way Interpersonal Communication & Feedback Loop"),
            "conclusion": "Clear encoding paired with attentive feedback transforms one-way messages into shared understanding.",
            "table": [["Principle", "Meaning", "Workplace Example"], ["Concise", "Brief, no filler", "3-line incident summary"], ["Concrete", "Backed by facts", "Exact timestamp & metric"], ["Courteous", "Respectful tone", "Constructive PR review"]],
        },
        "unit2": {
            "title": "UNIT 2 — TEAMWORK, PRESENTATIONS & ETHICS",
            "term": "Conflict Resolution",
            "definition": "Conflict resolution is the constructive process of addressing disagreements transparently to reach mutually workable outcomes while preserving team respect.",
            "shortQ": ("What is Active Listening?", "2 Marks", "Active listening means giving undivided attention, observing non-verbal cues, paraphrasing what was heard, and asking clarifying questions before responding."),
            "descQ": ("Describe traits of an effective engineering team and key tips for confident technical presentations.", "5 Marks", "Technical competence builds products, while collaboration, emotional intelligence, and structured speaking sustain high-performing teams.", [
                "Teamwork Traits: Defined roles, psychological safety, transparent updates, and shared accountability.",
                "Constructive Feedback: Address observable work behaviors rather than criticizing personality.",
                "Presentation Structure: Open with purpose, limit slides to clean bullets, add diagrams, and keep steady pace.",
                "Time Management: Prioritize high-impact work using urgent/important matrices."
            ], "Replacing dense paragraphs on slides with 4 crisp points and one diagram keeps interviewers and professors engaged."),
            "diagram": ("lifecycle", "Structured Technical Presentation Flow (Hook → Proof → Q&A)"),
            "conclusion": "Consistent empathy, preparation, and concise delivery strengthen both leadership and workplace trust.",
            "table": [["Skill Area", "Best Practice", "Pitfall to Avoid"], ["Slides", "Bullets + diagram", "Wall-of-text paragraphs"], ["Feedback", "Specific & behavioral", "Personal criticism"], ["Meetings", "Agenda + action items", "Unfocused rambling"]],
        },
        "revision": [
            "7 Cs: Clear, Concise, Concrete, Correct, Coherent, Complete, and Courteous.",
            "Feedback closes the communication loop — without it, understanding is merely assumed.",
            "Active listening requires full focus, paraphrasing, and clarifying questions.",
            "Keep slides minimal, focus feedback on behavior, and prioritize urgent vs important tasks.",
        ],
    },
    {
        "slug": "cse-ai-sem-7-pec-ai701b",
        "department": "CSE-AI",
        "semester": 7,
        "paperCode": "PEC-AI701B",
        "paperName": "Computer Vision",
        "paperType": "Theory",
        "subtitle": "Image Processing, Feature Extraction & Object Recognition",
        "unit1": {
            "title": "UNIT 1 — DIGITAL IMAGE PROCESSING & FILTERING",
            "term": "Computer Vision",
            "definition": "Computer vision enables machines to capture, process, analyse, and interpret visual data from images and videos to make decisions or recognize objects automatically.",
            "shortQ": ("Which filter removes salt-and-pepper noise best?", "2 Marks", "The median filter removes isolated salt-and-pepper impulse noise effectively while preserving crisp object edges better than linear averaging filters."),
            "descQ": ("Explain image filtering, smoothing, and edge detection (Sobel vs Canny) with a vision pipeline diagram.", "5 Marks", "Spatial filtering modifies each pixel using a weighted neighborhood kernel to suppress noise, sharpen details, or extract structural boundaries.", [
                "Gaussian Smoothing: Reduces continuous random pixel noise gently while preserving overall shapes.",
                "Median Filter: Non-linear filter ideal for eliminating isolated salt-and-pepper noise.",
                "Sobel Operator: Computes horizontal (Gx) and vertical (Gy) intensity gradients to highlight strong edges.",
                "Canny Edge Detector: Multi-stage detector (smooth → gradient → non-max suppression → hysteresis thresholding)."
            ], "License-plate recognition removes camera noise and detects character edges before optical character reading."),
            "diagram": ("vision_pipeline", "Classical Computer Vision Processing Pipeline"),
            "conclusion": "Clean preprocessing and accurate edge extraction greatly improve downstream recognition reliability.",
            "table": [["Operator", "Type", "Primary Strength"], ["Gaussian", "Linear Smoothing", "Reduces Gaussian noise"], ["Median", "Non-linear", "Salt-and-pepper removal"], ["Canny", "Multi-stage Edge", "Crisp thin connected edges"]],
        },
        "unit2": {
            "title": "UNIT 2 — FEATURE EXTRACTION & CNN RECOGNITION",
            "term": "Feature Descriptor",
            "definition": "A feature descriptor encodes distinctive local patterns (corners, gradients, textures) into numerical vectors robust under scale, lighting, or rotation changes.",
            "shortQ": ("Define IoU (Intersection over Union).", "2 Marks", "IoU measures object-detection accuracy as the ratio of overlapping area between predicted and ground-truth bounding boxes divided by their combined union area."),
            "descQ": ("Compare classical feature descriptors with Convolutional Neural Networks (CNNs) using a layer diagram.", "5 Marks", "Classical methods rely on hand-crafted descriptors (SIFT/HOG/ORB), whereas CNNs learn hierarchical visual representations directly from labeled datasets.", [
                "Convolution Layers: Learn filters progressing from simple edges to textures and complete object parts.",
                "Pooling Layers: Downsample feature maps to cut computation and provide translation tolerance.",
                "Classical Descriptors: Remain effective for small datasets and low-compute embedded targets.",
                "Evaluation Metrics: Classification uses accuracy/F1; object detection uses IoU and mAP."
            ], "Medical imaging CNNs highlight suspicious regions across stacked convolutional feature maps to aid screening."),
            "diagram": ("cnn_layers", "Convolutional Neural Network (CNN) Recognition Layers"),
            "conclusion": "CNNs dominate large-scale vision benchmarks, while classical descriptors excel in resource-constrained settings.",
            "table": [["Approach", "Feature Design", "Data Need"], ["SIFT / HOG / ORB", "Hand-crafted", "Low / Small datasets"], ["CNN / Deep Vision", "Learned automatically", "Medium to Large"]],
        },
        "revision": [
            "Median filter removes salt-and-pepper noise; Gaussian smooths continuous random noise.",
            "Canny edge detector yields thin connected edges via hysteresis thresholding.",
            "Hand-crafted descriptors (SIFT, HOG, ORB) vs learned hierarchical CNN features.",
            "IoU measures overlap accuracy between predicted and ground-truth detection boxes.",
        ],
    },
    {
        "slug": "cse-ai-sem-7-pec-ai702a",
        "department": "CSE-AI",
        "semester": 7,
        "paperCode": "PEC-AI702A",
        "paperName": "Robotics",
        "paperType": "Theory",
        "subtitle": "Sensors, Actuators, Kinematics & Feedback Control",
        "unit1": {
            "title": "UNIT 1 — ROBOT ARCHITECTURE, SENSORS & ACTUATORS",
            "term": "Degrees of Freedom (DOF)",
            "definition": "Degrees of Freedom denote the number of independent joints or motions a robotic manipulator or mobile platform can execute to reach a desired position and orientation.",
            "shortQ": ("Differentiate Proprioceptive and Exteroceptive sensors.", "2 Marks", "Proprioceptive sensors measure internal robot state (encoders, IMUs), while exteroceptive sensors perceive the external environment (LiDAR, cameras, ultrasonic)."),
            "descQ": ("Explain sensors vs actuators in robotics and outline how electric, hydraulic, and pneumatic actuators differ.", "5 Marks", "Sensors provide perception of state and surroundings, while actuators convert electrical, hydraulic, or pneumatic energy into controlled physical motion.", [
                "Internal Sensors: Joint encoders, potentiometers, and IMUs track angle, speed, and tilt.",
                "External Sensors: LiDAR, ultrasonic, cameras, and force sensors detect obstacles and objects.",
                "Electric Actuators (DC/Servo/Stepper): Clean, precise, ideal for mobile and lab robots.",
                "Hydraulic & Pneumatic: High force output for heavy industrial lifting and rapid gripping."
            ], "An autonomous delivery bot uses wheel encoders to estimate distance and LiDAR to avoid hallway obstacles."),
            "diagram": ("pid_loop", "Closed-Loop Sense–Plan–Act & PID Robot Control"),
            "conclusion": "Pairing accurate sensing with appropriate actuation ensures responsive, safe physical interaction.",
            "table": [["Actuator", "Strength", "Typical Application"], ["Electric (Servo)", "High precision, clean", "Lab / Cobot arms"], ["Hydraulic", "Very high force", "Heavy industrial lift"], ["Pneumatic", "Fast, lightweight", "Pick-and-place grippers"]],
        },
        "unit2": {
            "title": "UNIT 2 — KINEMATICS & PID CONTROL BASICS",
            "term": "Forward vs Inverse Kinematics",
            "definition": "Forward kinematics computes end-effector pose from known joint angles, whereas inverse kinematics solves the required joint angles needed to reach a target pose.",
            "shortQ": ("What role does the Derivative (D) term play in PID control?", "2 Marks", "The Derivative term reacts to the rate of error change, providing damping that reduces overshoot and settles oscillation smoothly."),
            "descQ": ("Compare forward and inverse kinematics and explain the role of P, I, and D terms in closed-loop control.", "5 Marks", "Kinematics models geometric motion without considering forces, while PID feedback continuously drives tracking error toward zero.", [
                "Forward Kinematics: Direct computation using DH parameters with a unique end-effector pose.",
                "Inverse Kinematics: More challenging; may produce multiple solutions or workspace singularities.",
                "Proportional (P): Reacts immediately to current error magnitude.",
                "Integral (I): Eliminates persistent steady-state offset over time.",
                "Derivative (D): Damps rapid error swings to minimize overshoot."
            ], "A robotic pick-and-place arm solves inverse kinematics to align above a box, then PID control stops smoothly."),
            "diagram": ("lifecycle", "Kinematics Motion Pipeline (Target → IK → Control → Pose)"),
            "conclusion": "Well-tuned PID feedback turns kinematic paths into accurate, smooth physical robot motion.",
            "table": [["PID Term", "Responds To", "Primary Effect"], ["P (Proportional)", "Present error", "Fast response"], ["I (Integral)", "Accumulated error", "Removes steady offset"], ["D (Derivative)", "Rate of change", "Reduces overshoot"]],
        },
        "revision": [
            "Sense → Plan → Act loop links sensors, controller algorithms, and actuators.",
            "Internal sensors = robot state (encoders/IMU); External sensors = world (LiDAR/camera).",
            "Forward kinematics = joint angles → pose; Inverse = target pose → joint angles.",
            "PID: P = present error, I = accumulated steady error, D = rate-of-change damping.",
        ],
    },
    {
        "slug": "cse-ai-sem-7-oec-ai701c",
        "department": "CSE-AI",
        "semester": 7,
        "paperCode": "OEC-AI701C",
        "paperName": "E-commerce and ERP",
        "paperType": "Theory",
        "subtitle": "Enterprise Architecture, ERP Modules & Digital Commerce",
        "unit1": {
            "title": "UNIT 1 — E-COMMERCE BUSINESS MODELS",
            "term": "E-Commerce",
            "definition": "Electronic commerce involves buying, selling, marketing, and servicing goods or information over computer networks, supported by digital payments, logistics, and security.",
            "shortQ": ("Give one example each of B2B and C2C e-commerce.", "2 Marks", "B2B: A manufacturer buying raw components via an enterprise supplier portal. C2C: Individuals trading second-hand items through a peer marketplace."),
            "descQ": ("Explain B2B, B2C, C2C, and C2B e-commerce models and outline the online order-fulfillment flow.", "5 Marks", "E-commerce models are classified by the parties transacting online and how digital value is exchanged.", [
                "B2B (Business-to-Business): Bulk enterprise trading between companies and suppliers.",
                "B2C (Business-to-Consumer): Direct retail selling from businesses to individual buyers.",
                "C2C (Consumer-to-Consumer): Peer-to-peer sales facilitated by an intermediary marketplace.",
                "C2B (Consumer-to-Business): Freelancers or creators selling skills/content to organizations."
            ], "A single manufacturer buys raw materials over a B2B portal and sells finished gadgets directly via B2C."),
            "diagram": ("erp_hub", "Centralized ERP Database & Connected Enterprise Modules"),
            "conclusion": "Matching business model to customer workflow enables scalable, reliable digital commerce.",
            "table": [["Model", "Buyer → Seller", "Typical Characteristic"], ["B2B", "Company → Company", "Bulk orders, contracts"], ["B2C", "Consumer → Company", "Retail cart & instant checkout"], ["C2C / C2B", "Peer / Creator", "Marketplace / Freelance"]],
        },
        "unit2": {
            "title": "UNIT 2 — ENTERPRISE RESOURCE PLANNING (ERP)",
            "term": "ERP System",
            "definition": "Enterprise Resource Planning integrates core business functions — finance, HR, procurement, inventory, and sales — onto a single shared database for real-time visibility.",
            "shortQ": ("What is meant by 'Single Source of Truth' in ERP?", "2 Marks", "All departments read and update one unified database rather than disconnected spreadsheets, eliminating duplicate or conflicting business records."),
            "descQ": ("Describe major ERP modules, key benefits, and practical challenges during enterprise rollout.", "5 Marks", "ERP replaces isolated department silos with unified workflows, audit trails, and real-time executive reporting.", [
                "Core Modules: Finance & Accounting, Supply Chain/Inventory, HR & Payroll, Manufacturing, and CRM.",
                "Key Benefits: Real-time stock accuracy, reduced manual duplication, faster decisions, and compliance.",
                "Challenges: High upfront cost, messy legacy data migration, customization risk, and user resistance.",
                "Success Factors: Strong leadership sponsorship, phased rollout, clean migration, and hands-on training."
            ], "When a B2C storefront confirms an order, ERP updates warehouse stock, creates an invoice, and schedules dispatch automatically."),
            "diagram": ("lifecycle", "ERP Order-to-Cash Flow (Order → Stock → Invoice → Dispatch)"),
            "conclusion": "Clean data migration and effective user training determine whether an ERP implementation succeeds.",
            "table": [["Module", "Core Function"], ["Finance", "Ledgers, billing, tax & audits"], ["Inventory / SCM", "Procurement, warehouse & logistics"], ["HR & CRM", "Payroll, hiring, leads & support"]],
        },
        "revision": [
            "E-commerce models: B2B (bulk/enterprise), B2C (retail), C2C (peer market), C2B (freelance).",
            "ERP eliminates isolated department silos through one centralized database.",
            "Core ERP modules: Finance, HR, Inventory/SCM, Production, and CRM.",
            "Change management, training, and clean data migration decide ERP success.",
        ],
    },
    {
        "slug": "cse-ai-sem-7-hsmc701",
        "department": "CSE-AI",
        "semester": 7,
        "paperCode": "HSMC701",
        "paperName": "Project Management and Entrepreneurship",
        "paperType": "Theory",
        "subtitle": "AI Venture Planning, Feasibility, Risk & Leadership",
        "unit1": {
            "title": "UNIT 1 — FEASIBILITY ANALYSIS & CPM / PERT",
            "term": "Feasibility Study",
            "definition": "A feasibility study objectively evaluates whether a proposed technical or business project is viable across technical, economic, operational, legal, and schedule dimensions before heavy investment.",
            "shortQ": ("What is the Critical Path in a project network?", "2 Marks", "The critical path is the longest sequence of dependent activities with zero slack/float; any delay on it directly delays the final project deadline."),
            "descQ": ("Compare PERT and CPM scheduling techniques with a network/Gantt diagram.", "5 Marks", "Network scheduling models visualize task dependencies so project leads focus attention on activities that directly control completion.", [
                "CPM (Critical Path Method): Uses deterministic duration estimates and focuses on time-cost trade-offs.",
                "PERT (Program Evaluation & Review Technique): Uses probabilistic 3-time estimates (optimistic, most likely, pessimistic).",
                "Zero Slack Rule: Critical activities must be monitored closely; non-critical tasks tolerate limited float.",
                "Five Feasibility Lenses: Technical, Economic, Operational, Legal, and Schedule viability."
            ], "In an AI prototype launch, delaying dataset labeling blocks model training and evaluation, placing it on the critical path."),
            "diagram": ("gantt_cpm", "AI Project Gantt Schedule & CPM Critical Path"),
            "conclusion": "Using PERT for uncertain R&D and CPM for repeatable tasks delivers realistic schedules.",
            "table": [["Feature", "CPM", "PERT"], ["Time Estimates", "Single Deterministic", "3-Point Probabilistic"], ["Orientation", "Activity-based", "Event-based"], ["Best Fit", "Engineering / Construction", "R&D / AI Innovation"]],
        },
        "unit2": {
            "title": "UNIT 2 — STARTUP FUNDING & IP PROTECTION",
            "term": "Startup Ecosystem & Funding",
            "definition": "Early-stage ventures transition from concept to sustainable business through structured funding stages — bootstrapping, incubation grants, angel investment, and venture capital.",
            "shortQ": ("Name three Intellectual Property (IP) protections for tech founders.", "2 Marks", "Patents protect novel technical inventions, Copyrights protect source code and documentation, and Trademarks protect brand names and logos."),
            "descQ": ("Explain the stages of startup funding and how intellectual property protects AI ventures.", "5 Marks", "Selecting the right funding path balances capital needs against founder equity, while IP safeguards original innovations.", [
                "Bootstrapping: Self-funding early validation to maintain full founder ownership and discipline.",
                "Incubation / Grants & Angels: Early external funding supporting MVP build and campus/pilot traction.",
                "Venture Capital: Larger growth capital for scaling operations, hiring, and market expansion.",
                "IP Strategy: Register trademarks early, document original code, and evaluate patent novelty before disclosure."
            ], "An AI startup registers its trademark and documents proprietary training pipelines while applying for an incubator grant."),
            "diagram": ("lifecycle", "Early Tech Venture Funding Stages (Idea → Seed → VC → Scale)"),
            "conclusion": "Disciplined capital staging plus clear IP protection strengthens long-term venture defensibility.",
            "table": [["Stage", "Primary Goal", "Typical Source"], ["Pre-Seed", "Idea & MVP validation", "Bootstrapping / Grants"], ["Seed", "Early user traction", "Angel / Incubators"], ["Growth", "Market scaling", "Venture Capital"]],
        },
        "revision": [
            "Five feasibility lenses: Technical, Economic, Operational, Legal, and Schedule.",
            "CPM = deterministic time estimates; PERT = 3-point probabilistic estimates.",
            "Critical path has ZERO slack — any delay pushes back the entire project deadline.",
            "IP basics: Patent (invention), Copyright (code/content), Trademark (brand name/logo).",
        ],
    },
]


# ============================================================
# Flowable Rendering Helpers
# ============================================================
def make_styles():
    return {
        "sec_head": ParagraphStyle("sec_head", fontName="Helvetica-Bold", fontSize=8.5, textColor=ORANGE, spaceAfter=2, leading=11),
        "q_title": ParagraphStyle("q_title", fontName="Helvetica-Bold", fontSize=9.6, textColor=NAVY, leading=12.8),
        "ans_label": ParagraphStyle("ans_label", fontName="Helvetica-Bold", fontSize=8.5, textColor=CYAN, leading=11),
        "body": ParagraphStyle("body", fontName="Helvetica", fontSize=8.8, textColor=TEXT_BODY, leading=12.4),
        "bullet": ParagraphStyle("bullet", fontName="Helvetica", fontSize=8.45, textColor=TEXT_BODY, leading=11.8, leftIndent=10),
        "small": ParagraphStyle("small", fontName="Helvetica", fontSize=7.8, textColor=TEXT_MUTED, leading=10.5),
        "bold_small": ParagraphStyle("bold_small", fontName="Helvetica-Bold", fontSize=7.9, textColor=NAVY, leading=10.6),
        "unit_title": ParagraphStyle("unit_title", fontName="Helvetica-Bold", fontSize=12.0, textColor=colors.white, leading=15),
    }


def draw_para(c: canvas.Canvas, text: str, style: ParagraphStyle, x: float, y_top: float, w: float) -> float:
    """Draws a Paragraph downward from y_top and returns new y cursor."""
    p = Paragraph(text, style)
    _, h = p.wrap(w, PAGE_H)
    p.drawOn(c, x, y_top - h)
    return y_top - h


def draw_callout(c: canvas.Canvas, term: str, definition: str, styles: dict, x: float, y_top: float, w: float, bg=CYAN_SOFT, border=CYAN) -> float:
    body_text = f"<b>{term}:</b> {definition}"
    p = Paragraph(body_text, styles["body"])
    _, ph = p.wrap(w - 22, PAGE_H)
    box_h = ph + 14
    c.saveState()
    c.setFillColor(bg)
    c.setStrokeColor(border)
    c.setLineWidth(0.9)
    c.roundRect(x, y_top - box_h, w, box_h, 4, stroke=1, fill=1)
    c.setFillColor(border)
    c.rect(x, y_top - box_h, 4, box_h, stroke=0, fill=1)
    c.restoreState()
    p.drawOn(c, x + 12, y_top - box_h + 7)
    return y_top - box_h


def draw_comparison_table(c: canvas.Canvas, data: list, x: float, y_top: float, w: float) -> float:
    cols = len(data[0])
    col_widths = [w / cols] * cols
    if cols == 3:
        col_widths = [w * 0.28, w * 0.36, w * 0.36]
    elif cols == 2:
        col_widths = [w * 0.34, w * 0.66]
    t = Table(data, colWidths=col_widths)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 7.8),
        ("FONTNAME", (0, 1), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (1, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 1), (-1, -1), 7.6),
        ("TEXTCOLOR", (0, 1), (-1, -1), TEXT_BODY),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, SLATE_BG]),
        ("GRID", (0, 0), (-1, -1), 0.6, SLATE_BORDER),
        ("TOPPADDING", (0, 0), (-1, -1), 4.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    _, th = t.wrap(w, PAGE_H)
    t.drawOn(c, x, y_top - th)
    return y_top - th


def render_cover_page(c: canvas.Canvas, subj: dict, styles: dict):
    # Top hero navy banner with orange/cyan stripe
    c.saveState()
    c.setFillColor(NAVY)
    c.rect(0, PAGE_H - 96 * mm, PAGE_W, 96 * mm, stroke=0, fill=1)
    c.setFillColor(ORANGE)
    c.rect(0, PAGE_H - 99 * mm, PAGE_W * 0.62, 3 * mm, stroke=0, fill=1)
    c.setFillColor(CYAN)
    c.rect(PAGE_W * 0.62, PAGE_H - 99 * mm, PAGE_W * 0.38, 3 * mm, stroke=0, fill=1)
    c.restoreState()

    draw_suggestionhub_logo(c, MARGIN_X, PAGE_H - 42 * mm, 24 * mm)
    c.setFont("Helvetica-Bold", 24)
    c.setFillColor(colors.white)
    c.drawString(MARGIN_X + 29 * mm, PAGE_H - 27 * mm, "Suggestion")
    w_sug = c.stringWidth("Suggestion", "Helvetica-Bold", 24)
    c.setFillColor(colors.HexColor("#FFC15A"))
    c.drawString(MARGIN_X + 29 * mm + w_sug, PAGE_H - 27 * mm, "Hub")
    c.setFont("Helvetica-Bold", 9.5)
    c.setFillColor(colors.HexColor("#7DD3FC"))
    c.drawString(MARGIN_X + 29 * mm, PAGE_H - 34 * mm, "POWERED BY SN SECURITY")
    c.setFont("Helvetica", 8)
    c.setFillColor(colors.HexColor("#CBD5E1"))
    c.drawString(MARGIN_X + 29 * mm, PAGE_H - 39.5 * mm, "SECURE  •  LEARN  •  BUILD  •  GROW")

    # Exam preparation badge on right
    c.setFillColor(colors.HexColor("#172554"))
    c.setStrokeColor(ORANGE)
    c.setLineWidth(1)
    c.roundRect(PAGE_W - MARGIN_X - 54 * mm, PAGE_H - 34 * mm, 54 * mm, 12 * mm, 4, stroke=1, fill=1)
    c.setFont("Helvetica-Bold", 7.8)
    c.setFillColor(colors.HexColor("#FDBA74"))
    c.drawCentredString(PAGE_W - MARGIN_X - 27 * mm, PAGE_H - 29.5 * mm, "SAMPLE COPY • A4 EDITION")

    # Main cover title inside navy band
    c.setFont("Helvetica-Bold", 9.2)
    c.setFillColor(colors.HexColor("#FDBA74"))
    c.drawString(MARGIN_X, PAGE_H - 58 * mm, "MAKAUT B.TECH EXAMINATION PREPARATION  •  SESSION 2026–2027")
    y_title = draw_para(
        c,
        f"<font color='#FFFFFF'>{subj['paperName']}</font>",
        ParagraphStyle("ctitle", fontName="Helvetica-Bold", fontSize=23.5, leading=28, textColor=colors.white),
        MARGIN_X,
        PAGE_H - 63 * mm,
        CONTENT_W,
    )
    c.setFont("Helvetica", 10.5)
    c.setFillColor(colors.HexColor("#CBD5E1"))
    c.drawString(MARGIN_X, max(PAGE_H - 92 * mm, y_title - 14), subj["subtitle"])

    # Subject metadata grid card
    y = PAGE_H - 107 * mm
    meta_rows = [
        ["DEPARTMENT", subj["department"], "PAPER CODE", subj["paperCode"]],
        ["SEMESTER", f"{subj['semester']}th Semester (B.Tech)", "PAPER TYPE", subj["paperType"]],
        ["ACADEMIC SESSION", "2026–2027", "DOCUMENT TYPE", "Illustrative Sample Copy"],
    ]
    mt = Table(meta_rows, colWidths=[CONTENT_W * 0.22, CONTENT_W * 0.28, CONTENT_W * 0.22, CONTENT_W * 0.28])
    mt.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), SLATE_BG),
        ("BACKGROUND", (2, 0), (2, -1), SLATE_BG),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica-Bold"),
        ("FONTNAME", (3, 0), (3, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8.2),
        ("TEXTCOLOR", (0, 0), (0, -1), TEXT_MUTED),
        ("TEXTCOLOR", (2, 0), (2, -1), TEXT_MUTED),
        ("TEXTCOLOR", (1, 0), (1, -1), NAVY),
        ("TEXTCOLOR", (3, 0), (3, -1), ORANGE),
        ("GRID", (0, 0), (-1, -1), 0.75, SLATE_BORDER),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
    ]))
    _, mh = mt.wrap(CONTENT_W, PAGE_H)
    mt.drawOn(c, MARGIN_X, y - mh)
    y = y - mh - 9 * mm

    # Table of Contents box (Paragraph-wrapped cells so long unit titles never overflow!)
    c.setFont("Helvetica-Bold", 9.6)
    c.setFillColor(NAVY)
    c.drawString(MARGIN_X, y, "DOCUMENT CONTENTS OVERVIEW")
    c.setStrokeColor(ORANGE)
    c.setLineWidth(1.5)
    c.line(MARGIN_X, y - 4, MARGIN_X + 54 * mm, y - 4)
    y -= 9
    toc_raw = [
        ("Page 1", "Cover Page", "Subject metadata, honest scope notice & booklet contents"),
        ("Page 2", "Subject Overview & Concept Notes", "Overview, chapters 1–2 notes, real-world uses & 5 definitions"),
        ("Page 3", "Short & Medium Q&A (2M & 4M)", "3 short answers (2M) & 2 structured medium answers (4M)"),
        ("Page 4", subj["unit1"]["title"], "Long answer (10M), vector diagram & comparison table"),
        ("Page 5", subj["unit2"]["title"], "Long answer (10M), vector diagram & comparison table"),
        ("Page 6", "Comparison Tables & Solved Example", "Side-by-side differences & step-by-step worked problem"),
        ("Page 7", "Practice Questions & Formulas", "Self-assessment (no answers below) + key terms & formulas"),
        ("Page 8", "Quick Revision Sheet", "6 last-minute takeaways, definitions snapshot & pricing"),
    ]
    toc_p = [
        [
            Paragraph("<b><font color='#FFFFFF'>Page</font></b>", styles["bold_small"]),
            Paragraph("<b><font color='#FFFFFF'>Section</font></b>", styles["bold_small"]),
            Paragraph("<b><font color='#FFFFFF'>Included Study Material</font></b>", styles["bold_small"]),
        ]
    ] + [
        [
            Paragraph(f"<b>{pg}</b>", styles["bold_small"]),
            Paragraph(f"<b>{sec}</b>", styles["small"]),
            Paragraph(desc, styles["small"]),
        ]
        for (pg, sec, desc) in toc_raw
    ]
    tt = Table(toc_p, colWidths=[CONTENT_W * 0.12, CONTENT_W * 0.42, CONTENT_W * 0.46])
    tt.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, SLATE_BG]),
        ("GRID", (0, 0), (-1, -1), 0.6, SLATE_BORDER),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 3.6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3.6),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]))
    _, tth = tt.wrap(CONTENT_W, PAGE_H)
    tt.drawOn(c, MARGIN_X, y - tth)
    y = y - tth - 4.5 * mm

    # Preview Diagram Banner on cover page
    draw_diagram(c, subj["unit1"]["diagram"][0], MARGIN_X, y - 43 * mm, CONTENT_W, 43 * mm, f"Preview — {subj['unit1']['diagram'][1]}")
    y = y - 43 * mm - 5 * mm

    # Honest disclaimer box (cleanly positioned well above footer line!)
    draw_callout(
        c,
        "HONEST ACADEMIC NOTICE",
        "This 8-page PDF is an illustrative SAMPLE COPY booklet demonstrating SuggestionHub's structured notes, diagrams, solved examples, practice questions, and revision layout. It does NOT represent an official MAKAUT syllabus release or guarantee exam questions. Full subject suggestions: Rs. 29 each (+ FREE Micro Suggestion) or Rs. 149 semester bundle via manual UPI verification.",
        styles,
        MARGIN_X,
        y,
        CONTENT_W,
        bg=ORANGE_SOFT,
        border=ORANGE,
    )

    draw_watermark(c)
    draw_running_header_footer(c, subj, 1, 8)


def draw_page_banner(c: canvas.Canvas, title: str, color=NAVY, stripe=ORANGE) -> float:
    y = PAGE_H - 21 * mm
    c.saveState()
    c.setFillColor(color)
    c.roundRect(MARGIN_X, y - 11.5 * mm, CONTENT_W, 11.5 * mm, 4, stroke=0, fill=1)
    c.setFillColor(stripe)
    c.rect(MARGIN_X, y - 11.5 * mm, 4.5, 11.5 * mm, stroke=0, fill=1)
    c.restoreState()
    c.setFont("Helvetica-Bold", 11.0)
    c.setFillColor(colors.white)
    c.drawString(MARGIN_X + 10, y - 7.6 * mm, title)
    return y - 16 * mm


def render_overview_page(c: canvas.Canvas, subj: dict, extra: dict, styles: dict):
    y = draw_page_banner(c, f"SUBJECT OVERVIEW & CONCEPT NOTES  •  {subj['paperCode']}")

    y = draw_para(c, "SUBJECT OVERVIEW", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 1.5 * mm
    y = draw_para(c, extra["overview"], styles["body"], MARGIN_X, y, CONTENT_W) - 6 * mm

    y = draw_para(c, "CHAPTER-WISE CONCEPT NOTES (SIMPLE LANGUAGE)", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 2.5 * mm
    for idx, (ch_title, ch_body) in enumerate(extra["conceptNotes"]):
        bg = CYAN_SOFT if idx == 0 else VIOLET_SOFT
        bd = CYAN if idx == 0 else VIOLET
        y = draw_callout(c, ch_title, ch_body, styles, MARGIN_X, y, CONTENT_W, bg=bg, border=bd) - 5 * mm

    y = draw_para(c, "PRACTICAL REAL-WORLD APPLICATIONS", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 2 * mm
    for app in extra["applications"]:
        y = draw_para(c, f"<font color='#059669'><b>•</b></font>  {app}", styles["body"], MARGIN_X + 4, y, CONTENT_W - 4) - 2 * mm
    y -= 5 * mm

    y = draw_para(c, "IMPORTANT DEFINITIONS & KEY TERMINOLOGY", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 2.5 * mm
    def_rows = [[
        Paragraph("<b><font color='#FFFFFF'>Term</font></b>", styles["bold_small"]),
        Paragraph("<b><font color='#FFFFFF'>Clear Definition</font></b>", styles["bold_small"]),
    ]] + [
        [Paragraph(f"<b>{term}</b>", styles["bold_small"]), Paragraph(defn, styles["small"])]
        for (term, defn) in extra["definitions"]
    ]
    dt = Table(def_rows, colWidths=[CONTENT_W * 0.28, CONTENT_W * 0.72])
    dt.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, SLATE_BG]),
        ("GRID", (0, 0), (-1, -1), 0.6, SLATE_BORDER),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 5.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ]))
    _, dth = dt.wrap(CONTENT_W, PAGE_H)
    dt.drawOn(c, MARGIN_X, y - dth)

    draw_watermark(c)
    draw_running_header_footer(c, subj, 2, 8)


def render_short_medium_page(c: canvas.Canvas, subj: dict, extra: dict, styles: dict):
    y = draw_page_banner(c, "SHORT & MEDIUM ANSWER QUESTIONS  •  EXAM-READY Q&A")

    y = draw_para(c, "SECTION A — SHORT ANSWER QUESTIONS (2 MARKS EACH)", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 3 * mm
    for idx, (q, a) in enumerate(extra["shortQs"], start=1):
        p_q = Paragraph(f"<b>Q{idx}.</b> {q} <font color='#EA580C'>(2 Marks)</font>", styles["q_title"])
        p_a = Paragraph(f"<font color='#0284C7'><b>Answer:</b></font> {a}", styles["body"])
        _, qh = p_q.wrap(CONTENT_W - 18, PAGE_H)
        _, ah = p_a.wrap(CONTENT_W - 18, PAGE_H)
        box_h = qh + ah + 16
        c.setFillColor(SLATE_BG if idx % 2 == 1 else colors.white)
        c.setStrokeColor(SLATE_BORDER)
        c.setLineWidth(0.7)
        c.roundRect(MARGIN_X, y - box_h, CONTENT_W, box_h, 4, stroke=1, fill=1)
        p_q.drawOn(c, MARGIN_X + 9, y - qh - 6)
        p_a.drawOn(c, MARGIN_X + 9, y - qh - ah - 10)
        y -= (box_h + 4.5 * mm)

    y -= 4 * mm
    c.setStrokeColor(ORANGE)
    c.setLineWidth(1.0)
    c.line(MARGIN_X, y, PAGE_W - MARGIN_X, y)
    y -= 6 * mm

    y = draw_para(c, "SECTION B — MEDIUM ANSWER QUESTIONS (3–4 MARKS EACH)", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 3 * mm
    for idx, (q, a) in enumerate(extra["mediumQs"], start=1):
        p_q = Paragraph(f"<b>Q{idx + len(extra['shortQs'])}.</b> {q} <font color='#EA580C'>(4 Marks)</font>", styles["q_title"])
        p_a = Paragraph(f"<font color='#0284C7'><b>Answer:</b></font> {a}", styles["body"])
        _, qh = p_q.wrap(CONTENT_W - 22, PAGE_H)
        _, ah = p_a.wrap(CONTENT_W - 22, PAGE_H)
        box_h = qh + ah + 18
        c.setFillColor(CYAN_SOFT if idx == 1 else VIOLET_SOFT)
        c.setStrokeColor(CYAN if idx == 1 else VIOLET)
        c.setLineWidth(0.85)
        c.roundRect(MARGIN_X, y - box_h, CONTENT_W, box_h, 4, stroke=1, fill=1)
        c.setFillColor(CYAN if idx == 1 else VIOLET)
        c.rect(MARGIN_X, y - box_h, 4, box_h, stroke=0, fill=1)
        p_q.drawOn(c, MARGIN_X + 12, y - qh - 7)
        p_a.drawOn(c, MARGIN_X + 12, y - qh - ah - 11)
        y -= (box_h + 5.5 * mm)

    draw_callout(
        c,
        "EXAM WRITING TIP",
        "For 2-mark questions, answer directly in 2–3 crisp lines with the exact technical keyword. For 3–4 mark questions, break your answer into clear bullet points and include one short concrete example.",
        styles,
        MARGIN_X,
        y,
        CONTENT_W,
        bg=ORANGE_SOFT,
        border=ORANGE,
    )

    draw_watermark(c)
    draw_running_header_footer(c, subj, 3, 8)


def render_unit_page(c: canvas.Canvas, subj: dict, unit: dict, styles: dict, page_num: int):
    y = draw_page_banner(c, f"{unit['title']}  (DESCRIPTIVE)")

    # Definition callout
    y = draw_callout(c, f"KEY DEFINITION — {unit['term']}", unit["definition"], styles, MARGIN_X, y, CONTENT_W, bg=CYAN_SOFT, border=CYAN) - 6 * mm

    # SECTION C — LONG / DESCRIPTIVE QUESTION (10 Marks format)
    y = draw_para(c, "SECTION C — LONG / DESCRIPTIVE QUESTION (EXAM-READY ANSWER)", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 2 * mm
    dq_q, _dq_m, dq_intro, dq_points, dq_ex = unit["descQ"]
    y = draw_para(c, f"<b>Q.</b> {dq_q} <font color='#EA580C'>(10 Marks)</font>", styles["q_title"], MARGIN_X, y, CONTENT_W) - 2.6 * mm
    y = draw_para(c, f"<font color='#0284C7'><b>Introduction:</b></font> {dq_intro}", styles["body"], MARGIN_X + 4, y, CONTENT_W - 4) - 3.2 * mm

    y = draw_para(c, "<font color='#0B132B'><b>Key Points &amp; Structured Explanation:</b></font>", styles["bold_small"], MARGIN_X + 4, y, CONTENT_W - 4) - 2 * mm
    for idx, pt in enumerate(dq_points, start=1):
        y = draw_para(c, f"<b>{idx}.</b> {pt}", styles["bullet"], MARGIN_X + 6, y, CONTENT_W - 8) - 2.2 * mm

    # Real-world example callout
    y -= 2.5 * mm
    y = draw_callout(c, "PRACTICAL EXAMPLE / USE CASE", dq_ex, styles, MARGIN_X + 2, y, CONTENT_W - 2, bg=EMERALD_SOFT, border=EMERALD) - 6.5 * mm

    # Vector Diagram (always crisp, labeled, full content width)
    diag_h = 54 * mm
    diag_kind, diag_title = unit["diagram"]
    draw_diagram(c, diag_kind, MARGIN_X, y - diag_h, CONTENT_W, diag_h, diag_title)
    y = y - diag_h - 6.5 * mm

    # Structured comparison table
    y = draw_comparison_table(c, unit["table"], MARGIN_X, y, CONTENT_W) - 5.5 * mm

    # Concise conclusion
    if y > 26 * mm:
        draw_para(c, f"<font color='#0B132B'><b>Conclusion:</b></font> {unit['conclusion']}", styles["body"], MARGIN_X, y, CONTENT_W)

    draw_watermark(c)
    draw_running_header_footer(c, subj, page_num, 8)


def render_solved_tables_page(c: canvas.Canvas, subj: dict, extra: dict, styles: dict):
    y = draw_page_banner(c, f"COMPARISON TABLES & SOLVED EXAMPLE  •  {subj['paperCode']}", color=NAVY, stripe=CYAN)

    y = draw_para(c, "COMPARISON TABLE 1 — " + subj["unit1"]["title"], styles["sec_head"], MARGIN_X, y, CONTENT_W) - 2.2 * mm
    y = draw_comparison_table(c, subj["unit1"]["table"], MARGIN_X, y, CONTENT_W) - 7 * mm

    y = draw_para(c, "COMPARISON TABLE 2 — " + subj["unit2"]["title"], styles["sec_head"], MARGIN_X, y, CONTENT_W) - 2.2 * mm
    y = draw_comparison_table(c, subj["unit2"]["table"], MARGIN_X, y, CONTENT_W) - 9 * mm

    # Solved numerical / worked technical example box
    y = draw_para(c, extra["solvedTitle"], styles["sec_head"], MARGIN_X, y, CONTENT_W) - 2.5 * mm
    y = draw_callout(c, "PROBLEM STATEMENT", extra["solvedProblem"], styles, MARGIN_X, y, CONTENT_W, bg=VIOLET_SOFT, border=VIOLET) - 5 * mm

    c.saveState()
    steps_paras = [Paragraph(f"<font color='#0284C7'><b>•</b></font>  {st}", styles["body"]) for st in extra["solvedSteps"]]
    total_h = sum(p.wrap(CONTENT_W - 24, PAGE_H)[1] + 5 for p in steps_paras) + 22
    c.setFillColor(SLATE_BG)
    c.setStrokeColor(NAVY)
    c.setLineWidth(1.0)
    c.roundRect(MARGIN_X, y - total_h, CONTENT_W, total_h, 5, stroke=1, fill=1)
    c.setFillColor(NAVY)
    c.roundRect(MARGIN_X, y - 16, CONTENT_W, 16, 4, stroke=0, fill=1)
    c.rect(MARGIN_X, y - 16, CONTENT_W, 5, stroke=0, fill=1)
    c.setFont("Helvetica-Bold", 8.0)
    c.setFillColor(colors.white)
    c.drawString(MARGIN_X + 10, y - 11.2, "STEP-BY-STEP SOLUTION")
    c.restoreState()

    sy = y - 22
    for p in steps_paras:
        _, ph = p.wrap(CONTENT_W - 24, PAGE_H)
        p.drawOn(c, MARGIN_X + 12, sy - ph)
        sy -= (ph + 5)
    y = y - total_h - 6 * mm

    # Final answer highlight strip
    c.saveState()
    c.setFillColor(EMERALD_SOFT)
    c.setStrokeColor(EMERALD)
    c.setLineWidth(1.2)
    c.roundRect(MARGIN_X, y - 14 * mm, CONTENT_W, 14 * mm, 4, stroke=1, fill=1)
    c.setFont("Helvetica-Bold", 8.8)
    c.setFillColor(EMERALD)
    c.drawString(MARGIN_X + 12, y - 8.8 * mm, f"FINAL ANSWER:   {extra['solvedAnswer']}")
    c.restoreState()

    draw_watermark(c)
    draw_running_header_footer(c, subj, 6, 8)


def render_practice_page(c: canvas.Canvas, subj: dict, extra: dict, styles: dict):
    y = draw_page_banner(c, "SELF-ASSESSMENT PRACTICE & KEY FORMULAS", color=NAVY, stripe=VIOLET)

    y = draw_para(c, "PRACTICE QUESTIONS — SELF-ASSESSMENT (NO ANSWERS PROVIDED BELOW)", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 3 * mm

    pr = extra["practice"]
    for label, qs, col in [
        ("PART A — SHORT QUESTIONS (2 MARKS EACH)", pr["short"], CYAN),
        ("PART B — MEDIUM QUESTIONS (4 MARKS EACH)", pr["medium"], VIOLET),
        ("PART C — LONG DESCRIPTIVE QUESTIONS (10 MARKS EACH)", pr["long"], ORANGE),
    ]:
        c.saveState()
        c.setFont("Helvetica-Bold", 8.3)
        c.setFillColor(col)
        c.drawString(MARGIN_X, y - 9, label)
        c.setStrokeColor(col)
        c.setLineWidth(0.8)
        c.line(MARGIN_X, y - 12, PAGE_W - MARGIN_X, y - 12)
        c.restoreState()
        y -= 17
        for i, q in enumerate(qs, start=1):
            y = draw_para(c, f"<b>{i}.</b>  {q}", styles["body"], MARGIN_X + 4, y, CONTENT_W - 6) - 2.6 * mm
        y -= 4.5 * mm

    y -= 3 * mm
    y = draw_para(c, "IMPORTANT TERMS, RULES &amp; FORMULAS REFERENCE CARD", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 2.5 * mm
    frow = [[
        Paragraph("<b><font color='#FFFFFF'>Concept / Formula</font></b>", styles["bold_small"]),
        Paragraph("<b><font color='#FFFFFF'>Expression / Quick Rule</font></b>", styles["bold_small"]),
    ]] + [
        [Paragraph(f"<b>{k}</b>", styles["bold_small"]), Paragraph(v, styles["small"])]
        for (k, v) in extra["formulas"]
    ]
    ft = Table(frow, colWidths=[CONTENT_W * 0.36, CONTENT_W * 0.64])
    ft.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, SLATE_BG]),
        ("GRID", (0, 0), (-1, -1), 0.7, SLATE_BORDER),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 5.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ]))
    _, fth = ft.wrap(CONTENT_W, PAGE_H)
    ft.drawOn(c, MARGIN_X, y - fth)

    draw_watermark(c)
    draw_running_header_footer(c, subj, 7, 8)


def render_revision_page(c: canvas.Canvas, subj: dict, extra: dict, styles: dict):
    y = draw_page_banner(c, f"QUICK REVISION SHEET  •  {subj['paperCode']} — {subj['paperName'].upper()}", color=ORANGE, stripe=NAVY)

    y = draw_para(c, "LAST-MINUTE EXAM TAKEAWAYS", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 2.5 * mm
    all_rev = list(subj["revision"]) + list(extra["revisionExtra"])
    for idx, line in enumerate(all_rev, start=1):
        box_p = Paragraph(f"<b>{idx}.</b>  {line}", styles["body"])
        _, bh = box_p.wrap(CONTENT_W - 22, PAGE_H)
        h = max(10.5 * mm, bh + 8)
        c.setFillColor(SLATE_BG if idx % 2 == 1 else colors.white)
        c.setStrokeColor(SLATE_BORDER)
        c.setLineWidth(0.75)
        c.roundRect(MARGIN_X, y - h, CONTENT_W, h, 4, stroke=1, fill=1)
        c.setFillColor(CYAN if idx % 2 == 1 else ORANGE)
        c.rect(MARGIN_X, y - h, 4, h, stroke=0, fill=1)
        box_p.drawOn(c, MARGIN_X + 12, y - h + (h - bh) / 2)
        y -= (h + 2.8 * mm)

    y -= 4 * mm
    y = draw_para(c, "KEY CONCEPTS SNAPSHOT TABLE", styles["sec_head"], MARGIN_X, y, CONTENT_W) - 2 * mm
    snap_p = [
        [Paragraph("<b><font color='#FFFFFF'>Unit</font></b>", styles["bold_small"]), Paragraph("<b><font color='#FFFFFF'>Core Term</font></b>", styles["bold_small"]), Paragraph("<b><font color='#FFFFFF'>Summary Definition</font></b>", styles["bold_small"])],
        [Paragraph("<b>Unit 1</b>", styles["small"]), Paragraph(f"<b>{subj['unit1']['term']}</b>", styles["small"]), Paragraph(subj["unit1"]["definition"], styles["small"])],
        [Paragraph("<b>Unit 2</b>", styles["small"]), Paragraph(f"<b>{subj['unit2']['term']}</b>", styles["small"]), Paragraph(subj["unit2"]["definition"], styles["small"])],
    ]
    tp = Table(snap_p, colWidths=[CONTENT_W * 0.14, CONTENT_W * 0.28, CONTENT_W * 0.58])
    tp.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.6, SLATE_BORDER),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, SLATE_BG]),
        ("TOPPADDING", (0, 0), (-1, -1), 5.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5.5),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
    ]))
    _, tph = tp.wrap(CONTENT_W, PAGE_H)
    tp.drawOn(c, MARGIN_X, y - tph)
    y -= (tph + 6.5 * mm)

    # Study Diagram Recap
    draw_diagram(c, subj["unit2"]["diagram"][0], MARGIN_X, y - 42 * mm, CONTENT_W, 42 * mm, f"Revision Diagram — {subj['unit2']['diagram'][1]}")
    y = y - 42 * mm - 7 * mm

    # SuggestionHub Footer Info Box
    c.saveState()
    c.setFillColor(NAVY)
    c.roundRect(MARGIN_X, y - 24 * mm, CONTENT_W, 24 * mm, 5, stroke=0, fill=1)
    c.setFillColor(ORANGE)
    c.rect(MARGIN_X, y - 24 * mm, 4.5, 24 * mm, stroke=0, fill=1)
    c.restoreState()
    c.setFont("Helvetica-Bold", 10.6)
    c.setFillColor(colors.white)
    c.drawString(MARGIN_X + 12, y - 7.5 * mm, "SuggestionHub — Complete Study Material Pricing")
    c.setFont("Helvetica", 8.4)
    c.setFillColor(colors.HexColor("#E2E8F0"))
    c.drawString(MARGIN_X + 12, y - 13.5 * mm, "Individual Subject: Rs. 29 (+ FREE Micro)   |   Complete Semester Bundle: Rs. 149   |   Manual UPI Verification")
    c.setFont("Helvetica-Bold", 7.6)
    c.setFillColor(colors.HexColor("#7DD3FC"))
    c.drawString(MARGIN_X + 12, y - 19.5 * mm, "Support: tmsnsecure@gmail.com   •   Telegram: @tmsnsecurity   •   POWERED BY SN SECURITY")

    draw_watermark(c)
    draw_running_header_footer(c, subj, 8, 8)


def generate_pdf(subj: dict):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUTPUT_DIR / f"{subj['slug']}.pdf"
    c = canvas.Canvas(str(out_path), pagesize=A4)
    c.setTitle(f"SuggestionHub Study Booklet (Sample) — {subj['paperCode']} {subj['paperName']}")
    c.setAuthor("SuggestionHub — Powered by SN Security")
    c.setSubject(f"{subj['department']} Semester {subj['semester']} 8-Page A4 Illustrative Study Booklet")

    styles = make_styles()
    extra = BOOKLET_EXTRA[subj["slug"]]

    render_cover_page(c, subj, styles)
    c.showPage()
    render_overview_page(c, subj, extra, styles)
    c.showPage()
    render_short_medium_page(c, subj, extra, styles)
    c.showPage()
    render_unit_page(c, subj, subj["unit1"], styles, 4)
    c.showPage()
    render_unit_page(c, subj, subj["unit2"], styles, 5)
    c.showPage()
    render_solved_tables_page(c, subj, extra, styles)
    c.showPage()
    render_practice_page(c, subj, extra, styles)
    c.showPage()
    render_revision_page(c, subj, extra, styles)
    c.showPage()

    c.save()
    return out_path


def main():
    generated = []
    for subj in SUBJECTS:
        p = generate_pdf(subj)
        size = p.stat().st_size
        generated.append((p, size))
        print(f"OK  {p.as_posix()}  ({size:,} bytes, 8 A4 pages)")
    print(f"\nTOTAL GENERATED: {len(generated)} 8-page A4 Study Booklet PDFs.")


if __name__ == "__main__":
    main()
