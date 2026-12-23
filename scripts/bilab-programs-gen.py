import json, html, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BASE = os.path.join(ROOT, "bilab", "programs")

DATA = json.load(open(os.path.join(BASE, "programs.json"), encoding="utf-8"))
TRACKS = DATA["tracks"]
LADDER_AR = dict(zip(DATA["ladder"], DATA["ladderAr"]))
MONTHS_EN = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
MONTHS_AR = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]

def bi(en, ar):
    return '<span class="i18n-en">' + esc(en) + '</span><span class="i18n-ar">' + esc(ar) + '</span>'

def bib(en, ar):
    a = bi(en, ar)
    return a.replace('class="i18n-en"', 'class="i18n-en" data-blk').replace('class="i18n-ar"', 'class="i18n-ar" data-blk')

def esc(s):
    return html.escape(str(s), quote=True)

def fmt_date(iso):
    y, m, d = [int(x) for x in iso.split("-")]
    return bi("%d %s %d" % (d, MONTHS_EN[m-1], y), "%d %s %d" % (d, MONTHS_AR[m-1], y))

TOPBAR = """<header class="top"><div class="container row">
<a class="wm" href="/ai/"><span class="mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="17" r="2.2"/><circle cx="19" cy="17" r="2.2"/><path d="M10.8 6.8 6.3 15.2M13.2 6.8l4.5 8.4M7.2 17h9.6"/></svg></span>
<span>B.I.Lab <span style="color:var(--accent)">Programs</span></span></a>
<nav class="links">__LINKS__</nav>
<div class="acts"><button class="tg" id="langBtn" type="button" aria-pressed="false">العربية</button></div>
</div></header>"""

FOOTER = """<footer class="ft"><div class="container fr">
<div>__L1__</div>
<div><a href="https://orcid.org/0009-0003-7485-3575" target="_blank" rel="noopener">ORCID 0009-0003-7485-3575</a></div>
</div></footer>"""

JS = """<script>
(function(){
  var root=document.documentElement; root.classList.add('js');
  var btn=document.getElementById('langBtn');
  function setLang(l){ var ar=l==='ar';
    root.setAttribute('lang',l); root.setAttribute('dir',ar?'rtl':'ltr');
    btn.textContent=ar?'English':'العربية'; btn.setAttribute('aria-pressed',String(ar));
    var b=document.body; if(b&&b.dataset.tEn){document.title=ar?b.dataset.tAr:b.dataset.tEn;}
  }
  btn.addEventListener('click',function(){ setLang(root.getAttribute('lang')==='ar'?'en':'ar'); });
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){e.target.classList.add('on'); io.unobserve(e.target);} });},{threshold:.12});
    rv.forEach(function(el){io.observe(el);});
  } else { rv.forEach(function(el){el.classList.add('on');}); }
})();
</script>"""
def shell(title, desc, prefix, body, accent, soft, canonical):
    parts = []
    parts.append("<!DOCTYPE html>")
    parts.append('<html lang="en" dir="ltr">')
    parts.append("<head>")
    parts.append('<meta charset="UTF-8">')
    parts.append('<meta name="viewport" content="width=device-width, initial-scale=1.0">')
    parts.append("<title>" + title + "</title>")
    parts.append('<meta name="description" content="' + esc(desc) + '">')
    parts.append('<meta property="og:title" content="' + esc(title) + '">')
    parts.append('<meta property="og:description" content="' + esc(desc) + '">')
    parts.append('<link rel="canonical" href="' + canonical + '">')
    parts.append('<link rel="stylesheet" href="/bilab/programs/fonts.css">')
    parts.append('<link rel="stylesheet" href="' + prefix + 'programs.css">')
    parts.append("<style>:root{--accent:" + accent + ";--accent-soft:" + soft + ";}</style>")
    parts.append("</head>")
    parts.append("<body>")
    parts.append(body)
    parts.append("</body>")
    parts.append("</html>")
    return chr(10).join(parts)

def sec(num, en, ar, inner, extra=""):
    return ('<section class="sec rv" id="%s"><div class="container">'
            '<span class="no">%s</span><h2>%s</h2>%s</div></section>'
            % (extra or ("s" + num), num, bi(en, ar), inner))

def ulist(items, cls="olist"):
    li = "".join("<li><span class=\"n\">%02d</span><span>%s</span></li>" % (k + 1, bi(x["en"], x["ar"])) for k, x in enumerate(items))
    return '<ul class="%s">%s</ul>' % (cls, li)

def cards(items, cls="card"):
    out = []
    for it in items:
        art = it.get("art")
        extra = ('<span class="art">%s</span>' % bi(art["en"], art["ar"])) if art else ""
        out.append('<div class="%s"><h3>%s</h3><p>%s</p>%s</div>' % (cls, bi(it["t"]["en"], it["t"]["ar"]), bi(it["d"]["en"], it["d"]["ar"]), extra))
    return "".join(out)

