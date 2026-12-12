#!/usr/bin/env python3
"""
tools/theory_miner.py — Zero-token Pure-Theory & Formula Question Miner.

1. Mines pure conceptual / formula MCQ & True/False questions from all KaTeX exams
   in data/exams/{math,physics,chemistry}/*.json (strictly filtering out heavy numerical
   calculation problems and image-dependent questions).
2. Auto-generates crisp "Hỏi Công Thức" 4-choice questions from data/*-formulas.js
   (with realistic distractors from the same subject).
3. Deduplicates, classifies by GDPT 2018 chapters, and writes data/mined-theory.js.
"""
import glob
import json
import os
import random
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXAMS_DIR = os.path.join(ROOT, "data", "exams")
DATA_DIR = os.path.join(ROOT, "data")
OUT_FILE = os.path.join(DATA_DIR, "mined-theory.js")

# Patterns that strongly indicate a heavy calculation / word problem (EXCLUDE)
CALC_EXCLUDE_RE = re.compile(
    r"(tính giá trị|bằng bao nhiêu|tìm giá trị của|có giá trị bằng|tính thể tích|tính diện tích|"
    r"tính khối lượng|tính nồng độ|tính nhiệt lượng|tính công|tính áp suất|tính vận tốc|tính chu kì|"
    r"tính bước sóng|tính năng lượng|tính cường độ|tính suất điện động|tính độ lớn|"
    r"gam\b|kg\b|mol\b|ml\b|lít\b|cm\^?3|m\^?3|km/h|m/s|triệu đồng|tỉ đồng|tỷ đồng|"
    r"hình vẽ|đồ thị như hình|bảng biến thiên sau|bảng sau|hình bên|hình dưới|"
    r"hỏi sau bao lâu|một vật|một học sinh|một lớp|một xưởng|một chiếc|một người|một bình|một xi lanh|"
    r"đốt cháy hoàn toàn|hòa tan hoàn toàn|cho \d|biết rằng.*\d+)",
    re.IGNORECASE,
)

# Patterns that strongly indicate pure theory / formula / concept / property (KEEP)
THEORY_INCLUDE_RE = re.compile(
    r"(khẳng định nào|mệnh đề nào|phát biểu nào|công thức nào|biểu thức nào|định nghĩa|"
    r"tính chất|đặc trưng|nguyên hàm của|đạo hàm của|tiệm cận|cực trị|đồng biến|nghịch biến|"
    r"vectơ pháp tuyến|vectơ chỉ phương|tâm và bán kính|phương sai|độ lệch chuẩn|khoảng biến thiên|"
    r"tứ phân vị|xác suất có điều kiện|không đổi|đẳng nhiệt|đẳng áp|đẳng tích|"
    r"nội năng|nhiệt dung riêng|nhiệt nóng chảy|nhiệt hóa hơi|thang nhiệt độ|từ thông|cảm ứng từ|"
    r"lực từ|suất điện động cảm ứng|hạt nhân|đồng vị|phóng xạ|phân hạch|nhiệt hạch|độ hụt khối|"
    r"ester|chất béo|triolein|tristearin|glucose|fructose|saccharose|tinh bột|cellulose|"
    r"amine|aniline|amino acid|peptide|protein|biuret|polymer|monomer|trùng hợp|trùng ngưng|"
    r"pin điện|điện phân|anode|cathode|ăn mòn|kim loại|tính khử|tính oxi hóa|"
    r"đơn vị đo|đơn vị của|thuộc loại|là chất|có tên gọi|có công thức|dùng để|phản ứng nào)",
    re.IGNORECASE,
)

