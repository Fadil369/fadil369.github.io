/* bs-lang.js — Shared BrainSAIT Trilingual Library (AR / EN / AM)
 * Zero dependencies · Preserves layout · Propagates ?lang= across sites · Lossless EN <-> AM restoration
 * Exposes window.BrainSAITLang = { LANGS, get, set, t, register, apply, propagateLinks, mountSwitcher }
 */
(function (win, doc) {
  'use strict';

  var LANGS = ['ar', 'en', 'am'];
  var STORAGE_KEYS = ['bs-lang', 'bilab_lang'];
  var FONT_URL = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@400;500;600;700;800&display=swap';
  var root = doc.documentElement;
  var customDict = Object.create(null);
  var origTextMap = typeof WeakMap === 'function' ? new WeakMap() : null;
  var origAttrMap = typeof WeakMap === 'function' ? new WeakMap() : null;
  var applying = false;

  // Built-in English -> Amharic phrase & UI dictionary across BrainSAIT surfaces.
  var PHRASES_AM = {
    // Global navigation & chrome
    'BrainSAIT': 'BrainSAIT',
    'Home': 'መነሻ',
    'Skip to content': 'ወደ ዋናው ይዘት እለፍ',
    'Skip to main content': 'ወደ ዋናው ይዘት እለፍ',
    'Full site': 'ሙሉ ድረ-ገጽ',
    'Explore tools': 'መሣሪያዎችን ያስሱ',
    'All sites': 'ሁሉም ድረ-ገጾች',
    'How trust works': 'እምነት እንዴት እንደሚሠራ',
    'The physician behind it': 'ከጀርባው ያለው ሐኪም',
    'Find your next tool': 'ቀጣዩን መሣሪያዎን ያግኙ',
    'Verify a credential': 'ማረጋገጫ ይፈትሹ',
    'Menu': 'ምናሌ',
    'Status': 'ሁኔታ',
    'Profile': 'የሙያ መገለጫ',
    'Professional profile': 'የሙያ መገለጫ',
    'Professional Profile': 'የሙያ መገለጫ',
    'CV': 'ሲቪ (CV)',
    'Contact card': 'የመገኛ ካርድ',
    'Contact Card': 'የመገኛ ካርድ',
    'Books': 'መጻሕፍት',
    'Library': 'ቤተ-መጻሕፍት',
    'Sudan': 'ሱዳን',
    'Innovation Lab': 'የፈጠራ ላብራቶሪ',
    'Frontier Impact Incubator': 'ፍሮንቲየር የኢምፓክት ማፍለቂያ',
    'Impact Incubator': 'የኢምፓክት ማፍለቂያ',
    'Showcase': 'ማሳያ',
    'Registry': 'መዝገብ',
    'Back to top': 'ወደ ላይ ተመለስ',
    'Privacy & Legal': 'ግላዊነት እና ሕግ',
    'Terms': 'ውሎች',

    // Root & Home hero / sections
    'Healthcare, connected by trust.': 'በእምነት የተገናኘ የጤና እንክብካቤ።',
    'PHYSICIAN BUILT · RIYADH, SAUDI ARABIA': 'በሐኪም የተገነባ · ሪያድ፣ ሳዑዲ አረቢያ',
    'THE CLINICIAN’S CONNECTED TOOLKIT': 'የሐኪሙ የተገናኘ የመሣሪያ ስብስብ',
    'One place to verify a provider, explore clinical tools and build with FHIR. Every capability has a clear purpose. Every trust claim has a way to check it.': 'የጤና አገልግሎት ሰጪን ለማረጋገጥ፣ ክሊኒካዊ መሣሪያዎችን ለማሰስ እና በFHIR ለመገንባት አንድ ቦታ። እያንዳንዱ መሣሪያ ግልጽ ዓላማ አለው፤ እያንዳንዱ የእምነት ጥያቄም የማረጋገጫ መንገድ አለው።',
    'Innovation Lab & Frontier Impact Incubator': 'የፈጠራ ላብራቶሪ እና ፍሮንቲየር የኢምፓክት ማፍለቂያ',
    'Dr. Mohamed El Fadil': 'ዶ/ር ሙሐመድ አል-ፋዲል',
    'Physician · Founder, BrainSAIT': 'ሐኪም · የBrainSAIT መሥራች',
    'ONE RECORD. DISTINCT CHECKS.': 'አንድ መዝገብ። የተለያዩ ማረጋገጫዎች።',
    'Trust you can inspect.': 'መፈተሽ የሚችሉት እምነት።',
    'Identity, signature, membership and professional checks stay separate. A signed record does not establish a clinical licence.': 'ማንነት፣ ፊርማ፣ አባልነት እና ሙያዊ ፍተሻዎች ተለይተው ይቆያሉ። የተፈረመ መዝገብ የሕክምና ፈቃድን አያረጋግጥም።',
    'Inspect the founder’s record': 'የመሥራቹን መዝገብ ይመልከቱ',
    'Registry signal': 'የመዝገብ ምልክት',
    'Open the status page for monitoring results.': 'የክትትል ውጤቶችን ለማየት የሁኔታ ገጹን ይክፈቱ።',
    'View all checks': 'ሁሉንም ፍተሻዎች ይመልከቱ',

    // Research release banner (/home/ and /ar/)
    'JUST RELEASED · DEC 2026': 'አዲስ እትም · ዲሴምበር 2026',
    'The Arrested Knowledge Paradox & Sovereign Transformation (STCL)': 'የተገታው ዕውቀት ተቃርኖ እና ሉዓላዊ የትርጉም ንብርብር (STCL)',
    'Three open-science editions, WIPO GII 2020–2026 data (#30 inputs vs #62 outputs · 32-rank gap), SAR 29.5B R&D evidence, a 23-institution Riyadh Living Lab audit, and the Sovereign Translation & Compliance Layer.': 'ሦስት ክፍት-ሳይንስ እትሞች፣ የWIPO GII 2020–2026 መረጃ (#30 ግብዓት ከ#62 ውጤት ጋር · የ32 ደረጃ ልዩነት)፣ 29.5 ቢሊዮን ሪያል R&D ማስረጃ፣ 23 የሪያድ ተቋማት ጥናት እና ሉዓላዊ የትርጉም እና የተገዢነት ንብርብር (STCL)።',
    'GII 2026 Gap: 32 Ranks': 'የGII 2026 ልዩነት፦ 32 ደረጃ',
    'SAR 29.5B R&D (+30.7%)': '29.5 ቢሊዮን ሪያል R&D (+30.7%)',
    '23 Riyadh Institutions': '23 የሪያድ ተቋማት',
    '3 Editions · CC-BY-4.0': '3 እትሞች · CC-BY-4.0',
    'Open Research Studio in B.I.Lab': 'በB.I.Lab የምርምር ስቱዲዮን ይክፈቱ',
    'Hugging Face Dataset': 'የHugging Face መረጃ ስብስብ',
    'Zenodo DOI 10.5281/zenodo.25166005': 'Zenodo DOI 10.5281/zenodo.25166005',
    'ORCID 0009-0003-7485-3575': 'ORCID 0009-0003-7485-3575',

    // Flagships section
    '00 / THREE SUPER FLAGSHIPS · AGENTIC CONTROL PLANE': '00 / ሦስት ዋና ዋና ፕሮጀክቶች · የቁጥጥር ማዕከል',
    'Three connected pillars. One verifiable ecosystem.': 'ሦስት የተገናኙ ምሰሶዎች። አንድ ሊረጋገጥ የሚችል ሥነ-ምህዳር።',
    'Built at BrainSAIT and designed for institutional CCIO & governance rollouts across Saudi Arabia.': 'በBrainSAIT የተገነባ እና በሳዑዲ አረቢያ ለሚገኙ ተቋማዊ የCCIO እና የአስተዳደር ትግበራዎች የተዘጋጀ።',
    'BPR — Provider Registry': 'BPR — የጤና ባለሙያዎች መዝገብ',
    'Explore BPR Registry': 'የBPR መዝገብን ያስሱ',
    'NPHIES Appeal Desk': 'የNPHIES ይግባኝ ዴስክ',
    'ClinicFlow & Voice Bot QA': 'ClinicFlow እና የድምፅ ቦት ጥራት ፍተሻ',
    'Open ClinicFlow & ROI': 'ClinicFlow እና ROIን ይክፈቱ',
    'Voice Bot QA Repo': 'የድምፅ ቦት QA ማከማቻ',
    'BOS — BrainSAIT & Doctor OS': 'BOS — BrainSAIT እና Doctor OS',
    'Launch BOS Sandbox': 'የBOS መሞከሪያውን ያስጀምሩ',
    'Doctor Workspace': 'የሐኪም የሥራ ቦታ',

    // Toolkit & Search
    '01 / THE TOOLKIT': '01 / የመሣሪያ ስብስብ',
    'What brings you here?': 'ዛሬ ምን ይፈልጋሉ?',
    'Start with the task. We’ll help you find the right door.': 'በተግባሩ ይጀምሩ። ትክክለኛውን መግቢያ እንዲያገኙ እናግዝዎታለን።',
    'Search tools or enter a provider SPID': 'መሣሪያ ይፈልጉ ወይም የአገልግሎት ሰጪ SPID ያስገቡ',
    'Try FHIR, appointment, ORCID…': 'FHIR፣ ቀጠሮ፣ ORCID ይሞክሩ…',
    'Focus tool search': 'የመሣሪያ ፍለጋ ላይ አተኩር',
    'All tools': 'ሁሉም መሣሪያዎች',
    'Identity & trust': 'ማንነት እና እምነት',
    'Clinical workflows': 'ክሊኒካዊ የሥራ ሂደቶች',
    'Interoperability': 'መስተጋብር (Interoperability)',
    'Research': 'ምርምር',
    'Operations': 'ክንውኖች',
    'Saved': 'የተቀመጡ',
    'No tools match yet.': 'ተዛማጅ መሣሪያዎች ገና አልተገኙም።',
    'Try another keyword or show all tools. Saved tools stay on this device.': 'ሌላ ቁልፍ ቃል ይሞክሩ ወይም ሁሉንም መሣሪያዎች ያሳዩ። የተቀመጡ መሣሪያዎች በዚህ መሣሪያ ላይ ይቆያሉ።',
    'Show all tools': 'ሁሉንም መሣሪያዎች አሳይ',

    // 11 Tool cards
    'Public tool': 'የሕዝብ መሣሪያ',
    'Public directory': 'የሕዝብ ማውጫ',
    'Demo & tools': 'ማሳያ እና መሣሪያዎች',
    'Status · no inference': 'ሁኔታ · ያለ ትንበያ',
    'Reception pilot': 'የመቀበያ ሙከራ',
    'Reference & pre-check': 'ማጣቀሻ እና ቅድመ-ፍተሻ',
    'Developer tools': 'የገንቢ መሣሪያዎች',
    'Public research': 'የሕዝብ ምርምር',
    'On-device checks': 'በመሣሪያ ላይ ፍተሻዎች',
    'Registry monitoring': 'የመዝገብ ክትትል',
    'Authenticated flow': 'የተረጋገጠ ሂደት',
    'Check the signature, validity window and registry status on your device.': 'ፊርማውን፣ የአገልግሎት ጊዜውን እና የመዝገብ ሁኔታውን በመሣሪያዎ ላይ ያረጋግጡ።',
    'Find a provider': 'የጤና አገልግሎት ሰጪን ይፈልጉ',
    'Explore public records with identity, membership and professional checks shown separately.': 'ማንነት፣ አባልነት እና ሙያዊ ፍተሻዎች ተለይተው የሚታዩባቸውን የሕዝብ መዝገቦች ያስሱ።',
    'Provider workspace': 'የባለሙያ የሥራ ቦታ',
    'Explore a synthetic-data EMR demo and specialty tools. Availability is stated per feature.': 'በሰው ሠራሽ መረጃ የተዘጋጀ EMR ማሳያ እና ልዩ መሣሪያዎችን ያስሱ። ተገኝነት ለእያንዳንዱ ባህሪ ተገልጿል።',
    'AI gateway & models': 'የAI መግቢያ እና ሞዴሎች',
    'Inspect the dated private model catalog and registry health checks. This public page never sends prompts.': 'ቀኑ የተጻፈበትን የግል ሞዴል ካታሎግ እና የመዝገብ ጤና ፍተሻዎችን ይመልከቱ። ይህ የሕዝብ ገጽ ጥያቄዎችን አይልክም።',
    'Clinic reception': 'የክሊኒክ መቀበያ',
    'Try a reception workflow with synthetic requests, appointment steps and approved answers.': 'በሰው ሠራሽ ጥያቄዎች፣ የቀጠሮ ደረጃዎች እና የጸደቁ መልሶች የመቀበያ ሂደቱን ይሞክሩ።',
    'NPHIES desk': 'የNPHIES ዴስክ',
    'Look up rejection codes and pre-check a synthetic message locally before integration.': 'ከውህደት በፊት የውድቅ ኮዶችን ይፈልጉ እና ሰው ሠራሽ መልእክትን በመሣሪያዎ ላይ አስቀድመው ይፈትሹ።',
    'FHIR & public API': 'FHIR እና የሕዝብ API',
    'Read the integration guide and inspect public FHIR resources and registry endpoints.': 'የውህደት መመሪያውን ያንብቡ እንዲሁም የሕዝብ FHIR ግብዓቶችን እና የመዝገብ መዳረሻዎችን ይመልከቱ።',
    'Research footprint': 'የምርምር አሻራ',
    'Trace works across ORCID, DOI records, Zenodo and Hugging Face with source provenance.': 'ሥራዎችን በORCID፣ DOI መዝገቦች፣ Zenodo እና Hugging Face ከምንጭ ማስረጃ ጋር ይከታተሉ።',
    'Transparency log': 'የግልጽነት መዝገብ',
    'Replay the credential hash chain and check its signed head in your browser.': 'የማረጋገጫ ሃሽ ሰንሰለቱን እንደገና ያሂዱ እና የተፈረመውን ራስ በአሳሽዎ ያረጋግጡ።',
    'Operations status': 'የክንውን ሁኔታ',
    'See the registry’s actual monitoring results, including failures and snapshot timestamps.': 'ውድቀቶችን እና የቅጽበታዊ ገጽ እይታ ጊዜዎችን ጨምሮ የመዝገቡን ትክክለኛ የክትትል ውጤቶች ይመልከቱ።',
    'Join with ORCID': 'በORCID ይቀላቀሉ',
    'Start the authenticated provider workflow. Assisted profile wording stays a draft for your review.': 'የተረጋገጠውን የአገልግሎት ሰጪ ሂደት ይጀምሩ። የታገዘው የመገለጫ ጽሑፍ ለእርስዎ ግምገማ ረቂቅ ሆኖ ይቆያል።',

    // Step 02 & Six Doors & Sites
    'A shorter path to useful.': 'ወደ ጠቃሚ አገልግሎት አጭር መንገድ።',
    'For clinicians': 'ለሐኪሞች',
    'Inspect your identity, understand the trust dimensions, then explore your workspace.': 'ማንነትዎን ይፈትሹ፣ የእምነት ልኬቶችን ይረዱ፣ ከዚያ የሥራ ቦታዎን ያስሱ።',
    'Start your provider journey': 'የአገልግሎት ሰጪ ጉዞዎን ይጀምሩ',
    'For care teams': 'ለእንክብካቤ ቡድኖች',
    'Explore reception and provider records before discussing an institutional rollout.': 'ተቋማዊ ትግበራ ከመወያየትዎ በፊት የመቀበያ እና የባለሙያ መዝገቦችን ያስሱ።',
    'Try the reception pilot': 'የመቀበያ ሙከራውን ይሞክሩ',
    'For builders': 'ለገንቢዎች',
    'Read the API, inspect FHIR resources and use synthetic data to explore integration.': 'APIውን ያንብቡ፣ የFHIR ግብዓቶችን ይመልከቱ እና ውህደቱን ለመሞከር ሰው ሠራሽ መረጃ ይጠቀሙ።',
    'Open the developer guide': 'የገንቢ መመሪያውን ይክፈቱ',
    'Six doors into BrainSAIT.': 'ወደ BrainSAIT የሚያስገቡ ስድስት በሮች።',
    'Every BrainSAIT site, one map.': 'እያንዳንዱ የBrainSAIT ድረ-ገጽ፣ አንድ ካርታ።',
    'A router for the whole network: identity and trust, people and knowledge, institutions and the lab.': 'ለመላው አውታረ መረብ መምሪያ፦ ማንነት እና እምነት፣ ሰዎች እና እውቀት፣ ተቋማት እና ላብራቶሪ።',
    'People & knowledge': 'ሰዎች እና እውቀት',
    'Institutions & lab': 'ተቋማት እና ላብራቶሪ',

    // Trust section
    'TRUST, MADE EXPLICIT': 'ግልጽ የተደረገ እምነት',
    'So are its limits.': 'ገደቦቹም እንዲሁ።',
    'BPR makes each dimension visible, so you can decide what the record actually establishes.': 'BPR እያንዳንዱን ልኬት በግልጽ ያሳያል፤ ስለዚህ መዝገቡ በትክክል ምን እንደሚያረጋግጥ መወሰን ይችላሉ።',
    'Run the checks yourself': 'ፍተሻዎቹን እራስዎ ያካሂዱ',
    'Identity': 'ማንነት',
    'ORCID account ownership': 'የORCID መለያ ባለቤትነት',
    'Signature': 'ፊርማ',
    'Issuer signature and validity window': 'የሰጪ ፊርማ እና የአገልግሎት ጊዜ',
    'Membership': 'አባልነት',
    'Commercial BPR membership status': 'የንግድ BPR አባልነት ሁኔታ',
    'Professional checks': 'ሙያዊ ፍተሻዎች',
    'Licence, qualifications and privileges assessed separately. SCFHS integration is ongoing.': 'ፈቃድ፣ ብቃቶች እና መብቶች ተለይተው ይገመገማሉ። ከSCFHS ጋር ያለው ውህደት በሂደት ላይ ነው።',

    // Lab / Incubator / Contact / Footer
    'INNOVATION LAB & INCUBATOR': 'የፈጠራ ላብራቶሪ እና ማፍለቂያ',
    'Build with us at the Innovation Lab.': 'በፈጠራ ላብራቶሪው ከእኛ ጋር ይገንቡ።',
    'Innovation Lab challenges': 'የፈጠራ ላብራቶሪ ተግዳሮቶች',
    'Frontier Impact Incubator': 'ፍሮንቲየር የኢምፓክት ማፍለቂያ',
    'Open the Innovation Lab': 'የፈጠራ ላብራቶሪውን ይክፈቱ',
    'Open the incubator proposal': 'የማፍለቂያውን ሐሳብ ይክፈቱ',
    'Training portfolio': 'የስልጠና ፖርትፎሊዮ',
    'Open the portfolio': 'ፖርትፎሊዮውን ይክፈቱ',
    'A CONVERSATION IS A GOOD START': 'ውይይት ጥሩ መጀመሪያ ነው',
    'Building with clinicians? Let’s make it work.': 'ከሐኪሞች ጋር እየገነቡ ነው? እውን እናድርገው።',
    'Book a conversation': 'ውይይት ያስይዙ',
    'Email Dr. El Fadil': 'ለዶ/ር አል-ፋዲል ኢሜይል ይላኩ',
    'Designed to be verifiable.': 'ሊረጋገጥ እንዲችል ሆኖ የተነደፈ።',

    // Trust certificates (/trust/)
    'BPR Trust': 'የBPR እምነት (Trust)',
    'Download': 'አውርድ',
    'Verify a provider certificate': 'የአገልግሎት ሰጪ ሰርተፊኬትን ያረጋግጡ',
    'Public material only. BrainSAIT never asks for private keys.': 'የሕዝብ ሰነዶች ብቻ። BrainSAIT የግል ቁልፎችን ፈጽሞ አይጠይቅም።',

    // Standalone pages (/bos/, /showcase/, /offline/, /bpr/*)
    'BOS — BrainSAIT Back Office System': 'BOS — የBrainSAIT የኋላ ቢሮ ሥርዓት',
    'BrainSAIT Showcase': 'የBrainSAIT ማሳያ',
    'Offline — BrainSAIT': 'ከመስመር ውጭ — BrainSAIT',
    'You are offline': 'ከመስመር ውጭ ነዎት',
    'Reconnect': 'እንደገና ያገናኙ',
    'Overview': 'አጠቃላይ እይታ',
    'Providers': 'አገልግሎት ሰጪዎች',
    'Audit Log': 'የኦዲት መዝገብ',
    'Settings': 'ቅንብሮች',
    'Save': 'አስቀምጥ',
    'Cancel': 'ሰርዝ',
    'Close': 'ዝጋ',
    'Search': 'ፈልግ',
    'Reset': 'ዳግም አስጀምር',
    'Verify': 'አረጋግጥ',
    'Share': 'አጋራ',
    'Download PDF': 'PDF አውርድ',
    'Print': 'አትም',
    'Open': 'ክፈት'
  };

  function ensureCss() {
    if (doc.getElementById('bs-am-style')) return;
    if (!doc.querySelector('link[href*="Noto+Sans+Ethiopic"]')) {
      var l = doc.createElement('link');
      l.rel = 'stylesheet';
      l.href = FONT_URL;
      doc.head && doc.head.appendChild(l);
    }
    var st = doc.createElement('style');
    st.id = 'bs-am-style';
    st.textContent =
      'html[lang="am"] body{font-family:"Noto Sans Ethiopic","Manrope",system-ui,-apple-system,sans-serif !important;}' +
      'html[lang="en"] .am,html[lang="ar"] .am{display:none !important;}' +
      'html[lang="am"] .en,html[lang="am"] .ar{display:none !important;}' +
      'html[lang="ar"] .bsnet [lang="am"],html[lang="en"] .bsnet [lang="am"],html[lang="am"] .bsnet [lang="en"],html[lang="am"] .bsnet [lang="ar"],' +
      'html[lang="ar"] .bsj [lang="am"],html[lang="en"] .bsj [lang="am"],html[lang="am"] .bsj [lang="en"],html[lang="am"] .bsj [lang="ar"]{display:none !important;}' +
      '.bs-lang-float{position:fixed;bottom:16px;inset-inline-end:16px;z-index:9990;display:inline-flex;gap:4px;padding:4px;border-radius:999px;background:#0f172a;border:1px solid rgba(255,255,255,.22);box-shadow:0 8px 24px rgba(0,0,0,.35);font:600 12px/1 "Noto Sans Ethiopic","Manrope",system-ui,sans-serif;}' +
      '.bs-lang-float button{background:transparent;color:#f8fafc;border:0;border-radius:999px;padding:6px 10px;min-height:30px;cursor:pointer;font:inherit;}' +
      '.bs-lang-float button[aria-pressed="true"]{background:#e8c56a;color:#090d16;font-weight:700;}' +
      '.bs-lang-float button:focus-visible{outline:2px solid #5eead4;outline-offset:2px;}' +
      '@media print{.bs-lang-float{display:none !important;}}';
    doc.head && doc.head.appendChild(st);
  }

  function validLang(v) {
    return LANGS.indexOf(v) !== -1 ? v : null;
  }

  function remember(lang) {
    try {
      for (var i = 0; i < STORAGE_KEYS.length; i++) win.localStorage.setItem(STORAGE_KEYS[i], lang);
    } catch (e) {}
  }

  function detectInitial() {
    try {
      var q = new URLSearchParams(win.location.search).get('lang');
      if (validLang(q)) {
        remember(q);
        return q;
      }
    } catch (e) {}
    // Respect explicit /ar/ URL prefix if user didn't force ?lang=
    if (/^\/ar(\/|$)/.test(win.location.pathname)) {
      return 'ar';
    }
    var htmlLang = (root.getAttribute('lang') || '').toLowerCase().slice(0, 2);
    try {
      var saved = validLang(win.localStorage.getItem('bs-lang'));
      // On root index.html (whose DOM default is ar) or any EN route when visitor previously picked 'am', honour it.
      if (saved === 'am') return 'am';
      if (saved && (win.location.pathname === '/' || win.location.pathname === '/index.html')) return saved;
    } catch (e) {}
    return validLang(htmlLang) || 'en';
  }

  function register(lang, dict) {
    if (!validLang(lang) || !dict || typeof dict !== 'object') return;
    if (!customDict[lang]) customDict[lang] = Object.create(null);
    var keys = Object.keys(dict);
    for (var i = 0; i < keys.length; i++) {
      customDict[lang][keys[i]] = dict[keys[i]];
    }
  }

  function translateText(text, lang) {
    if (lang !== 'am' || !text) return null;
    var trimmed = text.trim();
    if (!trimmed) return null;
    var mapped = (customDict.am && customDict.am[trimmed]) || PHRASES_AM[trimmed];
    if (!mapped) return null;
    var lead = text.match(/^\s*/)[0];
    var trail = text.match(/\s*$/)[0];
    return lead + mapped + trail;
  }

  function translateDOM(lang) {
    // 1) Custom [data-i18n] keys if registered via register()
    if (customDict[lang]) {
      var keyed = doc.querySelectorAll('[data-i18n]');
      for (var i = 0; i < keyed.length; i++) {
        var el = keyed[i];
        var key = el.getAttribute('data-i18n');
        if (lang === 'am' && customDict.am && Object.prototype.hasOwnProperty.call(customDict.am, key)) {
          if (origTextMap && !origTextMap.has(el)) origTextMap.set(el, el.textContent);
          el.textContent = customDict.am[key];
        } else if (lang !== 'am' && origTextMap && origTextMap.has(el)) {
          el.textContent = origTextMap.get(el);
        }
      }
    }

    // 2) Walk text nodes inside body (skipping script/style/code/pre/kbd/svg/.am/.ar)
    if (!doc.body || !doc.createTreeWalker) return;
    var skipTags = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, PRE: 1, KBD: 1, TEXTAREA: 1, SVG: 1 };
    var walker = doc.createTreeWalker(doc.body, 4 /* NodeFilter.SHOW_TEXT */);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);

    for (var j = 0; j < nodes.length; j++) {
      var node = nodes[j];
      var parent = node.parentNode;
      if (!parent || parent.nodeType !== 1) continue;
      if (skipTags[parent.tagName]) continue;
      if (parent.closest && parent.closest('.am, .ar, [data-no-translate], .bs-lang-float, .lang-toggle')) continue;
      if (lang === 'am') {
        if (origTextMap && !origTextMap.has(node)) origTextMap.set(node, node.nodeValue);
        var base = origTextMap && origTextMap.has(node) ? origTextMap.get(node) : node.nodeValue;
        var next = translateText(base, 'am');
        if (next !== null) node.nodeValue = next;
      } else if (origTextMap && origTextMap.has(node)) {
        node.nodeValue = origTextMap.get(node);
      }
    }

    // 3) Placeholders & aria-labels
    var inputs = doc.querySelectorAll('input[placeholder], [aria-label]');
    for (var k = 0; k < inputs.length; k++) {
      var inp = inputs[k];
      if (inp.closest && inp.closest('.bs-lang-float')) continue;
      ['placeholder', 'aria-label'].forEach(function (attr) {
        if (!inp.hasAttribute(attr)) return;
        var key = inp;
        if (lang === 'am') {
          var storeKey = attr + ':' + inp.getAttribute(attr);
          if (origAttrMap && !origAttrMap.has(inp)) origAttrMap.set(inp, {});
          var rec = origAttrMap ? origAttrMap.get(inp) : null;
          if (rec && !Object.prototype.hasOwnProperty.call(rec, attr)) rec[attr] = inp.getAttribute(attr);
          var raw = rec && rec[attr] ? rec[attr] : inp.getAttribute(attr);
          var tr = PHRASES_AM[raw] || (customDict.am && customDict.am[raw]);
          if (tr) inp.setAttribute(attr, tr);
        } else if (origAttrMap && origAttrMap.has(inp)) {
          var prev = origAttrMap.get(inp);
          if (prev && Object.prototype.hasOwnProperty.call(prev, attr)) inp.setAttribute(attr, prev[attr]);
        }
        void storeKey;
      });
    }
  }

  function propagateLinks(lang) {
    lang = validLang(lang) || get();
    // 1) Explicit data-href-ar / data-href-en / data-href-am links
    var dh = doc.querySelectorAll('[data-href-en],[data-href-ar],[data-href-am]');
    for (var i = 0; i < dh.length; i++) {
      var el = dh[i];
      var explicit = el.getAttribute('data-href-' + lang);
      if (explicit) {
        el.setAttribute('href', explicit);
      } else if (lang === 'am') {
        var enHref = el.getAttribute('data-href-en') || el.getAttribute('href') || '';
        el.setAttribute('href', appendLangParam(enHref, 'am'));
      }
    }

    // 2) Cross-site and internal HTML page links
    var links = doc.querySelectorAll('a[href]');
    for (var j = 0; j < links.length; j++) {
      var a = links[j];
      if (a.hasAttribute('data-lang-switch') || a.classList.contains('lang-link')) continue;
      if (a.closest && (a.closest('.bs-lang-float') || a.closest('.lang-toggle'))) continue;
      var raw = a.getAttribute('href') || '';
      if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(raw)) continue;
      if (/\.(pdf|cer|pem|mobileconfig|png|jpg|jpeg|webp|svg|json)(\?|#|$)/i.test(raw)) continue;
      var u;
      try {
        u = new URL(raw, win.location.href);
      } catch (e) {
        continue;
      }
      var isSameHost = u.origin === win.location.origin;
      var isGithubSite = u.hostname === 'fadil369.github.io';
      if (!isSameHost && !isGithubSite) continue;
      // Leave /pnu redirects or static media untouched; handle all interactive BrainSAIT/sibling sites.
      if (lang === 'am') {
        var isRelative = raw.charAt(0) === '/' && raw.charAt(1) !== '/';
        if (/^\/ar(\/|$)/.test(u.pathname) && u.pathname !== '/ar/') {
          u.pathname = u.pathname.replace(/^\/ar/, '') || '/';
        } else if (u.pathname === '/ar/') {
          u.pathname = '/home/';
        }
        u.searchParams.set('lang', 'am');
        a.setAttribute('href', isRelative ? (u.pathname + u.search + u.hash) : u.toString());
      } else if (u.searchParams.get('lang') === 'am') {
        u.searchParams.delete('lang');
        var rel = raw.charAt(0) === '/' && raw.charAt(1) !== '/';
        a.setAttribute('href', rel ? (u.pathname + u.search + u.hash) : u.toString());
      }
    }
  }

  function appendLangParam(url, lang) {
    if (!url || url.charAt(0) === '#' || /\.(pdf|cer|pem|mobileconfig)(\?|#|$)/i.test(url)) return url;
    try {
      var rel = url.charAt(0) === '/' && url.charAt(1) !== '/';
      var u = new URL(url, win.location.href);
      u.searchParams.set('lang', lang);
      return rel ? (u.pathname + u.search + u.hash) : u.toString();
    } catch (e) {
      return url;
    }
  }

  function get() {
    var l = (root.getAttribute('lang') || '').toLowerCase().slice(0, 2);
    return validLang(l) || detectInitial();
  }

  function syncSwitcherButtons(lang) {
    var btns = doc.querySelectorAll('[data-bs-lang-btn], .bs-lang-float button, .lang-toggle button[data-lang]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var bl = b.getAttribute('data-lang') || b.getAttribute('data-bs-lang-btn');
      var on = bl === lang;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('active', on);
    }
  }

  function apply(lang, opts) {
    lang = validLang(lang) || get();
    if (applying) return lang;
    applying = true;
    try {
      ensureCss();
      root.setAttribute('lang', lang);
      root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      if (opts && opts.persist) remember(lang);
      if (!win.__BS_NATIVE_I18N) {
        translateDOM(lang);
      }
      propagateLinks(lang);
      syncSwitcherButtons(lang);
      if (typeof win.CustomEvent === 'function') {
        win.dispatchEvent(new win.CustomEvent('bs:langchange', { detail: { lang: lang } }));
      }
    } finally {
      applying = false;
    }
    return lang;
  }

  function set(lang) {
    lang = validLang(lang);
    if (!lang) return get();
    remember(lang);
    // Navigate between URL-partitioned Arabic/English surfaces cleanly when appropriate.
    var p = win.location.pathname;
    if (lang === 'ar' && !win.__BS_NATIVE_I18N && !/^\/ar(\/|$)/.test(p) &&
        /^\/(home\/|profile\/|cv\/|card\/|slots\/|intake\/|bos\/|showcase\/|offline\/|bpr(\/|$))/.test(p)) {
      if (p === '/home/') { win.location.assign('/ar/'); return lang; }
      win.location.assign('/ar' + p);
      return lang;
    }
    if (lang !== 'ar' && /^\/ar(\/|$)/.test(p)) {
      var base = p === '/ar/' ? '/home/' : p.replace(/^\/ar/, '');
      win.location.assign(lang === 'am' ? base + '?lang=am' : base);
      return lang;
    }
    return apply(lang, { persist: true });
  }

  function mountSwitcher(container) {
    if (win.__BS_NATIVE_I18N) return null;
    if (doc.getElementById('root')) return null; // React SPA renders its own 3-way switcher in ProfileHeader
    // Skip if page already provides an Amharic button (e.g., home, ar, index, id, incubator, bilab, trust, SPA header)
    if (doc.querySelector('[data-lang="am"], [data-bs-lang-btn="am"], #lang-am')) return null;
    if (doc.querySelector('.bs-lang-float')) return doc.querySelector('.bs-lang-float');
    ensureCss();

    // Special integration for /bos/ .langbar if present
    var bosBar = doc.querySelector('.topbar .langbar');
    if (bosBar && !bosBar.querySelector('[data-bs-lang-btn="am"]')) {
      var bosAm = doc.createElement('button');
      bosAm.type = 'button';
      bosAm.className = 'langbtn';
      bosAm.setAttribute('data-bs-lang-btn', 'am');
      bosAm.setAttribute('lang', 'am');
      bosAm.setAttribute('aria-pressed', String(get() === 'am'));
      bosAm.textContent = 'አማ';
      bosAm.addEventListener('click', function () { set('am'); });
      bosBar.appendChild(bosAm);
      return bosBar;
    }

    var wrap = doc.createElement('div');
    wrap.className = 'bs-lang-float';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Language switcher · اللغة · ቋንቋ');
    var defs = [['ar', 'AR', 'ar', 'العربية'], ['en', 'EN', 'en', 'English'], ['am', 'አማ', 'am', 'አማርኛ']];
    var cur = get();
    for (var i = 0; i < defs.length; i++) {
      (function (d) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.setAttribute('data-bs-lang-btn', d[0]);
        b.setAttribute('lang', d[2]);
        b.setAttribute('aria-label', d[3]);
        b.setAttribute('aria-pressed', String(cur === d[0]));
        b.textContent = d[1];
        b.addEventListener('click', function () { set(d[0]); });
        wrap.appendChild(b);
      })(defs[i]);
    }
    (container || doc.body).appendChild(wrap);
    return wrap;
  }

  function t(key, lang) {
    lang = validLang(lang) || get();
    if (customDict[lang] && customDict[lang][key]) return customDict[lang][key];
    if (lang === 'am' && PHRASES_AM[key]) return PHRASES_AM[key];
    return key;
  }

  function watchSPA() {
    if (!doc.getElementById('root') || typeof win.MutationObserver !== 'function') return;
    var timer = null;
    var obs = new win.MutationObserver(function () {
      if (applying || get() !== 'am') return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (!applying && get() === 'am') apply('am', { persist: false });
      }, 40);
    });
    obs.observe(doc.getElementById('root'), { childList: true, subtree: true });
  }

  function boot() {
    ensureCss();
    var initial = detectInitial();
    if (initial === 'am') {
      apply('am', { persist: false });
    } else {
      propagateLinks(get());
    }
    mountSwitcher();
    watchSPA();
  }

  win.BrainSAITLang = {
    LANGS: LANGS,
    PHRASES_AM: PHRASES_AM,
    get: get,
    set: set,
    t: t,
    register: register,
    apply: apply,
    propagateLinks: propagateLinks,
    mountSwitcher: mountSwitcher
  };

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window, document);
