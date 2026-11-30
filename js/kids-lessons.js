/* Harmona kids: the "learning jazz" path. 8 worlds. The book still holds L01–L30
   plus side lesson L31, in that array order, so each lesson's number stays the
   number in its id. Lessons with off:true are not shown, not counted, and not
   part of the unlock chain. The main path is L08, L13, L14, L15, L16, L19–L21.
   A side lesson is not part of the unlock sequence: it has its
   own unlock rule and a display slot, and it never becomes "הבא בתור".
   All explanations are our own words for a 10-year-old. Markup in strings:
   {C#} = music token (shown LTR), *word* = bold.
   Lesson = learn (short screens) -> hear (sound buttons) -> try (keyboard) -> quiz. */
(function (root) {
  'use strict';
  const HP = root.HP = root.HP || {};

  const WORLDS = [
    { id: 1, title: 'צלילים וצעדים', sub: 'שמות הצלילים, צעדים וקפיצות', color: 'orange', icon: 'note' },
    { id: 2, title: 'סולמות', sub: 'המתכון של המוזיקה', color: 'teal', icon: 'stairs' },
    { id: 3, title: 'אקורדים', sub: 'בניינים של צלילים', color: 'violet', icon: 'tower' },
    { id: 4, title: 'אקורדים בתוך הסולם', sub: 'בית, טיול ודרך הביתה', color: 'blue', icon: 'house' },
    { id: 5, title: 'בונוס לג׳אזיסטים', sub: 'טעימה מהמשך הספר', color: 'berry', icon: 'star' },
    { id: 6, title: 'איך מנגנים מעל אקורד', sub: 'מלודיה שמתאימה לאקורד', color: 'green', icon: 'melody' },
    { id: 7, title: 'ארץ המינור', sub: 'סולמות ואקורדים עצובים ויפים', color: 'indigo', icon: 'moon' },
    { id: 8, title: 'קסמים של ג׳אזיסטים', sub: 'דומיננטות, החלקות והחלפות', color: 'amber', icon: 'wand' },
  ];

  const L = [];

  /* ---------------- World 1: notes and steps ---------------- */
  L.push({
    id: 'L01', off: true, world: 1, title: 'שבעת הצלילים',
    learn: [
      { t: 'במוזיקה יש רק שבעה שמות לצלילים: דו, רה, מי, פה, סול, לה, סי.', fig: { keys: 'C4 D4 E4 F4 G4 A4 B4', labels: 'solfege' } },
      { t: 'באנגלית קוראים להם באותיות: {C D E F G A B}. דו הוא {C}, רה הוא {D}, וכן הלאה.', fig: { keys: 'C4 D4 E4 F4 G4 A4 B4', labels: 'letters' } },
      { t: 'אחרי סי חוזרים לדו, כמו ימי השבוע. הדו הבא נשמע אותו דבר, רק גבוה יותר.', fig: { keys: 'C4 C5', labels: 'letters' } },
      { t: 'המרחק מדו לדו הבא נקרא *אוקטבה*.' },
    ],
    hear: [
      { label: 'שבעת הצלילים, מדו עד סי', play: { n: 'C4 D4 E4 F4 G4 A4 B4' } },
      { label: 'דו נמוך ודו גבוה: אוקטבה', play: { n: 'C4 C5', how: 'both' } },
      { label: 'ועכשיו יורדים', play: { n: 'C5 B4 A4 G4 F4 E4 D4 C4' } },
    ],
    try: [
      { p: 'נגנו את כל הצלילים מדו עד סי, לפי הסדר.', target: 'C4 D4 E4 F4 G4 A4 B4', mode: 'seq', labels: 'solfege' },
      { p: 'מצאו את שני ה־{C} (דו) על הקלידים.', target: 'C4 C5', mode: 'set', match: 'midi' },
    ],
    quiz: [
      { q: 'איזה צליל בא אחרי מי?', opts: ['פה', 'רה', 'סול'], a: 0 },
      { q: 'מה השם באותיות של סול?', opts: ['{G}', '{D}', '{A}'], a: 0 },
      { q: 'הצלילים עולים או יורדים?', play: { n: 'B4 A4 G4 F4 E4 D4 C4' }, opts: ['יורדים', 'עולים'], a: 0 },
      { q: 'שמעתם דו ועוד צליל. מה הוא?', play: { n: 'C4 C5' }, opts: ['דו גבוה: אוקטבה', 'צליל אחר לגמרי'], a: 0, check: { iv: 12 } },
    ],
  });

  L.push({
    id: 'L02', off: true, world: 1, title: 'צעד קטן וצעד גדול',
    learn: [
      { t: 'הצעד הכי קטן הוא לקליד הכי קרוב, גם אם הוא שחור. זה נקרא *חצי טון*.', fig: { keys: 'C4 C#4', labels: 'letters' } },
      { t: 'שני צעדים קטנים ביחד הם צעד גדול. זה נקרא *טון*.', fig: { keys: 'C4 D4', labels: 'letters' } },
      { t: 'בין מי לפה, ובין סי לדו, אין קליד שחור. שם הצעד הוא רק חצי טון.', fig: { keys: 'E4 F4 B4 C5', labels: 'letters' } },
    ],
    hear: [
      { label: 'חצי טון: {C} ← {C#}', play: { n: 'C4 C#4' } },
      { label: 'טון: {C} ← {D}', play: { n: 'C4 D4' } },
      { label: 'חצי טון: {E} ← {F}', play: { n: 'E4 F4' } },
    ],
    try: [
      { p: 'לחצו על הקליד שנמצא חצי טון מעל {E}.', target: 'F4', mode: 'one', mark: 'E4' },
      { p: 'לחצו על הקליד שנמצא טון מעל {F}.', target: 'G4', mode: 'one', mark: 'F4' },
      { p: 'לחצו על הקליד שנמצא חצי טון מעל {C}.', target: 'C#4', mode: 'one', mark: 'C4' },
    ],
    quiz: [
      { q: 'צעד קטן או צעד גדול?', play: { n: 'C4 D4' }, opts: ['צעד גדול: טון', 'צעד קטן: חצי טון'], a: 0, check: { iv: 2 } },
      { q: 'צעד קטן או צעד גדול?', play: { n: 'E4 F4' }, opts: ['צעד גדול: טון', 'צעד קטן: חצי טון'], a: 1, check: { iv: 1 } },
      { q: 'כמה חצאי טונים יש בטון אחד?', opts: ['1', '2', '3'], a: 1 },
      { q: 'מ־{B} ל־{C} יש…', opts: ['חצי טון', 'טון'], a: 0, check: { notes: 'B4 C5', iv: 1 } },
    ],
  });

  L.push({
    id: 'L03', off: true, world: 1, title: 'דיאז, במול ובקר',
    learn: [
      { t: 'הסימן {#} נקרא *דיאז*. הוא מרים את הצליל בחצי טון.', fig: { keys: 'F4 F#4', labels: 'letters' } },
      { t: 'הסימן {b} נקרא *במול*. הוא מוריד את הצליל בחצי טון.', fig: { keys: 'B4 Bb4', labels: 'letters' } },
      { t: 'לקליד שחור יש שני שמות: {C#} וגם {Db}. אותו קליד בדיוק!', fig: { keys: 'C#4', labels: 'letters' } },
      { t: 'הסימן {♮} נקרא *בקר*. הוא מבטל דיאז או במול, ומחזיר את הצליל הרגיל.' },
    ],
    hear: [
      { label: '{F} ואז {F#}: עולים חצי טון', play: { n: 'F4 F#4' } },
      { label: '{B} ואז {Bb}: יורדים חצי טון', play: { n: 'B4 Bb4' } },
      { label: '{C#} ו־{Db}: אותו צליל', play: { n: 'C#4 Db4' } },
    ],
    try: [
      { p: 'לחצו על {F#}.', target: 'F#4', mode: 'one' },
      { p: 'לחצו על {Bb}.', target: 'Bb4', mode: 'one' },
      { p: 'לחצו על {Eb}.', target: 'Eb4', mode: 'one' },
    ],
    quiz: [
      { q: 'מה עושה הדיאז {#}?', opts: ['מרים בחצי טון', 'מוריד בחצי טון', 'מבטל סימן'], a: 0 },
      { q: '{Db} הוא שם אחר ל…', opts: ['{C#}', '{D#}', '{C}'], a: 0, check: { same: ['Db4', 'C#4'] } },
      { q: 'הצליל השני עלה או ירד?', play: { n: 'D4 Db4' }, opts: ['ירד: במול', 'עלה: דיאז'], a: 0, check: { iv: -1 } },
      { q: 'מה השם השני של {A#}?', opts: ['{Bb}', '{Ab}', '{B}'], a: 0, check: { same: ['A#4', 'Bb4'] } },
    ],
  });

  L.push({
    id: 'L04', off: true, world: 1, title: 'קפיצות: מרווחים',
    learn: [
      { t: 'המרחק בין שני צלילים נקרא *מרווח*. כמה קפצנו?', fig: { keys: 'C4 E4', labels: 'letters' } },
      { t: 'סופרים את הצלילים מהראשון עד האחרון: דו, רה, מי. שלושה! זה נקרא *טרצה*.', fig: { keys: 'C4 D4 E4', labels: 'solfege' } },
      { t: 'לכל קפיצה יש שם לפי הספירה: 2 סקונדה, 3 טרצה, 4 קוורטה, 5 קווינטה, 6 סקסטה, 7 ספטימה, 8 אוקטבה.' },
      { t: 'אחד אחרי השני נקרא *מלודי*. שני צלילים ביחד נקרא *הרמוני*.' },
      { t: 'כדי לדייק סופרים חצאי טונים: טרצה קטנה 3, טרצה גדולה 4, קווינטה 7.', fig: { keys: 'C4 Eb4 E4 G4', labels: 'letters' } },
    ],
    hear: [
      { label: 'טרצה גדולה: {C} ← {E}', play: { n: 'C4 E4', how: 'both' } },
      { label: 'טרצה קטנה: {C} ← {Eb}', play: { n: 'C4 Eb4', how: 'both' } },
      { label: 'קווינטה: {C} ← {G}', play: { n: 'C4 G4', how: 'both' } },
      { label: 'אוקטבה: {C} ← {C}', play: { n: 'C4 C5', how: 'both' } },
    ],
    try: [
      { p: 'לחצו טרצה גדולה מעל {C}: סופרים 4 חצאי טונים.', target: 'E4', mode: 'one', mark: 'C4' },
      { p: 'לחצו קווינטה מעל {C}: 7 חצאי טונים.', target: 'G4', mode: 'one', mark: 'C4' },
      { p: 'לחצו טרצה קטנה מעל {A}: 3 חצאי טונים.', target: 'C5', mode: 'one', mark: 'A4' },
    ],
    quiz: [
      { q: 'איזו קפיצה שמעתם?', play: { n: 'C4 G4' }, opts: ['טרצה', 'קווינטה', 'אוקטבה'], a: 1, check: { iv: 7 } },
      { q: 'איזו קפיצה שמעתם?', play: { n: 'C4 C5' }, opts: ['טרצה', 'קווינטה', 'אוקטבה'], a: 2, check: { iv: 12 } },
      { q: 'מ־{C} עד {E} סופרים כמה צלילים?', opts: ['2', '3', '4'], a: 1 },
      { q: 'טרצה גדולה או קטנה? (קטנה נשמעת עצובה יותר)', play: { n: 'C4 Eb4', how: 'both' }, opts: ['גדולה', 'קטנה'], a: 1, check: { iv: 3 } },
      { q: 'כמה חצאי טונים יש בקווינטה?', opts: ['5', '7', '12'], a: 1, check: { notes: 'C4 G4', iv: 7 } },
    ],
  });

  L.push({
    id: 'L05', off: true, world: 1, title: 'נעים או מתוח',
    learn: [
      { t: 'יש קפיצות שנשמעות רגועות ונעימות, כמו כרית רכה. זה נקרא *קונסוננס*.' },
      { t: 'ויש קפיצות שנשמעות מתוחות, כאילו הן רוצות לזוז. זה נקרא *דיסוננס*.' },
      { t: 'רגועים: אוקטבה, קווינטה וטרצה. מתוחים: סקונדה, ספטימה וטריטון.' },
      { t: '*טריטון* הוא 6 חצאי טונים, כמו {F} ו־{B}. הוא הכי מתוח!', fig: { keys: 'F4 B4', labels: 'letters' } },
      { t: 'מתח תמיד רוצה להירגע: מתוח, ואז רגוע. כמו לעצור נשימה ואז לנשוף.' },
    ],
    hear: [
      { label: 'קווינטה ביחד: רגוע', play: { n: 'C4 G4', how: 'together' } },
      { label: 'סקונדה ביחד: מתוח', play: { n: 'C4 D4', how: 'together' } },
      { label: 'טריטון: הכי מתוח', play: { n: 'F4 B4', how: 'together' } },
      { label: 'מתח ואז רגיעה', play: { seq: ['B3 F4', 'C4 E4'] } },
    ],
    try: [
      { p: 'לחצו על {C} ועל {G}, ותשמעו קווינטה רגועה.', target: 'C4 G4', mode: 'set', end: 'together' },
      { p: 'עכשיו לחצו על {F} ועל {B}: טריטון מתוח!', target: 'F4 B4', mode: 'set', end: 'together' },
    ],
    quiz: [
      { q: 'רגוע או מתוח?', play: { n: 'C4 E4', how: 'together' }, opts: ['רגוע', 'מתוח'], a: 0, check: { iv: 4 } },
      { q: 'רגוע או מתוח?', play: { n: 'B3 C4', how: 'together' }, opts: ['רגוע', 'מתוח'], a: 1, check: { iv: 1 } },
      { q: 'רגוע או מתוח?', play: { n: 'F4 B4', how: 'together' }, opts: ['רגוע', 'מתוח'], a: 1, check: { iv: 6 } },
      { q: 'רגוע או מתוח?', play: { n: 'C4 C5', how: 'together' }, opts: ['רגוע', 'מתוח'], a: 0, check: { iv: 12 } },
      { q: 'כמה חצאי טונים יש בטריטון?', opts: ['4', '6', '7'], a: 1, check: { notes: 'F4 B4', iv: 6 } },
    ],
  });

  /* ---------------- World 2: scales ---------------- */
  L.push({
    id: 'L06', off: true, world: 2, title: 'הסולם המז׳ורי',
    learn: [
      { t: 'סולם הוא כמו מתכון: רשימה קבועה של צעדים קטנים וגדולים.' },
      { t: 'המתכון של *סולם מז׳ורי*: טון, טון, חצי, טון, טון, טון, חצי.', fig: { stairs: 'C4' } },
      { t: 'כשמתחילים מ־{C} יוצאים רק קלידים לבנים: {C D E F G A B C}.', fig: { keys: 'C4 D4 E4 F4 G4 A4 B4 C5', labels: 'letters' } },
      { t: 'הצליל הראשון הוא ה*בית* של הסולם. זה נקרא *טוניקה*.' },
      { t: 'אותו מתכון עובד מכל צליל. מ־{G} צריך קליד שחור אחד: {F#}.', fig: { keys: 'G3 A3 B3 C4 D4 E4 F#4 G4', labels: 'letters', range: 'G3 G4' } },
    ],
    hear: [
      { label: 'סולם {C} מז׳ורי', play: { n: 'C4 D4 E4 F4 G4 A4 B4 C5' } },
      { label: 'סולם {G} מז׳ורי', play: { n: 'G3 A3 B3 C4 D4 E4 F#4 G4' } },
      { label: 'בלי לחזור הביתה… מרגישים שחסר?', play: { n: 'C4 D4 E4 F4 G4 A4 B4' } },
    ],
    try: [
      { p: 'נגנו את סולם {C} מז׳ורי, מ־{C} עד {C}.', target: 'C4 D4 E4 F4 G4 A4 B4 C5', mode: 'seq' },
      { p: 'נגנו את סולם {G} מז׳ורי. שימו לב ל־{F#}!', target: 'G3 A3 B3 C4 D4 E4 F#4 G4', mode: 'seq', range: 'G3 G4', scale: 'G' },
    ],
    quiz: [
      { q: 'מה המתכון של סולם מז׳ורי?', opts: ['טון טון חצי טון טון טון חצי', 'טון חצי טון טון חצי טון טון', 'חצי טון טון חצי טון טון טון'], a: 0 },
      { q: 'הסולם נגמר בבית?', play: { n: 'C4 D4 E4 F4 G4 A4 B4' }, opts: ['כן, נגמר בבית', 'לא, הוא רוצה להמשיך'], a: 1 },
      { q: 'מי הבית (הטוניקה) של סולם {G} מז׳ורי?', opts: ['{G}', '{C}', '{F#}'], a: 0 },
      { q: 'איזה קליד שחור יש בסולם {G} מז׳ורי?', opts: ['{F#}', '{Bb}', '{C#}'], a: 0, check: { scale: 'G', has: 'F#' } },
    ],
  });

  L.push({
    id: 'L07', off: true, world: 2, title: 'המינור היחסי',
    learn: [
      { t: 'מה יקרה אם ננגן את אותם קלידים לבנים, אבל נתחיל מ־{A}?', fig: { keys: 'A3 B3 C4 D4 E4 F4 G4 A4', labels: 'letters', range: 'A3 A4' } },
      { t: 'יוצא סולם שנשמע עצוב ושקט יותר. זה נקרא *סולם מינורי*.' },
      { t: '{C} מז׳ור ו־{A} מינור הם כמו אחים: אותם צלילים, בית אחר. זה נקרא *מינור יחסי*.' },
      { t: 'איך מוצאים אותו? הבית של המינור הוא הצליל השישי בסולם המז׳ורי.', fig: { keys: 'A4', labels: 'letters' } },
    ],
    hear: [
      { label: '{C} מז׳ור: שמח', play: { n: 'C4 D4 E4 F4 G4 A4 B4 C5' } },
      { label: '{A} מינור: עצוב יותר', play: { n: 'A3 B3 C4 D4 E4 F4 G4 A4' } },
    ],
    try: [
      { p: 'נגנו את סולם {A} מינורי: רק קלידים לבנים, מ־{A} עד {A}.', target: 'A3 B3 C4 D4 E4 F4 G4 A4', mode: 'seq', range: 'A3 A4' },
      { p: 'מצאו את הצליל השישי בסולם {C} מז׳ורי. זה הבית של המינור היחסי.', target: 'A4', mode: 'one', mark: 'C4' },
    ],
    quiz: [
      { q: 'מז׳ור או מינור?', play: { n: 'A3 B3 C4 D4 E4 F4 G4 A4' }, opts: ['מז׳ור', 'מינור'], a: 1 },
      { q: 'מז׳ור או מינור?', play: { n: 'C4 D4 E4 F4 G4 A4 B4 C5' }, opts: ['מז׳ור', 'מינור'], a: 0 },
      { q: 'מי המינור היחסי של {C} מז׳ור?', opts: ['{A}', '{D}', '{E}'], a: 0, check: { relMinor: ['C', 'A'] } },
      { q: 'מי המינור היחסי של {G} מז׳ור?', opts: ['{E}', '{B}', '{D}'], a: 0, check: { relMinor: ['G', 'E'] } },
      { q: 'במה דומים {C} מז׳ור ו־{A} מינור?', opts: ['אותם צלילים, בית אחר', 'אין להם אף צליל משותף'], a: 0 },
    ],
  });

  L.push({
    id: 'L08', world: 2, title: 'מודוסים: שבעה צבעים',
    learn: [
      { t: 'אפשר להתחיל את הקלידים הלבנים מכל אחד משבעת הצלילים. כל התחלה נותנת צבע אחר.' },
      { t: 'לכל צבע יש שם. זה נקרא *מודוס*.' },
      { t: 'יוני מ־{C}, דורי מ־{D}, פריגי מ־{E}, לידי מ־{F}, מיקסולידי מ־{G}, אאולי מ־{A}, לוקרי מ־{B}.' },
      { t: 'יוני הוא המז׳ור הרגיל, ואאולי הוא המינור שלמדנו.' },
      { t: 'לכל מודוס יש צליל מיוחד שנותן לו טעם. בלידי זה {#4}, ובמיקסולידי זה {b7}.' },
    ],
    hear: [
      { label: 'דורי, מ־{D}: מינור עם אור', play: { n: 'D4 E4 F4 G4 A4 B4 C5 D5' } },
      { label: 'לידי, מ־{F}: בהיר וחולמני', play: { n: 'F4 G4 A4 B4 C5 D5 E5 F5' } },
      { label: 'מיקסולידי, מ־{G}: מז׳ור עם טוויסט', play: { n: 'G3 A3 B3 C4 D4 E4 F4 G4' } },
      { label: 'פריגי, מ־{E}: נשמע ספרדי', play: { n: 'E4 F4 G4 A4 B4 C5 D5 E5' } },
    ],
    try: [
      { p: 'נגנו את המודוס הדורי: כל הקלידים הלבנים מ־{D} עד {D}.', target: 'D4 E4 F4 G4 A4 B4 C5 D5', mode: 'seq', range: 'D4 D5' },
    ],
    quiz: [
      { q: 'מאיזה צליל מתחיל המודוס הלידי?', opts: ['{F}', '{G}', '{D}'], a: 0, check: { modeStart: ['lydian', 'F'] } },
      { q: 'איזה מודוס הוא המז׳ור הרגיל?', opts: ['יוני', 'דורי', 'לוקרי'], a: 0 },
      { q: 'איזה מודוס הוא המינור?', opts: ['אאולי', 'לידי', 'מיקסולידי'], a: 0 },
      { q: 'בהיר או עצוב? (לידי בהיר, אאולי עצוב)', play: { n: 'F4 G4 A4 B4 C5 D5 E5 F5' }, opts: ['לידי: בהיר', 'אאולי: עצוב'], a: 0 },
      { q: 'מה הצליל המיוחד של מיקסולידי?', opts: ['{b7}', '{#4}', '{b2}'], a: 0 },
    ],
  });

  /* ---------------- World 3: chords ---------------- */
  L.push({
    id: 'L09', off: true, world: 3, title: 'בניין של טרצות',
    learn: [
      { t: '*אקורד* הוא כמה צלילים שמנגנים ביחד. בונים אותו כמו בניין, קומה על קומה.' },
      { t: 'כל קומה היא טרצה: לוקחים צליל, מדלגים על אחד, ולוקחים את הבא.', fig: { keys: 'C4 E4', labels: 'letters' } },
      { t: 'מ־{C} מדלגים על {D} ומגיעים ל־{E}. מ־{E} מדלגים על {F} ומגיעים ל־{G}.', fig: { tower: 'C' } },
      { t: 'הצליל הכי נמוך בבניין נקרא *שורש*. הוא נותן לאקורד את השם.' },
    ],
    hear: [
      { label: 'בונים את {C}: קומה, קומה, ביחד', play: { chord: 'C', how: 'both', oct: 4 } },
      { label: 'אקורד {F}', play: { chord: 'F', how: 'both' } },
      { label: 'אקורד {G}', play: { chord: 'G', how: 'both' } },
    ],
    try: [
      { p: 'בנו בניין מ־{C}: {C}, מדלגים, צליל, מדלגים, צליל.', target: 'C4 E4 G4', mode: 'set', end: 'together' },
      { p: 'עכשיו בנו בניין מ־{F}.', target: 'F4 A4 C5', mode: 'set', end: 'together', chord: 'F' },
      { p: 'ועכשיו מ־{D}, רק קלידים לבנים.', target: 'D4 F4 A4', mode: 'set', end: 'together', chord: 'D-' },
    ],
    quiz: [
      { q: 'מה השורש של הבניין {F A C}?', opts: ['{F}', '{A}', '{C}'], a: 0 },
      { q: 'מה חסר בבניין {C E ?}', opts: ['{G}', '{F}', '{A}'], a: 0, check: { chordTones: ['C', 'C E G'] } },
      { q: 'שמעתם צליל אחד או אקורד?', play: { chord: 'C', oct: 4 }, opts: ['אקורד', 'צליל אחד'], a: 0 },
      { q: 'שמעתם צליל אחד או אקורד?', play: { n: 'G4', how: 'together' }, opts: ['אקורד', 'צליל אחד'], a: 1 },
      { q: 'בבניין של טרצות, מה יושב מעל {D}?', opts: ['{F}', '{E}', '{G}'], a: 0 },
    ],
  });

  L.push({
    id: 'L10', off: true, world: 3, title: 'ארבע משפחות',
    learn: [
      { t: 'לאקורד של שלוש קומות קוראים *משולש*. יש לו ארבע משפחות.' },
      { t: '*מז׳ורי*: טרצה גדולה ואז קטנה ({4+3}). נשמע שמח ובהיר.', fig: { tower: 'C' } },
      { t: '*מינורי*: טרצה קטנה ואז גדולה ({3+4}). נשמע עצוב ורך.', fig: { tower: 'C-' } },
      { t: '*מוקטן*: שתי טרצות קטנות ({3+3}). נשמע מתוח וקטן.', fig: { tower: 'C°' } },
      { t: '*מוגדל*: שתי טרצות גדולות ({4+4}). נשמע חלומי ומוזר.', fig: { tower: 'C+' } },
    ],
    hear: [
      { label: 'מז׳ורי: שמח', play: { chord: 'C', how: 'both', oct: 4 } },
      { label: 'מינורי: עצוב', play: { chord: 'C-', how: 'both', oct: 4 } },
      { label: 'מוקטן: מתוח', play: { chord: 'C°', how: 'both', oct: 4 } },
      { label: 'מוגדל: חלומי', play: { chord: 'C+', how: 'both', oct: 4 } },
    ],
    try: [
      { p: 'בנו אקורד מז׳ורי מ־{C}: עולים 4 חצאי טונים, ואז עוד 3.', target: 'C4 E4 G4', mode: 'set', end: 'together', chord: 'C' },
      { p: 'עכשיו מינורי מ־{C}: הורידו את האמצעי בחצי טון.', target: 'C4 Eb4 G4', mode: 'set', end: 'together', chord: 'C-' },
      { p: 'ועכשיו מינורי מ־{A}, רק קלידים לבנים.', target: 'A4 C5 E4', mode: 'set', match: 'pc', end: 'together', chord: 'A-' },
    ],
    quiz: [
      { q: 'איזו משפחה?', play: { chord: 'C', oct: 4 }, opts: ['מז׳ורי', 'מינורי'], a: 0, check: { fam: '' } },
      { q: 'איזו משפחה?', play: { chord: 'A-' }, opts: ['מז׳ורי', 'מינורי'], a: 1, check: { fam: '-' } },
      { q: 'איזו משפחה?', play: { chord: 'C°', oct: 4 }, opts: ['מוקטן', 'מז׳ורי', 'מוגדל'], a: 0, check: { fam: '°' } },
      { q: 'איזו משפחה?', play: { chord: 'C+', oct: 4 }, opts: ['מינורי', 'מוגדל', 'מז׳ורי'], a: 1, check: { fam: '+' } },
      { q: 'מה המתכון של אקורד מינורי?', opts: ['{3+4}', '{4+3}', '{4+4}'], a: 0 },
    ],
  });

  L.push({
    id: 'L11', off: true, world: 3, title: 'הקוד של האקורדים',
    learn: [
      { t: 'מוזיקאים כותבים אקורדים בקוד קצר. זה נקרא *סימול אקורדים*.' },
      { t: 'האות היא השורש. אם אין שום סימן, האקורד מז׳ורי: {C}.' },
      { t: 'מינוס אומר מינורי: {C-}. עיגול אומר מוקטן: {C°}. פלוס אומר מוגדל: {C+}.', fig: { chips: ['C', 'C-', 'C°', 'C+'] } },
    ],
    hear: [
      { label: '{G}', play: { chord: 'G', how: 'both' } },
      { label: '{D-}', play: { chord: 'D-', how: 'both' } },
      { label: '{B°}', play: { chord: 'B°', how: 'both' } },
      { label: '{C+}', play: { chord: 'C+', how: 'both', oct: 4 } },
    ],
    try: [
      { p: 'בנו את האקורד {D-}.', target: 'D4 F4 A4', mode: 'set', end: 'together', chord: 'D-' },
      { p: 'בנו את האקורד {A}. רמז: יש בו קליד שחור.', target: 'A4 C#4 E4', mode: 'set', end: 'together', chord: 'A' },
      { p: 'בנו את האקורד {B°}.', target: 'B4 D4 F4', mode: 'set', end: 'together', chord: 'B°' },
    ],
    quiz: [
      { q: 'האקורד {C-} הוא…', opts: ['מינורי', 'מז׳ורי', 'מוקטן'], a: 0 },
      { q: 'איך כותבים אקורד מוקטן על {B}?', opts: ['{B°}', '{B-}', '{B+}'], a: 0 },
      { q: 'איזה אקורד שמעתם?', play: { chord: 'F' }, opts: ['{F}', '{F-}'], a: 0, check: { chord: 'F' } },
      { q: 'איזה אקורד שמעתם?', play: { chord: 'D-' }, opts: ['{D}', '{D-}'], a: 1, check: { chord: 'D-' } },
      { q: 'מה השורש של {G+}?', opts: ['{G}', '{B}', '{D#}'], a: 0 },
    ],
  });

  L.push({
    id: 'L12', off: true, world: 3, title: 'קומה רביעית: ספטאקורדים',
    learn: [
      { t: 'מוסיפים עוד קומה, עוד טרצה למעלה. עכשיו יש ארבעה צלילים. זה נקרא *ספטאקורד*.', fig: { tower: 'Cmaj7' } },
      { t: '{Cmaj7} נשמע רך וחלומי, כמו שקיעה.' },
      { t: '{C7} נשמע מתוח, כאילו הוא רוצה לזוז. קוראים לו *דומיננטי*.', fig: { tower: 'C7' } },
      { t: '{C-7} מינורי ורך. {C-7b5} נקרא חצי מוקטן. {C°7} מוקטן ומתוח מאוד.', fig: { chips: ['Cmaj7', 'C7', 'C-7', 'C-7b5', 'C°7'] } },
      { t: 'אלה האקורדים של הג׳אז! כמעט כל שיר ג׳אז בנוי מהם.' },
    ],
    hear: [
      { label: '{Cmaj7}: רך', play: { chord: 'Cmaj7', how: 'both' } },
      { label: '{C7}: רוצה לזוז', play: { chord: 'C7', how: 'both' } },
      { label: '{C-7}: מינורי ורך', play: { chord: 'C-7', how: 'both' } },
      { label: '{C-7b5}: חצי מוקטן', play: { chord: 'C-7b5', how: 'both' } },
      { label: '{C°7}: מוקטן', play: { chord: 'C°7', how: 'both' } },
    ],
    try: [
      { p: 'בנו {Cmaj7}: ארבע קומות מ־{C}, רק קלידים לבנים.', target: 'C4 E4 G4 B4', mode: 'set', end: 'together', chord: 'Cmaj7' },
      { p: 'בנו {C7}: כמו {Cmaj7}, אבל ה־{B} יורד ל־{Bb}.', target: 'C4 E4 G4 Bb4', mode: 'set', end: 'together', chord: 'C7' },
      { p: 'בנו {D-7}: ארבע קומות מ־{D}, רק קלידים לבנים.', target: 'D4 F4 A4 C5', mode: 'set', end: 'together', chord: 'D-7' },
    ],
    quiz: [
      { q: 'רך או רוצה לזוז?', play: { chord: 'C7' }, opts: ['{Cmaj7}: רך', '{C7}: רוצה לזוז'], a: 1, check: { chord: 'C7' } },
      { q: 'רך או רוצה לזוז?', play: { chord: 'Cmaj7' }, opts: ['{Cmaj7}: רך', '{C7}: רוצה לזוז'], a: 0, check: { chord: 'Cmaj7' } },
      { q: 'כמה צלילים יש בספטאקורד?', opts: ['3', '4', '5'], a: 1, check: { size: ['C7', 4] } },
      { q: 'האקורד {G7} הוא…', opts: ['דומיננטי', 'מינורי', 'מוקטן'], a: 0, check: { fam: '7', sym: 'G7' } },
    ],
  });

  L.push({
    id: 'L13', world: 3, title: 'תבלינים: טנשנים',
    learn: [
      { t: 'באקורד יש את הצלילים הרגילים: 1, 3, 5, 7. הם נקראים *צלילי האקורד*.', fig: { tower: 'Cmaj7' } },
      { t: 'אפשר להוסיף תבלין: צליל נוסף מעל האוקטבה. זה נקרא *טנשן*.' },
      { t: 'הטנשנים הם 9, 11 ו־13. הם בעצם 2, 4 ו־6, רק אוקטבה למעלה.' },
      { t: '{Cmaj9} הוא {Cmaj7} ועוד {D} למעלה. אותה משפחה, יותר טעם.', fig: { tower: 'Cmaj9' } },
    ],
    hear: [
      { label: '{Cmaj7}: בלי תבלין', play: { chord: 'Cmaj7', how: 'both' } },
      { label: '{Cmaj9}: עם 9', play: { chord: 'Cmaj9', how: 'both' } },
      { label: '{C7} ואז {C9}', play: { prog: 'C7 C9' } },
    ],
    try: [
      { p: 'הוסיפו תבלין ל־{C}: לחצו {C E G}, ואז את ה־9 שלו: ה־{D} הגבוה.', target: 'C4 E4 G4 D5', mode: 'set', match: 'midi', range: 'C4 E5', end: 'together' },
      { p: 'מצאו את ה־9 של {G}: הצליל השני בסולם, אחרי {G}.', target: 'A4', mode: 'one', mark: 'G4' },
    ],
    quiz: [
      { q: 'מה הטנשן 9 של {C}?', opts: ['{D}', '{E}', '{B}'], a: 0, check: { ninth: ['C', 'D'] } },
      { q: 'טנשן 13 הוא כמו הצליל…', opts: ['6', '3', '7'], a: 0 },
      { q: 'מה השתנה באקורד השני?', play: { prog: 'Cmaj7 Cmaj9' }, opts: ['נוסף תבלין למעלה', 'הוא נהיה מינורי'], a: 0 },
      { q: 'טנשן משנה את המשפחה של האקורד?', opts: ['לא, רק מוסיף טעם', 'כן, הופך אותו למינורי'], a: 0 },
    ],
  });

  /* ---------------- World 4: chords inside the scale ---------------- */
  L.push({
    id: 'L14', world: 4, title: 'שבעת האקורדים של הסולם',
    learn: [
      { t: 'בונים בניין של ארבע קומות על כל צליל בסולם {C} מז׳ורי, רק מקלידים לבנים.' },
      { t: 'יוצאים שבעה ספטאקורדים:', fig: { chips: ['Cmaj7', 'D-7', 'E-7', 'Fmaj7', 'G7', 'A-7', 'B-7b5'] } },
      { t: 'לכל אחד יש מספר לפי המקום שלו בסולם, במספרים רומיים.', fig: { chips: ['Cmaj7', 'D-7', 'E-7', 'Fmaj7', 'G7', 'A-7', 'B-7b5'], roman: true } },
      { t: 'אז {Imaj7} הוא {Cmaj7}, {II-7} הוא {D-7}, ו־{V7} הוא {G7}.' },
    ],
    hear: [
      { label: 'שבעת האקורדים של {C}', play: { prog: 'Cmaj7 D-7 E-7 Fmaj7 G7 A-7 B-7b5', beat: 0.9 } },
      { label: '{Imaj7} = {Cmaj7}', play: { chord: 'Cmaj7', how: 'both' } },
      { label: '{V7} = {G7}', play: { chord: 'G7', how: 'both' } },
    ],
    try: [
      { p: 'בנו את האקורד של הקומה השנייה: {II-7}.', target: 'D4 F4 A4 C5', mode: 'set', end: 'together', chord: 'D-7' },
      { p: 'בנו את {V7}: מ־{G}, רק קלידים לבנים.', target: 'G4 B4 D4 F4', mode: 'set', end: 'together', chord: 'G7' },
      { p: 'בנו את {IVmaj7}.', target: 'F4 A4 C5 E4', mode: 'set', end: 'together', chord: 'Fmaj7' },
    ],
    quiz: [
      { q: 'איזה אקורד הוא {V7} בסולם {C}?', opts: ['{G7}', '{F7}', '{Gmaj7}'], a: 0, check: { diatonic: ['C', 5, 'G7'] } },
      { q: 'מה המספר הרומי של {A-7}?', opts: ['{VI-7}', '{IV-7}', '{V-7}'], a: 0, check: { diatonic: ['C', 6, 'A-7'] } },
      { q: 'איזה אקורד יושב על {B}?', opts: ['{B-7b5}', '{Bmaj7}', '{B7}'], a: 0, check: { diatonic: ['C', 7, 'B-7b5'] } },
      { q: 'האקורד {IVmaj7} בסולם {C} הוא…', opts: ['{Fmaj7}', '{F7}', '{E-7}'], a: 0, check: { diatonic: ['C', 4, 'Fmaj7'] } },
      { q: 'זה {Imaj7} או {V7}?', play: { chord: 'G7' }, opts: ['{Imaj7}', '{V7}'], a: 1, check: { chord: 'G7' } },
    ],
  });

  L.push({
    id: 'L15', world: 4, title: 'בית, טיול ודרך הביתה',
    learn: [
      { t: 'לכל אקורד בסולם יש תפקיד בסיפור. יש שלושה תפקידים.', fig: { roles: true } },
      { t: '*טוניקה* {T}: הבית. רגוע ונעים. אלה {I}, {III} ו־{VI}.', fig: { roles: 'T' } },
      { t: '*סאב־דומיננטה* {SD}: יוצאים לטייל. אלה {II} ו־{IV}.', fig: { roles: 'SD' } },
      { t: '*דומיננטה* {D}: מתגעגעים ורוצים הביתה! אלה {V} ו־{VII}.', fig: { roles: 'D' } },
      { t: 'ב־{G7} מסתתר טריטון מתוח: {B} ו־{F}. הוא נמשך הביתה, אל {C} ו־{E}.', fig: { keys: 'B4 F4', labels: 'letters' } },
    ],
    hear: [
      { label: 'בית, טיול, דרך הביתה, בית', play: { prog: 'Cmaj7 Fmaj7 G7 Cmaj7' } },
      { label: 'נעצרים בדומיננטה… לא גמור!', play: { prog: 'Cmaj7 Fmaj7 G7' } },
      { label: 'הטריטון חוזר הביתה', play: { seq: ['B3 F4', 'C4 E4'] } },
    ],
    try: [
      { p: 'נגנו את הטריטון שבתוך {G7}: {B} ו־{F}.', target: 'B4 F4', mode: 'set', end: 'together' },
      { p: 'ועכשיו את הבית: {C} ו־{E}.', target: 'C4 E4', mode: 'set', end: 'together' },
    ],
    quiz: [
      { q: 'מה התפקיד של {V7}?', opts: ['דומיננטה: רוצה הביתה', 'טוניקה: בית', 'סאב־דומיננטה: טיול'], a: 0, check: { fn: ['V', 'D'] } },
      { q: 'מה התפקיד של {VI-7}?', opts: ['טוניקה: בית', 'דומיננטה: רוצה הביתה'], a: 0, check: { fn: ['VI', 'T'] } },
      { q: 'מה התפקיד של {II-7}?', opts: ['סאב־דומיננטה: טיול', 'טוניקה: בית', 'דומיננטה: רוצה הביתה'], a: 0, check: { fn: ['II', 'SD'] } },
      { q: 'הסיפור נגמר בבית?', play: { prog: 'Cmaj7 Fmaj7 G7' }, opts: ['לא, הוא רוצה להמשיך', 'כן, הוא בבית'], a: 0 },
      { q: 'מה הטריטון שבתוך {G7}?', opts: ['{B F}', '{C E}', '{G D}'], a: 0, check: { tritoneIn: ['G7', 'B F'] } },
    ],
  });

  L.push({
    id: 'L16', world: 4, title: 'II-V-I: המשפט של הג׳אז',
    learn: [
      { t: 'יש משפט אקורדים שמופיע כמעט בכל שיר ג׳אז: {II-7 V7 Imaj7}.' },
      { t: 'ב־{C} זה {D-7 → G7 → Cmaj7}. טיול, דרך הביתה, בית.', fig: { chips: ['D-7', 'G7', 'Cmaj7'], fn: ['SD', 'D', 'T'] } },
      { t: 'זה נקרא *טו־פייב־וואן*. כמו משפט שלם: התחלה, מתח וסוף טוב.' },
      { t: 'אפשר לנגן אותו מכל צליל. ב־{F}: {G-7 → C7 → Fmaj7}.' },
    ],
    hear: [
      { label: 'II-V-I ב־{C}', play: { prog: 'D-7 G7 Cmaj7' } },
      { label: 'II-V-I ב־{F}', play: { prog: 'G-7 C7 Fmaj7' } },
      { label: 'II-V-I ב־{Bb}', play: { prog: 'C-7 F7 Bbmaj7' } },
    ],
    try: [
      { p: 'בנו את {D-7}, האקורד הראשון.', target: 'D4 F4 A4 C5', mode: 'set', end: 'together', chord: 'D-7' },
      { p: 'עכשיו {G7}.', target: 'G4 B4 D4 F4', mode: 'set', end: 'together', chord: 'G7' },
      { p: 'וסוף טוב: {Cmaj7}. בסוף תשמעו את כל המשפט.', target: 'C4 E4 G4 B4', mode: 'set', end: 'prog', prog: 'D-7 G7 Cmaj7', chord: 'Cmaj7' },
    ],
    quiz: [
      { q: 'מה חסר? {D-7 → ? → Cmaj7}', opts: ['{G7}', '{A-7}', '{Fmaj7}'], a: 0, check: { iiVI: ['C', 1, 'G7'] } },
      { q: 'מה התפקידים ב־II-V-I?', opts: ['{SD → D → T}', '{T → D → SD}', '{D → SD → T}'], a: 0 },
      { q: 'מה ה־II-V-I ב־{F}?', opts: ['{G-7 → C7 → Fmaj7}', '{D-7 → G7 → Cmaj7}', '{C-7 → F7 → Bbmaj7}'], a: 0, check: { iiVIopts: ['F', 'C', 'Bb'] } },
      { q: 'כמה אקורדים שמעתם?', play: { prog: 'D-7 G7 Cmaj7' }, opts: ['2', '3', '4'], a: 1 },
      { q: 'מי ה־{V7} ב־{Bb}?', opts: ['{F7}', '{Eb7}', '{C7}'], a: 0, check: { iiVI: ['Bb', 1, 'F7'] } },
    ],
  });

  /* ---------------- World 5: bonus ---------------- */
  L.push({
    id: 'L17', off: true, world: 5, title: 'דומיננטה שאולה',
    learn: [
      { t: 'ראינו ש־{G7} מוביל הביתה אל {C}. כל אקורד יכול לקבל "דרך הביתה" משלו!' },
      { t: 'לוקחים את הצליל שקווינטה מעל האקורד, ובונים עליו אקורד {7}. זה נקרא *דומיננטה שניונית*.' },
      { t: 'למשל {A7} מוביל אל {D-7}. כותבים את זה ככה: {V7/II}.', fig: { chips: ['A7', 'D-7'] } },
      { t: 'ב־{A7} יש {C#}, שלא נמצא בסולם {C}. לכן הוא מוסיף צבע מפתיע.', fig: { tower: 'A7' } },
    ],
    hear: [
      { label: '{A7 → D-7}', play: { prog: 'A7 D-7' } },
      { label: '{D7 → G7}', play: { prog: 'D7 G7' } },
      { label: '{E7 → A-7}', play: { prog: 'E7 A-7' } },
      { label: 'משפט שלם: {Cmaj7 A7 D-7 G7 Cmaj7}', play: { prog: 'Cmaj7 A7 D-7 G7 Cmaj7', beat: 1 } },
    ],
    try: [
      { p: 'בנו את {A7}: {A}, {C#}, {E}, {G}.', target: 'A4 C#4 E4 G4', mode: 'set', end: 'together', chord: 'A7' },
      { p: 'ועכשיו את היעד: {D-7}. בסוף תשמעו את שניהם.', target: 'D4 F4 A4 C5', mode: 'set', end: 'prog', prog: 'A7 D-7', chord: 'D-7' },
    ],
    quiz: [
      { q: 'איזה אקורד מוביל אל {D-7}?', opts: ['{A7}', '{G7}', '{E7}'], a: 0, check: { secdom: ['D-7', 'A7'] } },
      { q: 'איזה אקורד מוביל אל {G7}?', opts: ['{D7}', '{C7}', '{A7}'], a: 0, check: { secdom: ['G7', 'D7'] } },
      { q: 'הדומיננטה השאולה של {A-7} היא…', opts: ['{E7}', '{D7}', '{B7}'], a: 0, check: { secdom: ['A-7', 'E7'] } },
      { q: 'האקורד הראשון נשמע…', play: { prog: 'A7 D-7' }, opts: ['רוצה לזוז', 'רגוע, בבית'], a: 0, check: { fam: '7', sym: 'A7' } },
    ],
  });

  L.push({
    id: 'L18', off: true, world: 5, title: 'הבלוז',
    learn: [
      { t: '*בלוז* הוא סגנון שנולד באמריקה. ממנו צמח הג׳אז.' },
      { t: 'לבלוז יש 12 תיבות. *תיבה* היא חתיכה קטנה של זמן, בדרך כלל 4 פעימות.' },
      { t: 'יש בו רק שלושה אקורדים, כולם דומיננטיים: {I7}, {IV7} ו־{V7}. ב־{C}: {C7}, {F7}, {G7}.' },
      { t: 'ככה נראות 12 התיבות. סופרים יחד איתן!', fig: { blues: 'C' } },
    ],
    hear: [
      { label: 'בלוז ב־{C}: 12 תיבות', play: { prog: 'C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7', beat: 1 }, grid: 'C' },
      { label: '{C7}: האקורד של הבית', play: { chord: 'C7', how: 'both' } },
    ],
    try: [
      { p: 'בנו את {F7}, ה־{IV7} של הבלוז: {F}, {A}, {C}, {Eb}.', target: 'F4 A4 C5 Eb4', mode: 'set', end: 'together', chord: 'F7' },
      { p: 'בנו את {G7}, ה־{V7} של הבלוז.', target: 'G4 B4 D4 F4', mode: 'set', end: 'together', chord: 'G7' },
    ],
    quiz: [
      { q: 'כמה תיבות יש בבלוז?', opts: ['8', '12', '16'], a: 1, check: { bluesBars: 12 } },
      { q: 'איזה אקורד פותח בלוז ב־{C}?', opts: ['{C7}', '{F7}', '{G7}'], a: 0, check: { bluesBar: ['C', 0, 'C7'] } },
      { q: 'אילו אקורדים יש בבלוז?', opts: ['{I7 IV7 V7}', '{II-7 V7 Imaj7}'], a: 0 },
      { q: 'אחרי כמה תיבות האקורד מתחלף?', play: { prog: 'C7 C7 C7 C7 F7', beat: 0.9 }, opts: ['4', '2', '8'], a: 0, check: { bluesBar: ['C', 4, 'F7'] } },
    ],
  });

  /* ---------------- World 6: playing over a chord ---------------- */
  L.push({
    id: 'L19', world: 6, title: 'צלילי מנע',
    learn: [
      { t: 'מנגנים מלודיה מעל אקורד. רוב הצלילים של הסולם נשמעים טוב, אבל יש צליל שמתנגש.', fig: { tower: 'Cmaj7' } },
      { t: 'מעל {Cmaj7} נסו את {F}. הוא יושב חצי טון מעל {E}, כמו חבר שדורך לך על הרגל.', fig: { keys: 'E4 F4', labels: 'letters' } },
      { t: 'צליל שיושב חצי טון מעל צליל של האקורד נקרא *צליל מנע*. לא נחים עליו, רק עוברים דרכו.' },
      { t: 'לעומתו {D} מעל {Cmaj7} נשמע מתוק. הוא תבלין טוב: טנשן 9.', fig: { keys: 'C4 D4 E4 G4 B4', labels: 'letters' } },
      { t: 'גם ל־{G7} יש צליל מנע: {C}. הוא חצי טון מעל {B}.', fig: { keys: 'B4 C5', labels: 'letters' } },
    ],
    hear: [
      { label: 'התנגשות: {F} מעל {Cmaj7}', play: { seq: ['C3 G3 B3 E4', 'C3 G3 B3 E4 F5'] } },
      { label: 'תבלין מתוק: {D} מעל {Cmaj7}', play: { seq: ['C3 G3 B3 E4', 'C3 G3 B3 E4 D5'] } },
      { label: 'עוברים דרך {F} ונוחתים על {E}', play: { seq: ['C3 G3 B3 F5', 'C3 G3 B3 E5'] } },
      { label: 'התנגשות: {C} מעל {G7}', play: { seq: ['G3 B3 D4 F4', 'G3 B3 D4 F4 C5'] } },
    ],
    try: [
      { p: 'לחצו על צליל המנע של {Cmaj7}: חצי טון מעל {E}.', target: 'F4', mode: 'one', mark: 'E4' },
      { p: 'עכשיו התבלין הטוב, 9: צעד גדול מעל {C}.', target: 'D4', mode: 'one', mark: 'C4' },
      { p: 'לחצו על צליל המנע של {G7}: חצי טון מעל {B}.', target: 'C5', mode: 'one', mark: 'B4' },
    ],
    quiz: [
      { q: 'מתנגש או מתוק?', play: { seq: ['C3 G3 B3 E4 F5'] }, opts: ['מתנגש: צליל מנע', 'מתוק: תבלין טוב'], a: 0, check: { avoid: ['Cmaj7', 'F'] } },
      { q: 'מתנגש או מתוק?', play: { seq: ['C3 G3 B3 E4 D5'] }, opts: ['מתנגש: צליל מנע', 'מתוק: תבלין טוב'], a: 1, check: { tension: ['Cmaj7', 'D'] } },
      { q: 'מהו צליל המנע מעל {Cmaj7}?', opts: ['{F}', '{D}', '{A}'], a: 0, check: { avoidOpts: 'Cmaj7' } },
      { q: 'למה {C} מתנגש מעל {G7}?', opts: ['הוא חצי טון מעל {B}', 'הוא רחוק מכל הצלילים'], a: 0, check: { halfAbove: ['C', 'G7'] } },
      { q: 'מה עושים עם צליל מנע?', opts: ['עוברים דרכו מהר', 'מחזיקים אותו הרבה זמן'], a: 0 },
    ],
  });

  L.push({
    id: 'L20', world: 6, title: 'תבניות מלודיות',
    learn: [
      { t: 'איך ממציאים מלודיה מעל אקורד? יש שלושה טריקים קטנים.' },
      { t: 'טריק 1: מנגנים את צלילי האקורד אחד אחרי השני, כמו לטפס בבניין. זה נקרא *ארפג׳*.', fig: { keys: 'C4 E4 G4 B4', labels: 'letters' } },
      { t: 'טריק 2: מגיעים לצליל של האקורד מחצי טון מתחתיו, כמו קפיצה קטנה למדרגה. זה נקרא *צליל גישה*.', fig: { keys: 'D#4 E4', labels: 'letters' } },
      { t: 'טריק 3: נוחתים על תבלין, 9 או 13. מעל {Cmaj7} אלה {D} ו־{A}.', fig: { keys: 'C4 D4 A4', labels: 'letters' } },
      { t: 'גם 11 הוא תבלין, אבל רק כשהוא לא צליל מנע. מעל {D-7} ה־11 הוא {G}, והוא נשמע מצוין.' },
    ],
    hear: [
      { label: 'ארפג׳ של {Cmaj7}', play: { chord: 'Cmaj7', how: 'both', oct: 4 } },
      { label: 'צליל גישה: {D#} ← {E}', play: { seq: ['C3 G3 B3 G4', 'D#4', 'C3 G3 B3 E4'], beat: 0.7 } },
      { label: 'נוחתים על 9 מעל {Cmaj7}', play: { seq: ['C3 E3 G3 B3', 'C3 E3 G3 B3 D5'] } },
      { label: 'מלודיה עם שלושת הטריקים', play: { seq: ['D3 F4', 'A4', 'C5', 'G2 B4', 'A4', 'D#4', 'C3 B3 E4'], beat: 0.55 } },
    ],
    try: [
      { p: 'נגנו ארפג׳ של {Cmaj7}: {C}, {E}, {G}, {B}, לפי הסדר.', target: 'C4 E4 G4 B4', mode: 'seq' },
      { p: 'נגנו צליל גישה ונחיתה: {D#} ואז {E}.', target: 'D#4 E4', mode: 'seq', approach: true },
      { p: 'מצאו את 9 של {G7}: צעד גדול מעל {G}.', target: 'A4', mode: 'one', mark: 'G4' },
      { p: 'נחתו על 13 של {Cmaj7}: הצליל השישי מ־{C}.', target: 'A4', mode: 'one', mark: 'C4' },
    ],
    quiz: [
      { q: 'מה שמעתם? צלילי האקורד אחד אחרי השני…', play: { chord: 'Cmaj7', how: 'up', oct: 4 }, opts: ['ארפג׳', 'צליל מנע', 'סולם'], a: 0 },
      { q: 'מהו צליל הגישה הכרומטי ל־{E} מלמטה?', opts: ['{D#}', '{F#}', '{C}'], a: 0, check: { approach: ['E4', 'D#4'] } },
      { q: 'מה ה־9 של {Cmaj7}?', opts: ['{D}', '{F}', '{B}'], a: 0, check: { tension: ['Cmaj7', 'D', '9'] } },
      { q: 'שמעתם אקורד ועוד צליל למעלה. מה הוא?', play: { seq: ['C3 E3 G3 B3 D5'] }, opts: ['תבלין: 9', 'צליל מנע'], a: 0, check: { tension: ['Cmaj7', 'D'] } },
      { q: 'מעל {D-7}, ה־11 ({G}) הוא…', opts: ['תבלין טוב', 'צליל מנע'], a: 0, check: { tension: ['D-7', 'G', '11'] } },
    ],
  });

  L.push({
    id: 'L21', world: 6, title: 'הירמון מלודיה',
    learn: [
      { t: 'יש לנו מלודיה, וצריך לבחור לה אקורדים. זה נקרא *הירמון*.' },
      { t: 'הכלל הפשוט: בוחרים אקורד שצליל המלודיה נמצא בתוכו, כמו מכסה שמתאים לסיר.' },
      { t: 'למשל {E} נמצא בארבעה אקורדים של {C}:', fig: { chips: ['Cmaj7', 'E-7', 'Fmaj7', 'A-7'] } },
      { t: 'כל בחירה צובעת את אותה מלודיה בצבע אחר.' },
      { t: 'טיפ: בסוף המשפט חוזרים הביתה, אל {Cmaj7}.' },
    ],
    hear: [
      { label: 'מלודיה לבד: {E D B C}', play: { n: 'E4 D4 B3 C4' } },
      { label: 'אותה מלודיה עם אקורדים', play: { seq: ['C3 G3 B3 E4', 'D3 F3 C4 D4', 'G2 F3 B3', 'C3 E3 G3 C4'], beat: 1 } },
      { label: 'אותו {E}, שלושה אקורדים', play: { seq: ['C3 G3 B3 E4', 'A2 G3 C4 E4', 'F3 A3 C4 E4'], beat: 1.2 } },
    ],
    try: [
      { p: 'הצליל במלודיה הוא {A}. בנו את {D-7}, שיש בו {A}.', target: 'D4 F4 A4 C5', mode: 'set', end: 'together', chord: 'D-7', holds: 'A' },
      { p: 'הצליל במלודיה הוא {B}. בנו את {G7}: {G}, {B}, {D}, {F}.', target: 'G4 B4 D4 F4', mode: 'set', end: 'together', chord: 'G7', holds: 'B' },
      { p: 'הצליל במלודיה הוא {C}. בנו את {A-7}, שיש בו {C}.', target: 'A4 C5 E4 G4', mode: 'set', end: 'together', chord: 'A-7', holds: 'C' },
    ],
    quiz: [
      { q: 'איזה אקורד מכיל את הצליל {B}?', opts: ['{G7}', '{D-7}', '{Fmaj7}'], a: 0, check: { holds: 'B' } },
      { q: 'איזה אקורד מכיל את הצליל {F}?', opts: ['{D-7}', '{Cmaj7}', '{A-7}'], a: 0, check: { holds: 'F' } },
      { q: 'איזה אקורד לא מכיל את {E}?', opts: ['{G7}', '{Cmaj7}', '{A-7}'], a: 0, check: { holdsNot: 'E' } },
      { q: 'המשפט נגמר בבית?', play: { seq: ['C3 G3 B3 E4', 'D3 F3 C4 D4', 'G2 F3 B3'], beat: 1 }, opts: ['לא, הוא רוצה להמשיך', 'כן, הוא בבית'], a: 0 },
    ],
  });

  /* ---------------- World 7: minor land ---------------- */
  L.push({
    id: 'L22', off: true, world: 7, title: 'שלושה מינורים',
    learn: [
      { t: 'למינור יש שלושה אחים. כולם מתחילים אותו דבר: {C D Eb}.', fig: { keys: 'C4 D4 Eb4', labels: 'letters' } },
      { t: 'הראשון הוא *מינור טבעי*: רגוע ועצוב.', fig: { keys: 'C4 D4 Eb4 F4 G4 Ab4 Bb4 C5', labels: 'letters' } },
      { t: 'השני הוא *מינור הרמוני*: מרימים את הצליל השביעי, {Bb} נהיה {B}. נשמע מזרחי.', fig: { keys: 'C4 D4 Eb4 F4 G4 Ab4 B4 C5', labels: 'letters' } },
      { t: 'השלישי הוא *מינור מלודי*: מרימים גם את השישי וגם את השביעי, {A} ו־{B}.', fig: { keys: 'C4 D4 Eb4 F4 G4 A4 B4 C5', labels: 'letters' } },
      { t: 'בג׳אז מנגנים את המינור המלודי אותו דבר, גם בעלייה וגם בירידה.' },
    ],
    hear: [
      { label: '{C} מינור טבעי', play: { n: 'C4 D4 Eb4 F4 G4 Ab4 Bb4 C5' } },
      { label: '{C} מינור הרמוני: שימו לב לקפיצה בסוף', play: { n: 'C4 D4 Eb4 F4 G4 Ab4 B4 C5' } },
      { label: '{C} מינור מלודי: עולים', play: { n: 'C4 D4 Eb4 F4 G4 A4 B4 C5' } },
      { label: 'מינור מלודי בג׳אז: יורדים באותם צלילים', play: { n: 'C5 B4 A4 G4 F4 Eb4 D4 C4' } },
    ],
    try: [
      { p: 'נגנו {C} מינור טבעי, מ־{C} עד {C}.', target: 'C4 D4 Eb4 F4 G4 Ab4 Bb4 C5', mode: 'seq', minor: 'natural' },
      { p: 'נגנו {C} מינור הרמוני. שימו לב ל־{B}!', target: 'C4 D4 Eb4 F4 G4 Ab4 B4 C5', mode: 'seq', minor: 'harmonic' },
      { p: 'נגנו {C} מינור מלודי: {A} ו־{B} מורמים.', target: 'C4 D4 Eb4 F4 G4 A4 B4 C5', mode: 'seq', minor: 'melodic' },
    ],
    quiz: [
      { q: 'איזה מינור שמעתם?', play: { n: 'C4 D4 Eb4 F4 G4 Ab4 B4 C5' }, opts: ['הרמוני', 'טבעי', 'מלודי'], a: 0, check: { minorPlay: 'harmonic' } },
      { q: 'איזה מינור שמעתם?', play: { n: 'C4 D4 Eb4 F4 G4 Ab4 Bb4 C5' }, opts: ['הרמוני', 'טבעי', 'מלודי'], a: 1, check: { minorPlay: 'natural' } },
      { q: 'מה מרימים במינור ההרמוני?', opts: ['את השביעי', 'את השלישי', 'את השני'], a: 0, check: { raised: ['harmonic', '7'] } },
      { q: 'מה מרימים במינור המלודי?', opts: ['את השישי והשביעי', 'רק את השני', 'שום דבר'], a: 0, check: { raised: ['melodic', '6 7'] } },
      { q: 'בג׳אז, המינור המלודי בירידה…', opts: ['נשאר אותו דבר', 'הופך לטבעי'], a: 0 },
    ],
  });

  L.push({
    id: 'L23', off: true, world: 7, title: 'הדרגות במינור',
    learn: [
      { t: 'לכל צליל בסולם יש מספר לפי המקום שלו. המספר הזה נקרא *דרגה*.' },
      { t: 'במז׳ור הדרגות הן {1 2 3 4 5 6 7}. במינור הטבעי הן {1 2 b3 4 5 b6 b7}.' },
      { t: 'שלושה צלילים ירדו בחצי טון: השלישי, השישי והשביעי.', fig: { keys: 'Eb4 Ab4 Bb4', labels: 'letters' } },
      { t: 'הכי חשוב הוא {b3}. הוא מה שהופך את הסולם לעצוב.', fig: { keys: 'C4 Eb4 G4', labels: 'letters' } },
      { t: 'במינור ההרמוני השביעי חוזר למקום: {1 2 b3 4 5 b6 7}.' },
    ],
    hear: [
      { label: 'מז׳ור: {C E G}', play: { chord: 'C', how: 'both', oct: 4 } },
      { label: 'מינור: {C Eb G}', play: { chord: 'C-', how: 'both', oct: 4 } },
      { label: 'רק הדרגות שירדו: {b3 b6 b7}', play: { n: 'Eb4 Ab4 Bb4' } },
      { label: '{C} מז׳ור ואז {C} מינור', play: { seq: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'C4', 'D4', 'Eb4', 'F4', 'G4', 'Ab4', 'Bb4', 'C5'], beat: 0.36 } },
    ],
    try: [
      { p: 'לחצו על {b3} של {C}: חצי טון מתחת ל־{E}.', target: 'Eb4', mode: 'one', mark: 'C4' },
      { p: 'לחצו על {b6} של {C}.', target: 'Ab4', mode: 'one', mark: 'C4' },
      { p: 'לחצו על {b7} של {C}.', target: 'Bb4', mode: 'one', mark: 'C4' },
      { p: 'עכשיו {A} מינור: לחצו על {b3} שלו.', target: 'C5', mode: 'one', mark: 'A4' },
    ],
    quiz: [
      { q: 'איזו דרגה עושה את הסולם עצוב?', opts: ['{b3}', '{5}', '{1}'], a: 0 },
      { q: 'מה הדרגה {b6} ב־{C} מינור?', opts: ['{Ab}', '{A}', '{Bb}'], a: 0, check: { degree: ['C', 'natural', 6, 'Ab'] } },
      { q: 'מה הדרגה {b7} ב־{C} מינור?', opts: ['{Bb}', '{B}', '{A}'], a: 0, check: { degree: ['C', 'natural', 7, 'Bb'] } },
      { q: 'מז׳ור או מינור? הקשיבו לצליל האמצעי.', play: { chord: 'C-', oct: 4 }, opts: ['מינור: {b3}', 'מז׳ור: {3}'], a: 0, check: { chordQ: ['C-', '-'] } },
      { q: 'כמה דרגות ירדו במינור הטבעי?', opts: ['3', '1', '5'], a: 0, check: { flats: ['natural', 3] } },
    ],
  });

  L.push({
    id: 'L24', off: true, world: 7, title: 'ספטאקורדים בסולם המינורי',
    learn: [
      { t: 'כמו במז׳ור, בונים בניין של ארבע קומות על כל צליל של {C} מינור טבעי. יוצאים שבעה אקורדים:', fig: { chips: ['C-7', 'D-7b5', 'Ebmaj7', 'F-7', 'G-7', 'Abmaj7', 'Bb7'], subs: ['I-7', 'II-7b5', 'bIIImaj7', 'IV-7', 'V-7', 'bVImaj7', 'bVII7'] } },
      { t: 'אבל {G-7} לא מתגעגע הביתה מספיק. חסר בו {B}, הצליל שנמשך אל {C}.' },
      { t: 'אז שואלים את {B} מהמינור ההרמוני. {G-7} הופך ל־{G7}, דומיננטה אמיתית!', fig: { chips: ['G-7', 'G7'] } },
      { t: 'עם {B} יוצא גם {B°7} על הדרגה השביעית. גם הוא נמשך הביתה.', fig: { tower: 'B°7' } },
      { t: 'מהמינור ההרמוני, הבית יכול להיות גם {C-maj7}: מינורי, עם {B} למעלה.', fig: { tower: 'C-maj7' } },
      { t: 'זה הצוות של המינור בג׳אז:', fig: { chips: ['C-7', 'D-7b5', 'Ebmaj7', 'F-7', 'G7', 'Abmaj7', 'Bb7', 'B°7'], subs: ['I-7', 'II-7b5', 'bIIImaj7', 'IV-7', 'V7', 'bVImaj7', 'bVII7', 'VII°7'] } },
    ],
    hear: [
      { label: 'שבעת האקורדים של {C} מינור טבעי', play: { prog: 'C-7 D-7b5 Ebmaj7 F-7 G-7 Abmaj7 Bb7', beat: 0.9 } },
      { label: '{G-7 → C-7}: לא ממש חוזר הביתה', play: { prog: 'G-7 C-7' } },
      { label: '{G7 → C-7}: עכשיו כן!', play: { prog: 'G7 C-7' } },
      { label: '{B°7 → C-7}', play: { prog: 'B°7 C-7' } },
      { label: '{C-maj7}: הבית של המינור ההרמוני', play: { chord: 'C-maj7', how: 'both' } },
    ],
    try: [
      { p: 'בנו את {C-7}, הבית: {C}, {Eb}, {G}, {Bb}.', target: 'C4 Eb4 G4 Bb4', mode: 'set', end: 'together', chord: 'C-7' },
      { p: 'בנו את {G7}. רמז: {B} מהמינור ההרמוני.', target: 'G4 B4 D4 F4', mode: 'set', end: 'prog', prog: 'G7 C-7', chord: 'G7' },
      { p: 'בנו את {Abmaj7}: {Ab}, {C}, {Eb}, {G}.', target: 'Ab4 C5 Eb4 G4', mode: 'set', end: 'together', chord: 'Abmaj7' },
    ],
    quiz: [
      { q: 'איזה אקורד יושב על {D} במינור?', opts: ['{D-7b5}', '{D-7}', '{Dmaj7}'], a: 0, check: { minorDia: ['C', 'natural', 2, 'D-7b5'] } },
      { q: 'מי הדומיננטה של {C} מינור?', opts: ['{G7}', '{G-7}', '{Gmaj7}'], a: 0, check: { minorDia: ['C', 'harmonic', 5, 'G7'] } },
      { q: 'מה המספר הרומי של {Abmaj7} ב־{C} מינור?', opts: ['{bVImaj7}', '{VImaj7}', '{IVmaj7}'], a: 0, check: { minorDia: ['C', 'natural', 6, 'Abmaj7'] } },
      { q: 'האקורד הראשון נמשך הביתה חזק?', play: { prog: 'G7 C-7' }, opts: ['כן, יש בו {B}', 'לא, אין בו {B}'], a: 0, check: { chordHas: ['G7', 'B'] } },
      { q: 'איזה זוג שמעתם?', play: { prog: 'G-7 C-7' }, opts: ['{G-7 → C-7}', '{G7 → C-7}'], a: 0, check: { progAns: true } },
    ],
  });

  L.push({
    id: 'L25', off: true, world: 7, title: 'II-V-I במינור',
    learn: [
      { t: 'זוכרים את {D-7 → G7 → Cmaj7}? גם למינור יש משפט כזה.' },
      { t: 'ב־{C} מינור הוא נשמע ככה:', fig: { chips: ['D-7b5', 'G7b9', 'C-maj7'], fn: ['SD', 'D', 'T'] } },
      { t: 'ה־{II} הוא חצי מוקטן: {D-7b5}. יש בו {Ab}, הצליל העצוב של המינור.', fig: { tower: 'D-7b5' } },
      { t: 'ל־{G7} מוסיפים תבלין מהמינור: {b9}, הצליל {Ab}. זה נשמע דרמטי.', fig: { tower: 'G7b9' } },
      { t: 'בסוף מגיעים הביתה ל־{C-maj7}. אפשר לסיים גם ב־{C-6}.', fig: { chips: ['C-maj7', 'C-6'] } },
    ],
    hear: [
      { label: 'II-V-I ב־{C} מינור', play: { prog: 'D-7b5 G7b9 C-maj7' } },
      { label: 'להשוואה: II-V-I ב־{C} מז׳ור', play: { prog: 'D-7 G7 Cmaj7' } },
      { label: 'II-V-I ב־{A} מינור', play: { prog: 'B-7b5 E7b9 A-maj7' } },
      { label: 'סוף אחר: {C-6}', play: { prog: 'D-7b5 G7b9 C-6' } },
    ],
    try: [
      { p: 'בנו את {D-7b5}: {D}, {F}, {Ab}, {C}.', target: 'D4 F4 Ab4 C5', mode: 'set', end: 'together', chord: 'D-7b5' },
      { p: 'בנו את {G7}: {G}, {B}, {D}, {F}.', target: 'G4 B4 D4 F4', mode: 'set', end: 'together', chord: 'G7' },
      { p: 'וסוף: {C-maj7}. בסוף תשמעו את כל המשפט.', target: 'C4 Eb4 G4 B4', mode: 'set', end: 'prog', prog: 'D-7b5 G7b9 C-maj7', chord: 'C-maj7' },
    ],
    quiz: [
      { q: 'מז׳ור או מינור?', play: { prog: 'D-7b5 G7b9 C-maj7' }, opts: ['מינור', 'מז׳ור'], a: 0, check: { minorIIVIplay: 'C' } },
      { q: 'מז׳ור או מינור?', play: { prog: 'D-7 G7 Cmaj7' }, opts: ['מינור', 'מז׳ור'], a: 1 },
      { q: 'מה חסר? {D-7b5 → ? → C-maj7}', opts: ['{G7b9}', '{G-7}', '{Ab7}'], a: 0, check: { minorIIVI: ['C', 1] } },
      { q: 'איזה {II} יש ב־{C} מינור?', opts: ['{D-7b5}', '{D-7}', '{Dmaj7}'], a: 0, check: { minorIIVI: ['C', 0] } },
      { q: 'מה ה־II-V-I ב־{A} מינור?', opts: ['{B-7b5 → E7b9 → A-maj7}', '{B-7 → E7 → Amaj7}', '{E-7b5 → A7b9 → D-maj7}'], a: 0, check: { minorIIVIfull: 'A' } },
    ],
  });

  L.push({
    id: 'L26', off: true, world: 7, title: 'צבעים חדשים: מודוסים מהמינור',
    learn: [
      { t: 'זוכרים את המודוסים? מתחילים אותו סולם מצליל אחר, ומקבלים צבע חדש.' },
      { t: 'אפשר לעשות את זה גם עם המינור המלודי וההרמוני. יוצאים צבעים מיוחדים לאקורד {7}.' },
      { t: '{C} מינור מלודי, מתחילים מ־{F}: יוצא *לידי דומיננטי*. בהיר, עם {B} ו־{Eb}.', fig: { keys: 'F4 G4 A4 B4 C5 D5 Eb5 F5', labels: 'letters', range: 'F4 F5' } },
      { t: 'מאותו סולם, מתחילים מ־{B}: יוצא *אלטרד*. כל התבלינים מתוחים!', fig: { keys: 'B3 C4 D4 Eb4 F4 G4 A4 B4', labels: 'letters', range: 'B3 B4' } },
      { t: '{C} מינור הרמוני, מתחילים מ־{G}: יוצא *פריגי דומיננטי*. נשמע ספרדי ומזרחי.', fig: { keys: 'G3 Ab3 B3 C4 D4 Eb4 F4 G4', labels: 'letters', range: 'G3 G4' } },
      { t: 'על אקורד {B7alt} מנגנים את האלטרד מ־{B}. מתח גדול, ואז הביתה.', fig: { tower: 'B7alt' } },
    ],
    hear: [
      { label: 'לידי דומיננטי מ־{F}', play: { n: 'F4 G4 A4 B4 C5 D5 Eb5 F5' } },
      { label: 'אלטרד מ־{B}', play: { n: 'B3 C4 D4 Eb4 F4 G4 A4 B4' } },
      { label: 'פריגי דומיננטי מ־{G}', play: { n: 'G3 Ab3 B3 C4 D4 Eb4 F4 G4' } },
      { label: '{B7alt → E-7}: מתח ואז רגיעה', play: { prog: 'B7alt E-7' } },
    ],
    try: [
      { p: 'נגנו לידי דומיננטי מ־{F} עד {F}. שימו לב ל־{B} ול־{Eb}.', target: 'F4 G4 A4 B4 C5 D5 Eb5 F5', mode: 'seq', range: 'F4 F5', colour: ['F', 'lydianDominant'] },
      { p: 'נגנו פריגי דומיננטי מ־{G}: עם {Ab} ועם {B}.', target: 'G3 Ab3 B3 C4 D4 Eb4 F4 G4', mode: 'seq', range: 'G3 G4', colour: ['G', 'phrygianDominant'] },
      { p: 'נגנו אלטרד מ־{B}: {B C D Eb F G A B}.', target: 'B3 C4 D4 Eb4 F4 G4 A4 B4', mode: 'seq', range: 'B3 B4', colour: ['B', 'altered'] },
    ],
    quiz: [
      { q: 'מאיזה סולם בא הלידי הדומיננטי?', opts: ['מינור מלודי', 'מינור הרמוני', 'מז׳ור'], a: 0, check: { modeOf: ['lydianDominant', 'melodic', 4] } },
      { q: 'מאיזה סולם בא הפריגי הדומיננטי?', opts: ['מינור הרמוני', 'מינור מלודי', 'מז׳ור'], a: 0, check: { modeOf: ['phrygianDominant', 'harmonic', 5] } },
      { q: 'איזה צבע שמעתם?', play: { n: 'F4 G4 A4 B4 C5 D5 Eb5 F5' }, opts: ['לידי דומיננטי', 'פריגי דומיננטי'], a: 0, check: { colourPlay: 'lydianDominant' } },
      { q: 'איזה צבע שמעתם?', play: { n: 'G3 Ab3 B3 C4 D4 Eb4 F4 G4' }, opts: ['לידי דומיננטי', 'פריגי דומיננטי'], a: 1, check: { colourPlay: 'phrygianDominant' } },
      { q: 'לאיזה אקורד מתאימים הצבעים האלה?', opts: ['דומיננטי: {7}', 'מז׳ור: {maj7}'], a: 0 },
    ],
  });

  /* ---------------- World 8: jazz magic ---------------- */
  L.push({
    id: 'L27', off: true, world: 8, title: 'דומיננטות שניוניות לעומק',
    learn: [
      { t: 'בשיעור 17 ראינו ש־{A7} מוביל אל {D-7}. עכשיו נכיר את כל המשפחה.' },
      { t: 'בסולם {C} יש חמש דומיננטות שניוניות. כל אחת מובילה לאקורד אחר מהסולם.', fig: { chips: ['A7', 'B7', 'C7', 'D7', 'E7'], subs: ['V7/II', 'V7/III', 'V7/IV', 'V7/V', 'V7/VI'] } },
      { t: 'אין דומיננטה ל־{B-7b5}: השורש שלה, {F#}, לא נמצא בסולם {C}.' },
      { t: 'טריק: לפני הדומיננטה שמים אקורד {-7}, קווינטה מעליה. זה נקרא *שנייה יחסית*.', fig: { chips: ['A-7', 'D7', 'G7'] } },
      { t: 'כשהיעד מינורי, השנייה היחסית יכולה להיות חצי מוקטנת: {B-7b5 → E7 → A-7}.', fig: { chips: ['B-7b5', 'E7', 'A-7'] } },
    ],
    hear: [
      { label: 'II-V אל {G7}: {A-7 → D7 → G7}', play: { prog: 'A-7 D7 G7' } },
      { label: 'II-V אל {Fmaj7}: {G-7 → C7 → Fmaj7}', play: { prog: 'G-7 C7 Fmaj7' } },
      { label: 'II-V אל {A-7}: {B-7b5 → E7 → A-7}', play: { prog: 'B-7b5 E7 A-7' } },
      { label: 'שיר קטן עם הכול', play: { prog: 'Cmaj7 B-7b5 E7 A-7 D7 G7 Cmaj7', beat: 0.95 } },
    ],
    try: [
      { p: 'בנו את {E7}, הדרך אל {A-7}. רמז: {G#}.', target: 'E4 G#4 B4 D4', mode: 'set', end: 'prog', prog: 'E7 A-7', chord: 'E7' },
      { p: 'בנו את {D7}: {D}, {F#}, {A}, {C}.', target: 'D4 F#4 A4 C5', mode: 'set', end: 'together', chord: 'D7' },
      { p: 'עכשיו השנייה היחסית של {D7}: {A-7}. בסוף תשמעו II-V-I קטן.', target: 'A4 C5 E4 G4', mode: 'set', end: 'prog', prog: 'A-7 D7 G7', chord: 'A-7' },
    ],
    quiz: [
      { q: 'מי מוביל אל {Fmaj7}?', opts: ['{C7}', '{F7}', '{G7}'], a: 0, check: { secdom: ['Fmaj7', 'C7'] } },
      { q: 'מי מוביל אל {E-7}?', opts: ['{B7}', '{E7}', '{A7}'], a: 0, check: { secdom: ['E-7', 'B7'] } },
      { q: 'מה השנייה היחסית של {D7}?', opts: ['{A-7}', '{D-7}', '{E-7}'], a: 0, check: { relII: ['D7', 'G7', 'A-7'] } },
      { q: 'מה בא לפני {E7 → A-7}?', opts: ['{B-7b5}', '{Bmaj7}', '{D-7}'], a: 0, check: { relII: ['E7', 'A-7', 'B-7b5'] } },
      { q: 'האקורד האמצעי רוצה לזוז?', play: { prog: 'A-7 D7 G7' }, opts: ['כן, הוא דומיננטה', 'לא, הוא בבית'], a: 0, check: { fam: '7', sym: 'D7' } },
    ],
  });

  L.push({
    id: 'L28', off: true, world: 8, title: 'עוד דומיננטות: תחליף הטריטון',
    learn: [
      { t: 'ב־{G7} מסתתר טריטון: {B} ו־{F}. הוא מה שמושך הביתה אל {C}.', fig: { keys: 'F4 B4', labels: 'letters' } },
      { t: 'יש עוד אקורד עם אותו טריטון בדיוק: {Db7}. יש בו {F} ו־{Cb}, ו־{Cb} הוא בעצם {B}!', fig: { keys: 'Db4 F4 Ab4 Cb5', labels: 'letters' } },
      { t: 'אז אפשר לנגן {Db7} במקום {G7}. זה נקרא *תחליף טריטון*, ובספר כותבים {SubV7}.' },
      { t: 'השורש {Db} יורד חצי טון אל {C}, כמו להחליק במגלשה הביתה.', fig: { chips: ['D-7', 'Db7', 'Cmaj7'], fn: ['SD', 'D', 'T'] } },
      { t: 'איך מוצאים אותו? הולכים טריטון מהשורש: מ־{G} ל־{Db}, 6 חצאי טונים.' },
    ],
    hear: [
      { label: 'רגיל: {D-7 → G7 → Cmaj7}', play: { prog: 'D-7 G7 Cmaj7' } },
      { label: 'מחליקים: {D-7 → Db7 → Cmaj7}', play: { prog: 'D-7 Db7 Cmaj7' } },
      { label: 'הטריטון המשותף: {F} ו־{B}', play: { n: 'F4 B4', how: 'both' } },
      { label: 'עם שנייה יחסית: {Ab-7 → Db7 → Cmaj7}', play: { prog: 'Ab-7 Db7 Cmaj7' } },
    ],
    try: [
      { p: 'בנו את {Db7}: {Db}, {F}, {Ab}, {Cb}. את {Cb} מנגנים על הקליד {B}.', target: 'Db4 F4 Ab4 Cb5', mode: 'set', end: 'together', chord: 'Db7' },
      { p: 'מצאו את השורש של התחליף של {G7}: יורדים 6 חצאי טונים מ־{G}.', target: 'Db4', mode: 'one', mark: 'G4' },
      { p: 'בנו את {Cmaj7}, הבית. בסוף תשמעו את ההחלקה.', target: 'C4 E4 G4 B4', mode: 'set', end: 'prog', prog: 'D-7 Db7 Cmaj7', chord: 'Cmaj7' },
    ],
    quiz: [
      { q: 'מה תחליף הטריטון של {G7}?', opts: ['{Db7}', '{D7}', '{C7}'], a: 0, check: { tritoneSub: ['G7', 'Db7'] } },
      { q: 'מה תחליף הטריטון של {D7}?', opts: ['{Ab7}', '{A7}', '{G7}'], a: 0, check: { tritoneSub: ['D7', 'Ab7'] } },
      { q: 'איזה זוג צלילים משותף ל־{G7} ול־{Db7}?', opts: ['{B F}', '{G Db}', '{D Ab}'], a: 0, check: { sharedTritone: ['G7', 'Db7'] } },
      { q: 'האקורד האמצעי: רגיל או מחליק?', play: { prog: 'D-7 Db7 Cmaj7' }, opts: ['{Db7}: מחליק', '{G7}: רגיל'], a: 0, check: { progMid: 'Db7' } },
      { q: 'האקורד האמצעי: רגיל או מחליק?', play: { prog: 'D-7 G7 Cmaj7' }, opts: ['{Db7}: מחליק', '{G7}: רגיל'], a: 1, check: { progMid: 'G7' } },
    ],
  });

  L.push({
    id: 'L29', off: true, world: 8, title: 'הובלת קולות',
    learn: [
      { t: 'כשעוברים מאקורד לאקורד, כל צליל הוא כמו זמר במקהלה. כל זמר רוצה ללכת כמה שפחות.' },
      { t: 'צליל משותף נשאר במקום, והשאר זזים בצעד הכי קטן. זה נקרא *הובלת קולות*.' },
      { t: 'הכי חשובים הם ה־3 וה־7. הם מספרים איזה אקורד זה, ולכן נקראים *צלילים מנחים*.', fig: { tower: 'G7' } },
      { t: 'ב־{D-7} הם {F} ו־{C}. ב־{G7} הם {F} ו־{B}. ה־{F} נשאר, וה־{C} יורד ל־{B}.', fig: { keys: 'F4 B4', labels: 'letters' } },
      { t: 'ואז ב־{Cmaj7}: {F} יורד ל־{E}, ו־{B} נשאר. כמעט לא זזנו, וזה נשמע חלק!', fig: { keys: 'E4 B4', labels: 'letters' } },
    ],
    hear: [
      { label: 'צלילים מנחים: {F C → F B → E B}', play: { seq: ['F4 C5', 'F4 B4', 'E4 B4'] } },
      { label: 'עם הבס: {D-7 → G7 → Cmaj7}', play: { seq: ['D3 F4 C5', 'G2 F4 B4', 'C3 E4 B4'] } },
      { label: 'כולם קופצים: פחות חלק', play: { seq: ['D3 F3 A3 C4', 'G3 B3 D4 F4', 'C4 E4 G4 B4'] } },
    ],
    try: [
      { p: 'נגנו את הצלילים המנחים של {D-7}: {F} ו־{C}.', target: 'F4 C5', mode: 'set', match: 'midi', end: 'together', guide: 'D-7' },
      { p: 'עכשיו {G7}: השאירו את {F}, והורידו את {C} חצי טון.', target: 'F4 B4', mode: 'set', match: 'midi', end: 'together', guide: 'G7' },
      { p: 'ועכשיו {Cmaj7}: {F} יורד חצי טון, ו־{B} נשאר.', target: 'E4 B4', mode: 'set', match: 'midi', end: 'together', guide: 'Cmaj7' },
    ],
    quiz: [
      { q: 'מה הצלילים המנחים של {G7}?', opts: ['{B F}', '{G D}', '{G B}'], a: 0, check: { guide: 'G7' } },
      { q: 'מה הצלילים המנחים של {Cmaj7}?', opts: ['{E B}', '{C G}', '{C E}'], a: 0, check: { guide: 'Cmaj7' } },
      { q: 'מ־{D-7} ל־{G7}, לאן הולך ה־{C}?', opts: ['יורד חצי טון ל־{B}', 'קופץ ל־{G}'], a: 0, check: { glMove: ['D-7 G7', 'C', 'B'] } },
      { q: 'הקולות זזו בצעדים קטנים?', play: { seq: ['F4 C5', 'F4 B4', 'E4 B4'] }, opts: ['כן, כמעט לא זזו', 'לא, הם קפצו רחוק'], a: 0, check: { smooth: true } },
      { q: 'הקולות זזו בצעדים קטנים?', play: { seq: ['D3 F3 A3 C4', 'G3 B3 D4 F4', 'C4 E4 G4 B4'] }, opts: ['כן, כמעט לא זזו', 'לא, הם קפצו רחוק'], a: 1, check: { smooth: false } },
    ],
  });

  L.push({
    id: 'L30', off: true, world: 8, title: 'הירמון פונקציונלי',
    learn: [
      { t: 'זוכרים את שלושת התפקידים? בית, טיול ודרך הביתה.', fig: { roles: true } },
      { t: 'אקורדים עם אותו תפקיד הם כמו שחקנים באותה עמדה. אפשר להחליף אחד בשני.' },
      { t: 'במקום {Cmaj7} אפשר {A-7} או {E-7}. כולם בית.', fig: { chips: ['Cmaj7', 'A-7', 'E-7'], subs: ['Imaj7', 'VI-7', 'III-7'] } },
      { t: 'במקום {Fmaj7} אפשר {D-7}. שניהם טיול.', fig: { chips: ['Fmaj7', 'D-7'], subs: ['IVmaj7', 'II-7'] } },
      { t: 'במקום {G7} אפשר {B-7b5}, או את תחליף הטריטון משיעור 28: {Db7}.', fig: { chips: ['G7', 'B-7b5', 'Db7'], subs: ['V7', 'VII-7b5', 'SubV7'] } },
      { t: 'ככה מקבלים שיר חדש עם אותו סיפור: בית, טיול, דרך הביתה, בית.' },
    ],
    hear: [
      { label: 'המקור: {Cmaj7 Fmaj7 G7 Cmaj7}', play: { prog: 'Cmaj7 Fmaj7 G7 Cmaj7' } },
      { label: 'חדש: {A-7 D-7 Db7 Cmaj7}', play: { prog: 'A-7 D-7 Db7 Cmaj7' } },
      { label: 'עוד גרסה: {E-7 Fmaj7 B-7b5 Cmaj7}', play: { prog: 'E-7 Fmaj7 B-7b5 Cmaj7' } },
    ],
    try: [
      { p: 'החליפו את {Cmaj7} באקורד בית אחר: בנו את {A-7}.', target: 'A4 C5 E4 G4', mode: 'set', end: 'together', chord: 'A-7', replaces: 'Cmaj7' },
      { p: 'החליפו את {Fmaj7} באקורד טיול: בנו את {D-7}.', target: 'D4 F4 A4 C5', mode: 'set', end: 'together', chord: 'D-7', replaces: 'Fmaj7' },
      { p: 'החליפו את {G7} ב־{Db7}. בסוף תשמעו את השיר החדש.', target: 'Db4 F4 Ab4 Cb5', mode: 'set', end: 'prog', prog: 'A-7 D-7 Db7 Cmaj7', chord: 'Db7', replaces: 'G7' },
    ],
    quiz: [
      { q: 'מי יכול להחליף את {Cmaj7}?', opts: ['{A-7}', '{G7}', '{D-7}'], a: 0, check: { sameFn: 'Cmaj7' } },
      { q: 'מי יכול להחליף את {G7}?', opts: ['{Db7}', '{Fmaj7}', '{E-7}'], a: 0, check: { sameFn: 'G7' } },
      { q: 'מי יכול להחליף את {Fmaj7}?', opts: ['{D-7}', '{B-7b5}', '{Cmaj7}'], a: 0, check: { sameFn: 'Fmaj7' } },
      { q: 'מה התפקיד של {Db7} לפני {Cmaj7}?', opts: ['דומיננטה: דרך הביתה', 'טוניקה: בית', 'סאב־דומיננטה: טיול'], a: 0, check: { fn: ['subV7', 'D'] } },
      { q: 'אותו סיפור? בית, טיול, דרך הביתה, בית.', play: { prog: 'A-7 D-7 Db7 Cmaj7' }, opts: ['כן, אותו סיפור', 'לא, סיפור אחר'], a: 0, check: { story: 'T SD D T' } },
    ],
  });

  /* Side lesson. Lives in world 4 after L14 on the map, unlocks when L14 is done,
     and stays out of the L01–L30 sequence so it cannot take "הבא בתור". */
  (function () {
    const KM = HP.kidsMusic;
    const line = function (key, deg, root) { return KM.modeScale(key, deg, root).join(' '); };
    const ION_C = line('C', 1, 'C4');
    const DOR_D = line('C', 2, 'D4');
    const MIX_G = line('C', 5, 'G3');
    const DOR_G = line('F', 2, 'G3'); /* dorian on G: Bb, outside C major */
    const MIX_C = line('F', 5, 'C4'); /* V of F major: mixolydian, with Bb */
    L.push({
      id: 'L31', world: 4, title: 'כל אקורד הוא מודוס',
      side: true, after: 'L14', unlockAfter: 'L14',
      learn: [
        { t: 'שבעת הצלילים של {C} מז׳ור הם גם הצלילים של כל מודוס. רק מתחילים מהשורש של האקורד.', fig: { keys: 'C4 D4 E4 F4 G4 A4 B4', labels: 'letters' } },
        { t: 'האקורד נבנה מכל צליל שני של המודוס הזה. מ־{D} יוצא {D-7}: 1, 3, 5, 7.', fig: { tower: 'D-7' } },
        { t: 'בסולם {C} לכל אקורד יש מודוס משלו. אותו סולם, רק התחלה אחרת.', fig: { modeKey: 'C' } },
        { t: 'כשמנגנים או מאלתרים מעל האקורד, בתוך הסולם, משתמשים במודוס שלו.' },
        { t: '1, 3, 5 ו־7 הם צלילי האקורד. שאר צלילי המודוס הם טנשנים, או צלילים שעוברים ביניהם.' },
        { t: 'ל־{G7} המודוס הוא מיקסולידי. דורי מ־{G} מכניס {Bb}, צליל מחוץ ל־{C}.' },
        { t: 'זה נכון בכל סולם. ב־{G}, {V7} הוא {D7}, והמודוס שלו מיקסולידי מ־{D}.' },
      ],
      hear: [
        { label: 'יוני אחרי {Cmaj7}', play: { chord: 'Cmaj7', oct: 4, then: ION_C } },
        { label: 'ארפג׳יו של {D-7}', play: { chord: 'D-7', how: 'up', oct: 4 } },
        { label: 'המודוס: דורי מ־{D}', play: { n: DOR_D } },
        { label: 'הדורי אחרי {D-7}', play: { chord: 'D-7', oct: 4, then: DOR_D } },
        { label: 'מיקסולידי מתאים ל־{G7}', play: { chord: 'G7', oct: 3, then: MIX_G } },
        { label: 'דורי לא מתאים ל־{G7}', play: { chord: 'G7', oct: 3, then: DOR_G } },
      ],
      try: [
        { p: 'נגן את המודוס של {D-7}: דורי מ־{D} עד {D}', target: DOR_D, mode: 'seq', range: 'D4 D5', modeOf: ['C', 2, 'D4'] },
        { p: 'ל־{G7} נגנו את המודוס מהשורש {G}: מיקסולידי.', target: MIX_G, mode: 'seq', range: 'G3 G4', modeOf: ['C', 5, 'G3'] },
        { p: 'ב־{F}, {V7} הוא {C7}. נגנו מיקסולידי מ־{C}.', target: MIX_C, mode: 'seq', range: 'C4 C5', modeOf: ['F', 5, 'C4'] },
      ],
      quiz: [
        { q: 'מה המודוס של {D-7} ב־{C}?', opts: ['דורי', 'פריגי', 'לידי'], a: 0, check: { modeChord: ['C', 'D-7', 'דורי'] } },
        { q: 'אאולי ב־{C} הוא…', opts: ['{VI-7}: {A-7}', '{II-7}: {D-7}', '{III-7}: {E-7}'], a: 0, check: { modeName: ['C', 'אאולי', 'A-7', 'VI-7'] } },
        { q: 'ב־{G}, מה המודוס של {D7}?', opts: ['מיקסולידי', 'יוני', 'דורי'], a: 0, check: { modeChord: ['G', 'D7', 'מיקסולידי'] } },
        { q: 'איזה מודוס בא אחרי {D-7}?', play: { chord: 'D-7', oct: 4, then: DOR_D }, opts: ['דורי', 'פריגי', 'לוקרי'], a: 0, check: { modeHear: ['C', 2, 'D4', 'D-7'] } },
        { q: 'המודוס הזה מתאים ל־{G7}?', play: { chord: 'G7', oct: 3, then: DOR_G }, opts: ['לא מתאים', 'כן, מתאים'], a: 0, check: { modeClash: ['C', 'G7', 'G3'] } },
      ],
    });
  })();

  /* Number is the id, never the index, so a lesson that leaves the path
     does not renumber the ones that stay. */
  L.forEach(function (x) {
    const m = /^L(\d+)$/.exec(x.id);
    x.n = m ? parseInt(m[1], 10) : 0;
  });

  const LESSONS = { WORLDS: WORLDS, LESSONS: L };
  HP.kidsLessons = LESSONS;
  if (typeof module !== 'undefined' && module.exports) module.exports = LESSONS;
})(typeof window !== 'undefined' ? window : globalThis);