def steps(items):
    return '<div class="steps">' + "".join('<div class="step"><h3>%s</h3><p>%s</p></div>' % (bi(i["t"]["en"], i["t"]["ar"]), bi(i["d"]["en"], i["d"]["ar"])) for i in items) + "</div>"

def timeline(items):
    rows = []
    for it in items:
        rows.append('<div class="wk"><div class="w">%s</div><h3>%s</h3><p>%s</p></div>'
                    % (esc(it["w"]), bi(it["t"]["en"], it["t"]["ar"]), bi(it["d"]["en"], it["d"]["ar"])))
    return '<div class="tl rv">' + "".join(rows) + "</div>"

def spec_rows(p):
    tr = TRACKS[p["track"]]
    rows = [
        ("Track", tr["en"], tr["ar"]),
        ("Duration", "%d weeks" % p["weeks"], "%d أسبوعاً" % p["weeks"]),
        ("Format", p["mode"]["en"], p["mode"]["ar"]),
        ("Location", p["location"]["en"], p["location"]["ar"]),
        ("Weekly timing", p["time"]["en"], p["time"]["ar"]),
        ("Level", p["level"], {"Beginner": "مبتدئ", "Intermediate": "متوسط", "Advanced": "متقدم", "Executive": "تنفيذي"}.get(p["level"], p["level"])),
        ("Badge target", p["badge"], LADDER_AR.get(p["badge"], p["badge"])),
    ]
    out = []
    for k, e, a in rows:
        out.append('<div class="r"><span class="k">%s</span><span class="v">%s</span></div>' % (bi(k, {"Track": "المسار", "Duration": "المدة", "Format": "النمط", "Location": "الموقع", "Weekly timing": "التوقيت الأسبوعي", "Level": "المستوى", "Badge target": "شارة المستوى"}.get(k, k)), bi(e, a)))
    return "".join(out)

def links_html(current):
    items = [("programs", "Programs", "البرامج", "/bilab/programs/"), ("bilab", "B.I.Lab", "بي.آي.لاب", "/bilab/"), ("ai", "Ecosystem", "النظام البيئي", "/ai/")]
    out = []
    for key, en, ar, href in items:
        cur = ' aria-current="page"' if key == current else ""
        out.append('<a href="%s"%s>%s</a>' % (href or "?", cur, bi(en, ar)))
    return "".join(out)

def status_chip(p):
    if p["status"] == "open":
        return '<span class="chip chip-live"><span class="dot"></span>%s</span>' % bi("Applications open", "باب الترشيح مفتوح")
    return '<span class="chip chip-soon"><span class="dot"></span>%s</span>' % bi("Next cohort", "الدفعة القادمة")

def related_cards(p, allp):
    same = [x for x in allp if x["slug"] != p["slug"] and x["track"] == p["track"]]
    fill = [x for x in allp if x["slug"] != p["slug"] and x["track"] != p["track"]]
    picks = (same + fill)[:3]
    out = []
    for x in picks:
        out.append('<a class="rel rv" href="../%s/"><div class="t">%s</div><div class="m">%s · %d</div></a>'
                   % (x["slug"], bi(x["title"]["en"], x["title"]["ar"]), esc(x["code"]), x["weeks"]))
    return '<div class="related"><h2>%s</h2><div class="rel-grid">%s</div></div>' % (bi("Related programs", "برامج ذات صلة"), "".join(out))