CHAPTER_RULES = {
    "math": [
        ("m_c1", "Chương 1: Đạo Hàm & Khảo Sát Hàm Số", r"đạo hàm|đồng biến|nghịch biến|cực trị|cực đại|cực tiểu|tiệm cận|gtln|gtnn|giá trị lớn nhất|giá trị nhỏ nhất|đồ thị"),
        ("m_c2", "Chương 2: Vectơ & Hệ Tọa Độ Oxyz", r"vectơ|oxyz|pháp tuyến|chỉ phương|mặt phẳng|đường thẳng|mặt cầu|tọa độ|tích vô hướng|tích có hướng"),
        ("m_c3", "Chương 3: Nguyên Hàm & Tích Phân", r"nguyên hàm|tích phân|f\(x\)|\\int"),
        ("m_c4", "Chương 4: Thống Kê & Xác Suất Có Điều Kiện", r"thống kê|tứ phân vị|phương sai|độ lệch chuẩn|khoảng biến thiên|xác suất|bayes|biến cố|mẫu số liệu"),
    ],
    "physics": [
        ("p_c1", "Chương 1: Vật Lí Nhiệt", r"nhiệt|nội năng|nóng chảy|hóa hơi|thang nhiệt|kelvin|celsius|chuyển thể|cấu trúc chất"),
        ("p_c2", "Chương 2: Khí Lí Tưởng", r"khí|boyle|charles|đẳng nhiệt|đẳng áp|đẳng tích|áp suất|boltzmann|động năng phân tử|phương trình trạng thái"),
        ("p_c3", "Chương 3: Từ Trường & Cảm Ứng Điện Từ", r"từ trường|cảm ứng từ|từ thông|lực từ|lorentz|faraday|lenz|xoay chiều|sóng điện từ|máy biến áp"),
        ("p_c4", "Chương 4: Vật Lí Hạt Nhân", r"hạt nhân|proton|neutron|nucleon|đồng vị|độ hụt khối|năng lượng liên kết|phóng xạ|chu kì bán rã|phân hạch|nhiệt hạch"),
    ],
    "chemistry": [
        ("c_c1", "Chương 1: Ester – Lipid & Xà Phòng", r"ester|lipid|chất béo|xà phòng|triolein|tristearin|tripalmitin|acid béo|giặt rửa"),
        ("c_c2", "Chương 2: Carbohydrate", r"carbohydrate|glucose|fructose|saccharose|maltose|tinh bột|cellulose|amylose|tráng bạc"),
        ("c_c3", "Chương 3: Amine – Amino Acid – Protein", r"amine|aniline|amino acid|glycine|alanine|lysine|glutamic|peptide|protein|biuret|enzyme"),
        ("c_c4", "Chương 4: Polymer & Vật Liệu Polymer", r"polymer|monomer|trùng hợp|trùng ngưng|chất dẻo|tơ|cao su|composite|keo dán|nylon|pvc"),
        ("c_c5", "Chương 5 & 6: Pin Điện, Điện Phân & Kim Loại", r"pin|điện cực|điện phân|anode|cathode|kim loại|ăn mòn|hợp kim|nhiệt luyện|thủy luyện|dãy điện hóa"),
    ],
}


def clean_norm(text: str) -> str:
    t = re.sub(r"<[^>]+>", " ", text or "")
    t = re.sub(r"\s+", " ", t).strip().lower()
    return t


def is_pure_theory_mcq(q: dict) -> bool:
    if q.get("qType") != "mcq":
        return False
    if q.get("crops") or q.get("image"):
        return False
    qtext = (q.get("question") or "").strip()
    opts = q.get("options") or []
    if len(qtext) < 18 or len(qtext) > 360 or len(opts) != 4:
        return False
    if q.get("answer") not in (0, 1, 2, 3):
        return False
    if any(not str(o).strip() for o in opts):
        return False
    if "<img" in qtext.lower() or "<table" in qtext.lower():
        return False
    if CALC_EXCLUDE_RE.search(qtext):
        return False
    # Reject if >3 multi-digit numbers appear in prompt (likely numerical problem)
    if len(re.findall(r"\b\d{2,}\b", qtext)) >= 3:
        return False
    # Keep if it matches theory keywords OR all options are conceptual/formulaic (not plain numbers)
    num_opts = sum(1 for o in opts if re.fullmatch(r"\s*\$?-?\d+([.,]\d+)?\$?\s*", str(o)))
    if num_opts >= 3 and not THEORY_INCLUDE_RE.search(qtext):
        return False
    return bool(THEORY_INCLUDE_RE.search(qtext))


def is_pure_theory_tf(q: dict) -> bool:
    if q.get("qType") != "tf":
        return False
    if q.get("crops") or q.get("image"):
        return False
    qtext = (q.get("question") or "").strip()
    items = q.get("items") or []
    if len(qtext) < 15 or len(qtext) > 340 or len(items) != 4:
        return False
    if "<img" in qtext.lower() or "<table" in qtext.lower():
        return False
    if CALC_EXCLUDE_RE.search(qtext):
        return False
    all_text = qtext + " " + " ".join(str(it.get("text", "")) for it in items)
    if len(re.findall(r"\b\d{2,}\b", all_text)) >= 5:
        return False
    return bool(THEORY_INCLUDE_RE.search(all_text))


def classify_chapter(sub: str, text: str) -> str:
    rules = CHAPTER_RULES.get(sub, [])
    low = text.lower()
    for cid, _, pat in rules:
        if re.search(pat, low):
            return cid
    return rules[0][0] if rules else f"{sub}_c1"


def parse_formulas_js(js_path: str):
    if not os.path.exists(js_path):
        return []
    raw = open(js_path, encoding="utf-8").read()
    # Extract { name: '...', latex: '...' } pairs safely
    items = []
    sec_title = "Công thức trọng tâm"
    for line in raw.splitlines():
        m_sec = re.search(r"title:\s*['\"]([^'\"]+)['\"]", line)
        if m_sec:
            sec_title = m_sec.group(1)
        m_name = re.search(r"name:\s*'([^']+)'|name:\s*\"([^\"]+)\"", line)
        m_latex = re.search(r'latex:\s*"([^"]+)"|latex:\s*\'([^\']+)\'', line)
        if m_name and m_latex:
            name = (m_name.group(1) or m_name.group(2) or "").strip()
            latex = (m_latex.group(1) or m_latex.group(2) or "").replace("\\\\", "\\").strip()
            if len(name) >= 5 and len(latex) >= 4:
                items.append((sec_title, name, latex))
    return items


