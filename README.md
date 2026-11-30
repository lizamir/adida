# Adida · אתר קטלוג

קטלוג אינטראקטיבי למתנות ממותגות בעבודת יד (בלי חנות/סליקה). כל הפניות נגמרות בוואטסאפ לעדי עם הודעה ממולאת מראש.

## הרצה
```
npm install
npm run dev      # http://localhost:5180
npm run build    # dist/ סטטי, מוכן ל-GitHub Pages / Netlify
npm run images   # מייצר מחדש את תמונות הקטלוג מ-assets-src/
```

## מבנה
```
index.html              שלד הדף ו-SEO
assets-src/             תמונות מקור מהטלפון (לא מתפרסמות)
scripts/enhance-images.mjs  שיפור תמונות: חיתוך, טשטוש רקע, צבע, חדות, WebP
public/images/products/ תמונות מוכנות (640/1200)
src/
  content/   כל הטקסטים והנתונים (brand, store, products, studio, sections)
  sections/  כל אזור בדף מרנדר את עצמו מהתוכן
  three/     תלת מימד: stage, roomScene (החנות), studioScene (קופסה), models/, textures/
  lib/       motion, a11y, reveal, icons, dom
  styles/    tokens, base, components/, sections/
```

## עיצוב (גרסה 2)
- השראה: Monsoon (חנות־חדר בתלת מימד עם סרגל לשוניות) + Palenque (כותרות דחוסות, רקע סלמון, טורקיז, כתמי צבע).
- פונטים: Karantina לכותרות, Fredoka ללוגו ולממשק, Heebo לטקסט.
- לוגו: `brand/` (צבעוני, שחור, לבן). שלושה סימנים: לב, נצנוץ, פרח.
- תמונות הקטלוג: גרסאות סטודיו מ-Canva AI (`assets-src/canva/`); בגד הגוף נשאר במקור כי ה-AI שיבש את הכתב העברי.

## מה צריך לאשר עם עדי
- טלפון ומייל (נלקחו מהמדבקה על האריזה שלה)
- אזור מסירה/משלוחים וזמני הכנה (כרגע מנוסח כללי)
- שם המותג באתר: Adida
