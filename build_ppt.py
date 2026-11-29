#!/usr/bin/env python3
"""Fill the Pune Hacks template with SkillDNA AI pitch content + app screenshots."""
from copy import deepcopy
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.shapes import MSO_SHAPE_TYPE
from pptx.enum.text import PP_ALIGN

SRC = "Pune Hacks Template.pptx"
OUT = "SkillDNA AI - Pune Hacks.pptx"
A = "ppt_assets/"

prs = Presentation(SRC)
slides = list(prs.slides)
SW, SH = prs.slide_width, prs.slide_height


def textboxes(slide):
    return [sh for sh in slide.shapes if sh.shape_type == MSO_SHAPE_TYPE.TEXT_BOX]


def para_template(tf):
    """Deep-copy the first paragraph's XML as a template for new paragraphs."""
    return deepcopy(tf.paragraphs[0]._p)


def fill_body(slide, lines, size=14, align=PP_ALIGN.LEFT):
    """Replace the body text box (the lower, wider text box) with bullet lines."""
    boxes = sorted(textboxes(slide), key=lambda b: b.top)
    body = boxes[-1]
    tf = body.text_frame
    tf.word_wrap = True
    # capture formatting from first run
    first_run = tf.paragraphs[0].runs[0] if tf.paragraphs[0].runs else None
    font_name = first_run.font.name if first_run and first_run.font.name else "Open Sans"
    color = None
    try:
        if first_run and first_run.font.color and first_run.font.color.type is not None:
            color = first_run.font.color.rgb
    except Exception:
        pass

    # remove all but first paragraph
    paras = list(tf.paragraphs)
    for p in paras[1:]:
        p._p.getparent().remove(p._p)
    p0 = tf.paragraphs[0]
    # remove extra runs in first paragraph
    runs = list(p0.runs)
    for r in runs[1:]:
        r._r.getparent().remove(r._r)
    if runs:
        runs[0].text = lines[0]
    else:
        p0.add_run().text = lines[0]
    # add remaining paragraphs from template
    tpl = para_template(tf)
    for line in lines[1:]:
        newp = deepcopy(tpl)
        tf._txBody.append(newp)
    # now set text on all paragraphs
    for para, line in zip(tf.paragraphs, lines):
        rs = para.runs
        if rs:
            rs[0].text = line
            for r in rs[1:]:
                r._r.getparent().remove(r._r)
        else:
            para.add_run().text = line
        para.alignment = align
        for r in para.runs:
            r.font.name = font_name
            r.font.size = Pt(size)
            r.font.bold = False
            if color:
                r.font.color.rgb = color
    # widen body box for readability
    body.left = Inches(0.55)
    body.top = Inches(1.35)
    body.width = Inches(8.9)
    body.height = Inches(4.1)
    return body


def set_title(slide, text):
    boxes = sorted(textboxes(slide), key=lambda b: b.top)
    tb = boxes[0]
    tf = tb.text_frame
    # drop extra paragraphs (e.g. "(Optional but Recommended)")
    for para in list(tf.paragraphs)[1:]:
        para._p.getparent().remove(para._p)
    p = tf.paragraphs[0]
    if p.runs:
        p.runs[0].text = text
        for r in p.runs[1:]:
            r._r.getparent().remove(r._r)
    else:
        p.add_run().text = text
    return tb


def add_img(slide, file, x, y, w):
    return slide.shapes.add_picture(A + file, Inches(x), Inches(y), width=Inches(w))


def add_text(slide, text, x, y, w, h, size=11, bold=False, align=PP_ALIGN.CENTER, color=None):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.name = "Open Sans"
    r.font.size = Pt(size)
    r.font.bold = bold
    if color:
        r.font.color.rgb = color
    return tb


# ---------------- Slide 1 : Title ----------------
s = slides[0]
boxes = textboxes(s)
# boxes order: Project Name, Team Name, Team Member Name(+":"), Pune Hacks
for tb, txt in zip(boxes[:3], [
    "SkillDNA AI",
    "From Service to Success",
    "Skills-to-Career Transition for Veterans",
]):
    tf = tb.text_frame
    for para in list(tf.paragraphs)[1:]:
        para._p.getparent().remove(para._p)
    p = tf.paragraphs[0]
    for r in list(p.runs)[1:]:
        r._r.getparent().remove(r._r)
    if p.runs:
        p.runs[0].text = txt
    else:
        p.add_run().text = txt
# add hero screenshot on the right
add_img(s, "landing.png", 5.15, 0.85, 4.6)

# ---------------- Slide 2 : Problem ----------------
s = slides[1]
set_title(s, "The Problem")
fill_body(
    s,
    [
        "• Veterans struggle to translate military experience into civilian job language — equivalent skills go unrecognized.",
        "• Employers often don't understand service records, so strong candidates get filtered out early.",
        "• Families want to help but lack a structured, privacy-safe way to support the transition.",
        "• Transitioning service members need clear pathways: training, mentors, and verified employment routes.",
        "• Classified or operational details must never be required — privacy is non-negotiable.",
    ],
    size=15,
)

# ---------------- Slide 3 : Solution ----------------
s = slides[2]
set_title(s, "Our Solution")
fill_body(
    s,
    [
        "SkillDNA AI — a frontend demo platform that turns service experience into recognized civilian competencies.",
        "• Guided skill translation maps non-sensitive experience to transferable skills and role families.",
        "• An interactive SkillDNA map reveals strengths, connections, and civilian relevance.",
        "• Resume builder in plain language, skill gap analysis, and a personalized learning roadmap.",
        "• Mentorship from veterans who completed similar transitions + family resources with veteran-controlled progress sharing.",
        "• Opportunity discovery: jobs, internships, apprenticeships, certifications — every listing demo-labeled.",
    ],
    size=14,
)