# Surgical exam-trap mutation rules: (regex_pattern, replacement)
# Each rule mutates ONLY ONE subtle piece of the target formula so all 4 options
# stay 100% on the same topic and test real memorization (signs, coefficients, ratios, conditions).
TRAP_MUTATIONS = [
    # --- Sign & operator traps ---
    (r"\[f\(x\)\s*-\s*ax\]", "[f(x) + ax]"),
    (r"\\ne\s*0", "= 0"),
    (r"\\ne\s*-1", r"\\ne 0"),
    (r"\\ne\s*-1", r"\\ne 1"),
    (r"\\ge\s*0", r"\\le 0"),
    (r"\\ge\s*0", "> 0"),
    (r"\\ge\s*2", r"\\ge 1"),
    (r"\\ge\s*2", r"\\ge 3"),
    (r"\\ge\s*3", r"\\ge 2"),
    (r"\\ge\s*3", r"\\ge 4"),
    (r"ad-bc", "ad+bc"),
    (r"ad-bc", "bc-ad"),
    (r"b\^2\s*-\s*3ac", "b^2 + 3ac"),
    (r"b\^2\s*-\s*3ac", "b^2 - 4ac"),
    (r"b\^2\s*-\s*3ac", "b^2 - 2ac"),
    (r"F\(b\)\s*-\s*F\(a\)", "F(a) - F(b)"),
    (r"F\(b\)\s*-\s*F\(a\)", "F(b) + F(a)"),
    (r"\|f\(x\)\s*-\s*g\(x\)\|", "|f(x) + g(x)|"),
    (r"\|f\(x\)\s*-\s*g\(x\)\|", "(f(x) - g(x))"),
    (r"\\pi\s*\\int_a\^b\s*\[f\(x\)\]\^2", r"\\int_a^b [f(x)]^2"),
    (r"\\pi\s*\\int_a\^b\s*\[f\(x\)\]\^2", r"\\pi \\int_a^b f(x)"),
    (r"\\pi\s*\\int_a\^b\s*\[f\(x\)\]\^2", r"2\\pi \\int_a^b [f(x)]^2"),
    (r"-\s*\\cos x", "+ \\cos x"),
    (r"-\s*\\cot x", "+ \\cot x"),
    (r"= \\sin x\+C", "= -\\sin x+C"),
    (r"= \\tan x\+C", "= -\\tan x+C"),
    (r"\\frac\{a\^x\}\{\\ln a\}", r"a^x \\ln a"),
    (r"\\frac\{x\^\{\\alpha\+1\}\}\{\\alpha\+1\}", r"\\frac{x^{\\alpha-1}}{\\alpha-1}"),
    (r"\\frac\{x\^\{\\alpha\+1\}\}\{\\alpha\+1\}", r"\\alpha x^{\\alpha-1}"),
    (r"\\ln\|x\|", r"\\frac{1}{x^2}"),
    (r"\\frac\{1\}\{a\}F\(ax\+b\)", "a F(ax+b)"),
    (r"\\frac\{1\}\{a\}F\(ax\+b\)", "F(ax+b)"),
    (r"\\frac\{1\}\{a\}F\(ax\+b\)", r"-\\frac{1}{a}F(ax+b)"),
    (r"a\^2\+b\^2\+c\^2-d", "a^2+b^2+c^2+d"),
    (r"a\^2\+b\^2\+c\^2-d", "a^2+b^2+c^2-2d"),
    (r"\\sqrt\{A\^2\+B\^2\+C\^2\}", "A^2+B^2+C^2"),
    (r"\|Ax_0\+By_0\+Cz_0\+D\|", "(Ax_0+By_0+Cz_0+D)"),
    (r"\\sin\(d,\(P\)\)", r"\\cos(d,(P))"),
    (r"\\cos\(\(P\),\(Q\)\)", r"\\sin((P),(Q))"),
    (r"\\cos\(d_1,d_2\)", r"\\sin(d_1,d_2)"),
    (r"\\frac\{1\}\{2\}\|\[\s*\\overrightarrow\{AB\}", r"\\frac{1}{3}|[\\overrightarrow{AB}"),
    (r"\\frac\{1\}\{6\}\|\[\s*\\overrightarrow\{AB\}", r"\\frac{1}{3}|[\\overrightarrow{AB}"),
    (r"\\frac\{1\}\{6\}\|\[\s*\\overrightarrow\{AB\}", r"\\frac{1}{2}|[\\overrightarrow{AB}"),
    (r"Q_3\s*-\s*Q_1", "Q_3 + Q_1"),
    (r"Q_3\s*-\s*Q_1", r"\\frac{Q_3 - Q_1}{2}"),
    (r"u_\{k\+1\}\s*-\s*u_1", "u_{k+1} + u_1"),
    (r"u_\{k\+1\}\s*-\s*u_1", "u_k - u_1"),
    (r"u_\{k\+1\}\s*-\s*u_1", r"\\frac{u_{k+1} - u_1}{2}"),
    (r"1\{,\}5\\Delta_Q", "2{,}5\\Delta_Q"),
    (r"1\{,\}5\\Delta_Q", "0{,}5\\Delta_Q"),
    (r"\\frac\{P\(A \\cap B\)\}\{P\(B\)\}", r"\\frac{P(A \\cap B)}{P(A)}"),
    (r"\\frac\{P\(A \\cap B\)\}\{P\(B\)\}", r"\\frac{P(A \\cup B)}{P(B)}"),
    (r"\\frac\{P\(A \\cap B\)\}\{P\(B\)\}", r"P(A \\cap B)\\cdot P(B)"),
    (r"P\(A\)\+P\(B\)-P\(A\\cap B\)", "P(A)+P(B)+P(A\\cap B)"),
    (r"P\(A\)\+P\(B\)-P\(A\\cap B\)", "P(A)+P(B)"),
    (r"\\frac\{\\ln b\}\{\\ln a\}", r"\\frac{\\ln a}{\\ln b}"),
    (r"\\log_a b \+ \\log_a c", r"\\log_a b \\cdot \\log_a c"),
    (r"\\log_a b \+ \\log_a c", r"\\log_a b - \\log_a c"),
    (r"\(1 \+ r\)\^n", "(1 - r)^n"),
    (r"\(1 \+ r\)\^n", "(1 + nr)"),
    (r"e\^\{rt\}", "e^{-rt}"),
    (r"q\^\{n-1\}", "q^n"),
    (r"\(n-1\)d", "nd"),
    (r"\\frac\{1-q\^n\}\{1-q\}", r"\\frac{1+q^n}{1+q}"),
    (r"\\frac\{4\}\{3\}\\pi R\^3", r"\\frac{4}{3}\\pi R^2"),
    (r"\\frac\{4\}\{3\}\\pi R\^3", r"4\\pi R^3"),
    (r"\\frac\{1\}\{3\}Bh", r"\\frac{1}{2}Bh"),
    # --- Physics specific traps ---
    (r"\\Delta U = A \+ Q", r"\\Delta U = A - Q"),
    (r"\\Delta U = A \+ Q", r"\\Delta U = Q - A"),
    (r"A>0: \\text\{nhận công\}", r"A>0: \\text{sinh công}"),
    (r"\+ 273\{,\}15", "- 273{,}15"),
    (r"1\{,\}8\\,t\(\^\\circ\\text\{C\}\) \+ 32", r"1{,}8\\,t(^\\circ\\text{C}) - 32"),
    (r"1\{,\}8\\,t\(\^\\circ\\text\{C\}\) \+ 32", r"0{,}8\\,t(^\\circ\\text{C}) + 32"),
    (r"m c \\Delta T", r"\\frac{m c}{\\Delta T}"),
    (r"m c \(t_2 - t_1\)", "m c (t_1 - t_2)"),
    (r"\\lambda m", r"\\frac{\\lambda}{m}"),
    (r"\\lambda m", r"\\frac{m}{\\lambda}"),
    (r"L m", r"\\frac{L}{m}"),
    (r"L m", r"\\frac{m}{L}"),
    (r"p_1 V_1 = p_2 V_2", r"\\frac{p_1}{V_1} = \\frac{p_2}{V_2}"),
    (r"p_1 V_1 = p_2 V_2", r"p_1 V_2 = p_2 V_1"),
    (r"\\frac\{V_1\}\{T_1\} = \\frac\{V_2\}\{T_2\}", "V_1 T_1 = V_2 T_2"),
    (r"\\frac\{p_1\}\{T_1\} = \\frac\{p_2\}\{T_2\}", "p_1 T_1 = p_2 T_2"),
    (r"\\frac\{p_1 V_1\}\{T_1\} = \\frac\{p_2 V_2\}\{T_2\}", r"\\frac{p_1 T_1}{V_1} = \\frac{p_2 T_2}{V_2}"),
    (r"\\frac\{p_1 V_1\}\{T_1\} = \\frac\{p_2 V_2\}\{T_2\}", r"p_1 V_1 T_1 = p_2 V_2 T_2"),
    (r"\\frac\{m\}\{M\}RT", r"\\frac{M}{m}RT"),
    (r"\\frac\{1\}\{3\}\\mu m", r"\\frac{2}{3}\\mu m"),
    (r"\\frac\{2\}\{3\}\\mu", r"\\frac{3}{2}\\mu"),
    (r"\\frac\{3\}\{2\}kT", r"\\frac{2}{3}kT"),
    (r"\\frac\{3\}\{2\}kT", r"\\frac{1}{2}kT"),
    (r"\\frac\{3\}\{2\}nRT", r"\\frac{2}{3}nRT"),
    (r"\\frac\{3\}\{2\}nRT", r"\\frac{5}{2}nRT"),
    (r"\\frac\{pM\}\{RT\}", r"\\frac{RT}{pM}"),
    (r"\\frac\{pM\}\{RT\}", r"\\frac{pR}{MT}"),
    (r"\\sin\\alpha", r"\\cos\\alpha"),
    (r"\\cos\\alpha", r"\\sin\\alpha"),
    (r"\\sin\\theta", r"\\cos\\theta"),
    (r"\\cos\\varphi", r"\\sin\\varphi"),
    (r"\\frac\{I_2\}\{I_1\}", r"\\frac{I_1}{I_2}"),
    (r"\\frac\{I_0\}\{\\sqrt\{2\}\}", r"I_0\\sqrt{2}"),
    (r"\\frac\{I_0\}\{\\sqrt\{2\}\}", r"\\frac{I_0}{2}"),
    (r"\\frac\{\\omega\}\{2\\pi\}", r"2\\pi\\omega"),
    (r"-\\frac\{\\Delta\\Phi\}\{\\Delta t\}", r"\\frac{\\Delta t}{\\Delta\\Phi}"),
    (r"\\frac\{c\}\{f\}", r"c f"),
    (r"\\frac\{c\}\{f\}", r"\\frac{f}{c}"),
    (r"A\^\{1/3\}", "A^{1/2}"),
    (r"A\^\{1/3\}", "A^3"),
    (r"A - Z", "A + Z"),
    (r"931\{,\}5", "913{,}5"),
    (r"931\{,\}5", "935{,}1"),
    (r"931\{,\}5", "931{,}5\\times 10^3"),
    (r"m_\{\\text\{trước\}\} - m_\{\\text\{sau\}\}", r"m_{\\text{sau}} - m_{\\text{trước}}"),
    (r"2\^\{-t/T\}", "2^{t/T}"),
    (r"2\^\{-t/T\}", "2^{-T/t}"),
    (r"e\^\{-\\lambda t\}", r"e^{\\lambda t}"),
    (r"\\frac\{\\ln 2\}\{T\}", r"T\\ln 2"),
    (r"\\frac\{T\}\{\\ln 2\}", r"\\frac{\\ln 2}{T}"),
    (r"\\frac\{H_0\}\{H\}", r"\\frac{H}{H_0}"),
    # --- Chemistry specific traps ---
    (r"H_\{2n\}", "H_{2n+2}"),
    (r"H_\{2n\}", "H_{2n-2}"),
    (r"H_\{2n\+3\}", "H_{2n+1}"),
    (r"H_\{2n\+3\}", "H_{2n-1}"),
    (r"14n \+ 17", "14n + 15"),
    (r"14n \+ 17", "14n + 14"),
    (r"3\\text\{NaOH\}", r"2\\text{NaOH}"),
    (r"3n_\\text\{chất béo\}", r"2n_\\text{chất béo}"),
    (r"2\\text\{Ag\}", r"4\\text{Ag}"),
    (r"2\\text\{Ag\}", r"1\\text{Ag}"),
    (r"297", "252"),
    (r"297", "207"),
    (r"\(k-1\)\\text\{H\}_2\\text\{O\}", r"k\\text{H}_2\\text{O}"),
    (r"\(k-1\)\\text\{H\}_2\\text\{O\}", r"(k+1)\\text{H}_2\\text{O}"),
    (r"E\^\\circ_\{\\text\{cathode \(\+\)\}\} - E\^\\circ_\{\\text\{anode \(-\)\}\}", r"E^\\circ_{\\text{anode (-)}} - E^\\circ_{\\text{cathode (+)}}"),
    (r"E\^\\circ_\{\\text\{cathode \(\+\)\}\} - E\^\\circ_\{\\text\{anode \(-\)\}\}", r"E^\\circ_{\\text{cathode (+)}} + E^\\circ_{\\text{anode (-)}}"),
    (r"\\frac\{A I t\}\{n F\}", r"\\frac{n F}{A I t}"),
    (r"\\frac\{A I t\}\{n F\}", r"\\frac{A I n}{t F}"),
    (r"96500", "9650"),
    # --- Generic safe fallbacks (applied only if specific rules produced < 3 distractors) ---
    (r"\\frac\{f\(x\)\}\{x\}", r"\\frac{x}{f(x)}"),
    (r"f''\(x_0\) > 0 \\Rightarrow \\text\{Cực tiểu\}", r"f''(x_0) > 0 \\Rightarrow \\text{Cực đại}"),
    (r"f'\(x_0\) = 0", "f''(x_0) = 0"),
    (r"\\text\{đồng biến\}", r"\\text{nghịch biến}"),
    (r"= -\\frac\{d\}\{c\}", r"= \\frac{d}{c}"),
    (r"= \\frac\{a\}\{c\}", r"= -\\frac{a}{c}"),
    (r"= \\frac\{2ax\+b\}\{m\}", r"= \\frac{ax+b}{m}"),
    (r"= \\frac\{2ax\+b\}\{m\}", r"= -\\frac{2ax+b}{m}"),
    (r"\\frac\{2c\}\{3\} - \\frac\{2b\^2\}\{9a\}", r"\\frac{2c}{3} + \\frac{2b^2}{9a}"),
    (r"\\frac\{bc\}\{9a\}", r"\\frac{bc}{3a}"),
    (r"\\frac\{x\}\{a\}\+\\frac\{y\}\{b\}\+\\frac\{z\}\{c\}=1", r"\\frac{x}{a}+\\frac{y}{b}+\\frac{z}{c}=0"),
    (r"x-x_0", "x+x_0"),
    (r"y-y_0", "y+y_0"),
    (r"z-z_0", "z+z_0"),
    (r"x=x_0\+at", "x=x_0-at"),
    (r"\\frac\{1\}\{2\}m\(v_1\^2 - v_2\^2\)", r"\\frac{1}{2}m(v_1^2 + v_2^2)"),
    (r"\\frac\{Q_\{\\text\{có ích\}\}\}\{Q_\{\\text\{toàn phần\}\}\}", r"\\frac{Q_{\\text{toàn phần}}}{Q_{\\text{có ích}}}"),
    (r"2\\cdot 10\^\{-7\}", r"4\\pi\\cdot 10^{-7}"),
    (r"4\\pi\\cdot 10\^\{-7\}", r"2\\pi\\cdot 10^{-7}"),
    (r"\\frac\{mv\}\{\|q\|B\}", r"\\frac{|q|B}{mv}"),
    (r"\\frac\{2\\pi m\}\{\|q\|B\}", r"\\frac{\\pi m}{|q|B}"),
    (r"\\frac\{E_\{lk\}\}\{A\}", r"\\frac{E_{lk}}{Z}"),
    (r"\\frac\{E_\{lk\}\}\{A\}", r"E_{lk}\\cdot A"),
    (r"\\frac\{M_\{\\text\{polymer\}\}\}\{M_\{\\text\{mắt xích\}\}\}", r"\\frac{M_{\\text{mắt xích}}}{M_{\\text{polymer}}}"),
    (r"\\text\{Gly \(75\)\}", r"\\text{Gly (89)}"),
    (r"\\text\{Ala \(89\)\}", r"\\text{Ala (75)}"),
    (r"\\text\{Lys \(146\)\}", r"\\text{Lys (147)}"),
    (r"\\text\{C\}_6\\text\{H\}_\{12\}\\text\{O\}_6", r"\\text{C}_6\\text{H}_{10}\\text{O}_5"),
    (r"\\text\{C\}_\{12\}\\text\{H\}_\{22\}\\text\{O\}_\{11\}", r"\\text{C}_{12}\\text{H}_{24}\\text{O}_{12}"),
    (r"\\text\{RCOONa\} \+ \\text\{R\}'\\text\{OH\}", r"\\text{RCOOH} + \\text{R}'\\text{ONa}"),
    (r"\\text\{Thiên nhiên", r"\\text{Tổng hợp"),
    (r"\\text\{Trùng hợp:", r"\\text{Trùng ngưng:"),
    (r"\\text\{Cắt mạch", r"\\text{Tăng mạch"),
    (r"1:\\text\{PET\}", r"1:\text{PVC}"),
    (r"2:\\text\{HDPE\}", r"2:\text{LDPE}"),
    (r"3:\\text\{PVC\}", r"3:\text{PP}"),
    # --- Additional surgical traps to reach 100% on-topic across all 86 formulas ---
    (r"\\Rightarrow x = x_0", r"\Rightarrow y = x_0"),
    (r"\\Rightarrow y = y_0", r"\Rightarrow x = y_0"),
    (r"= \\pm\\infty", "= 0"),
    (r"\(cx\+d\)\^2", "(cx+d)"),
    (r"v\(t\) = s'\(t\)", "s(t) = v'(t)"),
    (r"a\(t\) = v'\(t\)", "a(t) = s'(t)"),
    (r"\|v\(t\)\|", "v(t)"),
    (r"x_1x_2\+y_1y_2\+z_1z_2", "x_1x_2-y_1y_2-z_1z_2"),
    (r"z_1&x_1", "x_1&z_1"),
    (r"y_1&z_1", "z_1&y_1"),
    (r"\|\[\s*\\overrightarrow\{AM\},\\vec\{u\}\s*\]\|", r"|\overrightarrow{AM}\cdot\vec{u}|"),
    (r"\{\|\\vec\{u\}\|\}", r"{|\vec{u}|^2}"),
    (r"\{\|\[\s*\\vec\{u\}_1,\\vec\{u\}_2\s*\]\|\}", r"{|\vec{u}_1|\cdot|\vec{u}_2|}"),
    (r"P\(B\)\\cdot P\(A\|B\)", r"P(A)\cdot P(A|B)"),
    (r"P\(A\)\\cdot P\(B\|A\)", r"P(B)\cdot P(B|A)"),
    (r"P\(B\)\\cdot P\(A\|B\) = P\(A\)\\cdot P\(B\|A\)", r"P(B)+P(A|B) = P(A)+P(B|A)"),
    (r"\+ P\(\\overline\{B\}\)\\cdot P\(A\|\\overline\{B\}\)", r"- P(\overline{B})\cdot P(A|\overline{B})"),
    (r"P\(A\|\\overline\{B\}\)", r"P(\overline{B}|A)"),
    (r"P\(B\|A\) =", "P(A|B) ="),
    (r"m_1 c_1 \\Delta t_1 = m_2 c_2 \\Delta t_2", r"m_1 c_1 \Delta t_2 = m_2 c_2 \Delta t_1"),
    (r"Q_\{\\text\{tỏa\}\} = Q_\{\\text\{thu\}\}", r"Q_{\text{tỏa}} + Q_{\text{thu}} = 0"),
    (r"m_1 c_1 \\Delta t_1", r"\frac{m_1}{c_1}\Delta t_1"),
    (r"B I l \\sin\\alpha", r"B I l \tan\alpha"),
    (r"B I l \\sin\\alpha", r"\frac{B I}{l}\sin\alpha"),
    (r"N B S \\cos\\alpha", r"N B S \tan\alpha"),
    (r"N B S \\cos\\alpha", r"\frac{B S}{N}\cos\alpha"),
    (r"B l v \\sin\\theta", r"B l v \tan\theta"),
    (r"B l v \\sin\\theta", r"\frac{B l}{v}\sin\theta"),
    (r"\\text\{NaOH\}", r"\text{KOH (dư ở nhiệt độ thường)}"),
    (r"\\text\{R\}'\\text\{OH\}", r"\text{ROH}"),
    (r"visco, acetate", "nylon-6,6, tơ nitron"),
    (r"cao su TN", "cao su buna"),
    (r"liên kết bội", "chỉ có liên kết đơn"),
    (r"2 nhóm chức", "1 nhóm chức"),
    (r"\\text\{H\}_2\\text\{O\}", r"\text{O}_2"),
    (r"nhiệt phân PS", "trùng hợp PS"),
    (r"-\\text\{S\}-\\text\{S\}-", r"-\text{O}-\text{O}-"),
    (r"thủy phân PVAc", "đốt cháy PVAc"),
    (r"bằng 0 tại hữu hạn điểm", "bằng 0 tại vô số điểm"),
]