def render_program(p, allp):
    tr = TRACKS[p["track"]]
    title_attr = "%s | B.I.Lab" % p["title"]["en"]
    body = []
    body.append('<div class="bg" style="--accent:%s;--accent-soft:%s"></div>' % (tr["accent"], tr["soft"]))
    body.append(TOPBAR.replace("__LINKS__", links_html("programs")))
    hero = []
    hero.append('<div class="eyebrow"><span class="crumb">%s</span>%s<span class="chip">%s · %s</span></div>'
                % (bi("Programs / %s" % tr["en"], "البرامج / %s" % tr["ar"]), status_chip(p), esc(p["code"]), bi(p["level"], {"Intermediate": "متوسط", "Advanced": "متقدم", "Executive": "تنفيذي", "Beginner": "مبتدئ"}.get(p["level"], ""))))
    hero.append("<h1>%s</h1>" % bi(p["title"]["en"], p["title"]["ar"]))
    hero.append('<p class="tag">%s</p>' % bi(p["tagline"]["en"], p["tagline"]["ar"]))
    left = "<div>" + "".join(hero) + '<div class="cta-row"><a class="btn btn-p" href="/bilab/">%s</a><a class="btn btn-g" href="/ai/">%s</a></div>' % (
        bi("Nominate through your campus", "رشّح عبر جامعتك"), bi("See the ecosystem", "انظر النظام البيئي")) + "</div>"
    right = '<aside class="spec rv">%s<div class="r"><span class="k">%s</span><span class="v">%s</span></div><div class="r"><span class="k">%s</span><span class="v">%s</span></div></aside>' % (
        spec_rows(p), bi("Cohort start", "بداية الدفعة"), fmt_date(p["start"]), bi("Tuition", "الرسوم"), bi(p["tuition"]["en"], p["tuition"]["ar"]))
    body.append('<section class="hero"><div class="container"><div class="hero-grid">%s%s</div></div></section>' % (left, right))
    body.append(sec("01", "Purpose", "الغرض", bib(p["purpose"]["en"], p["purpose"]["ar"]), "purpose"))
    body.append(sec("02", "Context", "السياق", bib(p["context"]["en"], p["context"]["ar"]), "context"))
    body.append(sec("03", "Who it is for", "لمن هذا البرنامج", ulist(p["audience"]), "audience"))
    body.append(sec("04", "Learning outcomes", "مخرجات التعلّم", '<p class="lede">%s</p>%s' % (bi("On completion, participants can:", "عند الإتمام، يكون المشارك قادراً على:"), ulist(p["outcomes"])), "outcomes"))
    body.append(sec("05", "Curriculum", "المنهج", '<p class="lede">%s</p>%s' % (bi("Eight focused modules, each ending in a reviewed build.", "وحدات مركزة تنتهي كل واحدة ببناء مُراجَع."), timeline(p["curriculum"])), "curriculum"))
    body.append(sec("06", "Duration, schedule &amp; prerequisites", "المدة والجدول والمتطلبات",
                    '<div class="cols-2"><div class="card"><h3>%s</h3><p>%s</p></div><div class="card"><h3>%s</h3><p>%s</p></div></div>%s'
                    % (bi("Cadence", "الإيقاع"), bib(p["schedule"]["en"], p["schedule"]["ar"]), bi("Prerequisites", "المتطلبات السابقة"), ulist(p["prereq"]), ""), "logistics"))
    body.append(sec("07", "Projects", "المشاريع", '<div class="grid-3">%s</div>' % cards(p["projects"], "card proj"), "projects"))
    body.append(sec("08", "Facilities", "المرافق", '<div class="grid-3">%s</div>' % cards(p["facilities"], "card facl"), "facilities"))
    body.append(sec("09", "Implementation pathway", "مسار التنفيذ", '<p class="lede">%s</p>%s' % (bi("How a partner university runs this program, end to end.", "كيف تشغّل جامعة شريكة هذا البرنامج من البداية إلى النهاية."), steps(p["pathway"])), "pathway"))
    body.append('<section class="sec"><div class="container">%s</div></section>' % related_cards(p, allp))
    body.append(FOOTER.replace("__L1__", bi("B.I.Lab is BrainSAIT's innovation lab — challenge-based programs built with PNU and partner universities.", "B.I.Lab هو مختبر براين سايت للابتكار — برامج قائمة على التحديات تُبنى مع جامعة الأميرة نورة والجامعات الشريكة.")))
    body.append(JS)
    head = shell(title_attr, p["tagline"]["en"], "../", "\n".join(body), tr["accent"], tr["soft"], "https://fadil369.github.io/bilab/programs/" + p["slug"] + "/")
    head = head.replace("<body>", '<body data-t-en="%s" data-t-ar="%s">' % (esc(title_attr), esc("%s | B.I.Lab" % p["title"]["ar"])))
    return head

CATALOG_JS = """<script>
(function(){
  var btns=document.querySelectorAll('.filters button'), cards=document.querySelectorAll('.pcard'), heads=document.querySelectorAll('.track-h');
  btns.forEach(function(b){ b.addEventListener('click',function(){
    var t=b.getAttribute('data-t');
    btns.forEach(function(x){ x.setAttribute('aria-pressed', String(x===b)); });
    cards.forEach(function(c){ var on=(t==='ALL'||c.getAttribute('data-track')===t); c.style.display=on?'':'none'; });
    heads.forEach(function(h){ var on=(t==='ALL'||h.getAttribute('data-track')===t); h.style.display=on?'':'none'; });
  }); });
  var root=document.documentElement; root.classList.add('js');
  var lb=document.getElementById('langBtn');
  lb.addEventListener('click',function(){ var ar=root.getAttribute('lang')!=='ar';
    root.setAttribute('lang', ar?'ar':'en'); root.setAttribute('dir', ar?'rtl':'ltr');
    lb.textContent=ar?'English':lb.getAttribute('data-ar-label'); });
  lb.setAttribute('data-ar-label', lb.textContent);
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window || 'IntersectionObserver' in window){}
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target);}});},{threshold:.1});
    rv.forEach(function(el){io.observe(el);});
  } else { rv.forEach(function(el){el.classList.add('on');}); }
})();
</script>"""