# ---------------- Slide 4 : Key Features ----------------
s = slides[3]
set_title(s, "Key Features")
fill_body(
    s,
    [
        "1. Skill Translation — deterministic demo AI maps experience keywords to transferable skills (labeled 'AI-assisted demo simulation').",
        "2. Interactive SkillDNA Visualization — clickable skill network with origins and civilian applications.",
        "3. Career Match & Comparison — 9 career profiles, match %, save careers, compare up to 3 side by side.",
        "4. Skill Gap Analysis & Roadmap — target-career readiness ring + phased learning milestones with notes.",
        "5. Resume Builder — 3 templates, live preview, add/remove experience, dependency-free PDF export.",
        "6. Family & Support — opt-in read-only progress snapshot the veteran controls; transition guides for families.",
    ],
    size=14,
)

# ---------------- Slide 5 : Demo / Product ----------------
s = slides[4]
set_title(s, "Demo / Product")
# hide original body text
boxes = sorted(textboxes(s), key=lambda b: b.top)
body = boxes[-1]
tf = body.text_frame
for para in list(tf.paragraphs):
    para._p.getparent().remove(para._p)
p = tf.add_paragraph()
p.add_run().text = " "
# 4 screenshots in a row: the product flow
imgs = [
    ("experience.png", "1 · Experience"),
    ("skilldna.png", "2 · SkillDNA"),
    ("careers.png", "3 · Career Match"),
    ("roadmap.png", "4 · Roadmap"),
]
x = 0.30
for f, label in imgs:
    add_img(s, f, x, 1.35, 2.28)
    add_text(s, label, x, 3.05, 2.28, 0.3, size=10, bold=True)
    x += 2.42
add_text(
    s,
    "Live frontend demo — every screen above is the real running app. Try it: pnpm dev → localhost:8443",
    0.4, 3.55, 9.2, 0.4, size=12, bold=True,
)
add_text(
    s,
    "Flow: tell your story → discover your SkillDNA → match careers → follow your roadmap → build your resume → bring your family along",
    0.4, 4.05, 9.2, 0.8, size=12,
)
add_text(
    s,
    "Also included: mentorship from veteran mentors, skill gap analysis, opportunities, settings with themes — all persisted in localStorage.",
    0.4, 4.75, 9.2, 0.7, size=11,
)

# ---------------- Slide 6 : Build Process ----------------
s = slides[5]
set_title(s, "Build Process & Tech")
fill_body(
    s,
    [
        "• Stack: React 19 + TypeScript + Vite + Tailwind CSS v4 — 100% frontend, no backend or API keys required.",
        "• State: versioned localStorage persistence — profile, skills, careers, roadmap, resume, preferences all survive refresh.",
        "• Skill inference: deterministic keyword rules over the user's own experience text — honest 'demo simulation', never fake AI claims.",
        "• Visualizations: custom SVG double-helix hero + interactive 2D skill graph — no WebGL dependency.",
        "• PDF export: dependency-free text-PDF writer built from scratch.",
        "• Quality: strict TypeScript, production build, 12 automated demo-logic checks, and browser-tested interactions.",
    ],
    size=14,
)

# ---------------- Slide 7 : Impact & Use Case ----------------
s = slides[6]
set_title(s, "Impact & Use Case")
fill_body(
    s,
    [
        "• Users: veterans, transitioning service members, their families, employers, skilling providers, and veteran-support organizations.",
        "• Impact: service experience is treated as the foundation — not a deficit — and translated into recognized civilian competencies.",
        "• Trust: every AI feature is labeled a demo simulation; all careers, mentors, and listings are fictional and clearly marked.",
        "• Measures to track (voluntary sharing): verified employer connections, training completion, interviews, placements, sustained employment.",
        "• Sustainability: employer & institutional subscriptions, recruitment partnerships, and sponsored training pathways.",
    ],
    size=14,
)

# ---------------- Slide 8 : Future Scope ----------------
s = slides[7]
set_title(s, "Future Scope")
fill_body(
    s,
    [
        "• Real, privacy-preserving skill inference with mandatory user review before anything is published.",
        "• Verified employer, apprenticeship, and certification partnerships with outcome tracking.",
        "• Family member accounts with granular, veteran-controlled progress sharing.",
        "• Integrations with veteran-service organizations and credentialing/articulation agreements.",
        "• Outcome analytics dashboard: interviews, placements, and sustained employment over time.",
        "• Guided onboarding for employers to translate military experience into structured role requirements.",
    ],
    size=14,
)

# ---------------- Slide 9 : Thank You ----------------
s = slides[8]
boxes = sorted(textboxes(s), key=lambda b: b.top)
boxes[0].text_frame.paragraphs[0].runs[0].text = "Thank You"
body_tf = boxes[1].text_frame
for para in list(body_tf.paragraphs):
    para._p.getparent().remove(para._p)
for i, line in enumerate([
    "SkillDNA AI — From Service to Success",
    "Frontend-only demo · React + TypeScript + Vite",
    "Run it: pnpm install && pnpm dev → http://localhost:8443",
]):
    p = body_tf.add_paragraph()
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = line
    r.font.name = "Open Sans"
    r.font.size = Pt(16 if i == 0 else 13)
    r.font.bold = i == 0

prs.save(OUT)
print("saved", OUT)