def generate_tricky_distractors(latex: str, rng: random.Random) -> list:
    """Create 3 plausible, surgical formula traps mutated directly from `latex`."""
    candidates = []
    seen = {latex}

    def add_cand(s: str):
        s = s.strip()
        if s and s not in seen:
            seen.add(s)
            candidates.append(s)

    # Pass 1: apply targeted surgical mutations
    for pat, repl in TRAP_MUTATIONS:
        if re.search(pat, latex):
            lit = repl.replace("\\\\", "\\")
            mut = re.sub(pat, lambda _, s=lit: s, latex, count=1)
            add_cand(mut)

    # Pass 2: if still < 3, do safe sign/number flips
    if len(candidates) < 3:
        safe_flips = [
            (r"(?<![a-zA-Z\\])\+ ", "- "),
            (r"(?<![a-zA-Z\\])- ", "+ "),
            (r" = ", r" \ne "),
            (r">", "<"),
            (r"<", ">"),
            (r"\^2", "^3"),
            (r"\^3", "^2"),
            (r"\\frac\{1\}\{2\}", r"\frac{1}{4}"),
            (r"\\frac\{1\}\{3\}", r"\frac{2}{3}"),
            (r"2(?![0-9])", "3"),
            (r"3(?![0-9])", "2"),
        ]
        for pat, repl in safe_flips:
            if len(candidates) >= 5:
                break
            if re.search(pat, latex):
                lit = repl.replace("\\\\", "\\")
                add_cand(re.sub(pat, lambda _, s=lit: s, latex, count=1))

    # Pass 3: combine first candidate with another mutation if still < 3
    if len(candidates) < 3 and candidates:
        base = candidates[0]
        for pat, repl in TRAP_MUTATIONS:
            if len(candidates) >= 3:
                break
            if re.search(pat, base):
                lit = repl.replace("\\\\", "\\")
                add_cand(re.sub(pat, lambda _, s=lit: s, base, count=1))

    if len(candidates) > 3:
        return rng.sample(candidates, 3)
    return candidates