def render_catalog(allp):
    body = []
    body.append('<div class="bg"></div>')
    body.append(TOPBAR.replace("__LINKS__", links_html("programs")))
    hero = ['<div class="eyebrow"><span class="chip chip-live"><span class="dot"></span>%s</span><span class="crumb">%s</span></div>'
            % (bi("Cohort-1 opens February 2027", "تفتح الدفعة الأولى فبراير 2027"), bi("BrainSAIT × PNU × partner universities", "برين سايت × جامعة الأميرة نورة × جامعات شريكة"))]
    hero.append('<h1>%s</h1>' % bi("Programs for the clinical decade", "برامج للعقد السريري"))
    hero.append('<p class="tag">%s</p>' % bi("Ten challenge-based programs in health IoT, clinical AI, digital products, trust, robotics and executive transformation — each one ends in a shipped artifact and a verifiable badge.", "عشرة برامج قائمة على التحديات في إنترنت الأشياء الصحي والذكاء السريري والمنتجات الرقمية والثقة والروبوتات والتحول التنفيذي — كل برنامج ينتهي بمُخرج حقيقي وشارة قابلة للتحقق."))
    body.append('<section class="hero"><div class="container">%s</div></section>' % "".join(hero))
    ladder = '<div class="grid-3">%s</div>' % "".join('<div class="card facl"><h3>%s</h3></div>' % bi(x, LADDER_AR[x]) for x in DATA["ladder"])
    body.append('<section class="sec rv"><div class="container"><span class="no">00</span><h2>%s</h2><p class="lede">%s</p>%s</div></section>'
                % (bi("The badge ladder", "سُلّم الشارات"), bi("Every program targets one rung. Evidence, not attendance, moves you up.", "كل برنامج يستهدف درجة واحدة. الدليل هو من يرفعك، لا الحضور."), ladder))
    chips = ['<button data-t="ALL" aria-pressed="true">%s</button>' % bi("All", "الكل")]
    for k, tr in TRACKS.items():
        chips.append('<button data-t="%s" aria-pressed="false">%s</button>' % (k, bi(tr["en"], tr["ar"])))
    body.append('<section class="sec"><div class="container"><div class="filters rv">%s</div>' % "".join(chips))
    for k, tr in TRACKS.items():
        items = [p for p in allp if p["track"] == k]
        if not items:
            continue
        body.append('<div class="track-h rv" data-track="%s"><h2>%s</h2><span class="bar"></span></div>' % (k, bi(tr["en"], tr["ar"])))
        pc = []
        for p in items:
            pc.append('<a class="pcard rv" data-track="%s" style="--accent:%s;--accent-soft:%s" href="%s/">' % (k, tr["accent"], tr["soft"], p["slug"]))
            pc.append('<span class="code">%s</span>' % esc(p["code"]))
            pc.append('<h3>%s</h3>' % bi(p["title"]["en"], p["title"]["ar"]))
            pc.append('<p>%s</p>' % bi(p["tagline"]["en"], p["tagline"]["ar"]))
            pc.append('<span class="meta"><span class="chip">%s</span><span class="chip">%s</span><span class="chip">%s</span></span>'
                      % (bi("%d weeks" % p["weeks"], "%d أسابيع" % p["weeks"]), bi(p["level"], {"Intermediate": "متوسط", "Advanced": "متقدم", "Executive": "تنفيذي", "Beginner": "مبتدئ"}.get(p["level"], "")), bi(p["badge"], LADDER_AR.get(p["badge"], ""))))
            pc.append('<span class="go">%s →</span>' % bi("Open program", "افتح البرنامج"))
            pc.append('</a>')
        body.append('<div class="pgrid">%s</div>' % "".join(pc))
    body.append('</div></section>')
    body.append(FOOTER.replace("__L1__", bi("B.I.Lab is BrainSAIT's innovation lab — challenge-based programs built with PNU and partner universities.", "B.I.Lab هو مختبر براين سايت للابتكار — برامج قائمة على التحديات تُبنى مع جامعة الأميرة نورة والجامعات الشريكة.")))
    body.append(CATALOG_JS)
    return shell("B.I.Lab Programs — BrainSAIT Innovation Lab", "Ten challenge-based healthcare technology programs from B.I.Lab, Riyadh.", "", "\n".join(body), "#2dd4bf", "rgba(45,212,191,.12)", "https://fadil369.github.io/bilab/programs/")

def main():
    allp = DATA["programs"]
    for p in allp:
        d = os.path.join(BASE, p["slug"])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(render_program(p, allp))
    open(os.path.join(BASE, "index.html"), "w", encoding="utf-8").write(render_catalog(allp))
    print("wrote", len(allp), "program pages + catalog")

main()