def build_formula_mcqs(sub: str, js_filename: str, prefix: str):
    items = parse_formulas_js(os.path.join(DATA_DIR, js_filename))
    if len(items) < 4:
        return []
    rng = random.Random(42)
    out = []
    for idx, (sec, name, latex) in enumerate(items):
        picked = generate_tricky_distractors(latex, rng)
        if len(picked) < 3:
            # Last-resort same-chapter fallback (never cross-chapter)
            same_sec = [it[2] for it in items if it[0] == sec and it[2] != latex and it[2] not in picked]
            for s_alt in same_sec:
                if len(picked) >= 3:
                    break
                picked.append(s_alt)
        if len(picked) < 3:
            continue
        opts_raw = [latex] + picked[:3]
        rng.shuffle(opts_raw)
        ans = opts_raw.index(latex)
        opts = [f"${o}$" for o in opts_raw]
        cid = classify_chapter(sub, f"{sec} {name}")
        out.append({
            "id": f"{prefix}_f{idx + 1}",
            "chapter": cid,
            "level": "nhan-biet",
            "qType": "mcq",
            "question": f"<b>[Hỏi Công thức]</b> Công thức đúng cho <b>{name}</b> ({sec}) là:",
            "options": opts,
            "answer": ans,
            "explain": f"Công thức chuẩn cần ghi nhớ: $${latex}$$",
        })
    return out


SUBJECT_GUARD_RE = {
    "math": re.compile(r"hàm số|đạo hàm|nguyên hàm|tích phân|vectơ|oxyz|mặt phẳng|đường thẳng|mặt cầu|tiệm cận|cực trị|xác suất|thống kê|phương sai|tứ phân vị|đồng biến|nghịch biến|logarit|mũ", re.IGNORECASE),
    "physics": re.compile(r"nhiệt|nội năng|khí|áp suất|từ trường|cảm ứng từ|từ thông|lực từ|hạt nhân|phóng xạ|đồng vị|phân hạch|nhiệt hạch|điện từ|xoay chiều|kelvin|boyle|charles|lorentz|faraday|lenz", re.IGNORECASE),
    "chemistry": re.compile(r"ester|lipid|chất béo|xà phòng|giặt rửa|glucose|fructose|saccharose|maltose|tinh bột|cellulose|amine|aniline|amino acid|peptide|protein|biuret|polymer|monomer|trùng hợp|trùng ngưng|pin điện|điện phân|anode|cathode|kim loại|ăn mòn|dãy điện hóa|hợp kim|carbo", re.IGNORECASE),
}

def mine_subject(sub: str):
    seen = set()
    mcqs = []
    tfs = []
    guard = SUBJECT_GUARD_RE[sub]
    for fp in sorted(glob.glob(os.path.join(EXAMS_DIR, sub, "*.json"))):
        try:
            data = json.load(open(fp, encoding="utf-8"))
        except Exception:
            continue
        src_title = data.get("title", "")
        for q in data.get("questions", []):
            norm = clean_norm(q.get("question", ""))
            if not norm or norm in seen:
                continue
            if is_pure_theory_mcq(q):
                full_t = q["question"] + " " + " ".join(q["options"])
                if not guard.search(full_t):
                    continue
                seen.add(norm)
                cid = classify_chapter(sub, full_t)
                mcqs.append({
                    "id": f"m_{sub[0]}_{len(mcqs) + 1}",
                    "chapter": cid,
                    "level": q.get("level") or "nhan-biet",
                    "qType": "mcq",
                    "question": q["question"],
                    "options": q["options"],
                    "answer": q["answer"],
                    "explain": q.get("explain") or f"Trích từ: {src_title}",
                })
            elif is_pure_theory_tf(q):
                all_t = q["question"] + " " + " ".join(it.get("text", "") for it in q["items"])
                if not guard.search(all_t):
                    continue
                seen.add(norm)
                cid = classify_chapter(sub, all_t)
                tfs.append({
                    "id": f"t_{sub[0]}_{len(tfs) + 1}",
                    "chapter": cid,
                    "level": q.get("level") or "thong-hieu",
                    "qType": "tf",
                    "question": q["question"],
                    "items": q["items"],
                    "explain": q.get("explain") or f"Trích từ: {src_title}",
                })
    return mcqs, tfs


def main():
    result = {}
    formula_map = {
        "math": ("math-formulas.js", "mf"),
        "physics": ("physics-formulas.js", "pf"),
        "chemistry": ("chem-formulas.js", "cf"),
    }
    for sub in ["math", "physics", "chemistry"]:
        mcqs, tfs = mine_subject(sub)
        f_file, f_pref = formula_map[sub]
        f_mcqs = build_formula_mcqs(sub, f_file, f_pref)
        all_mcqs = f_mcqs + mcqs
        result[sub] = {"mcq": all_mcqs, "tf": tfs}
        print(f"{sub:10s}: formula_mcq={len(f_mcqs):3d} | mined_mcq={len(mcqs):3d} | mined_tf={len(tfs):3d} | TOTAL={len(all_mcqs) + len(tfs):3d}")

    with open(OUT_FILE, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by tools/theory_miner.py — 0-token Pure Theory & Formula Bank\n")
        f.write("window.MINED_THEORY_BANK = ")
        json.dump(result, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print(f"Wrote {OUT_FILE}")


if __name__ == "__main__":
    main()
