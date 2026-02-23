# SEO Fixes Implementation Guide

## ✅ COMPLETED FIXES

### 1. ✅ Duplicate Canonical Tags - FIXED
**Status:** ✅ Complete  
**File:** `index.html` (line 10)  
**Change:** Removed duplicate canonical tag  
**Impact:** Search engines will now properly index the canonical URL

### 2. ✅ Google Fonts Render-Blocking - FIXED
**Status:** ✅ Complete  
**File:** `index.html` (lines 11-22)  
**Change:** Added async loading with media="print" trick  
**Impact:** Fonts no longer block First Contentful Paint

---

## 🔧 CRITICAL FIXES TO IMPLEMENT

### 3. ⚠️ Largest Contentful Paint (LCP) - 31.05s → <2.5s

**Problem:** The LCP element is the hero text "PRODEJ • VÝMĚNA • MONTÁŽ" which loads after:
- YouTube iframe API loads
- Framer Motion animations complete
- All JavaScript bundles parse

**Solutions to implement:**

#### A. Preload Hero Image
Add to `index.html` in `<head>`:
```html
<!-- Preload critical hero image -->
<link rel="preload" as="image" href="/premium_car_engine_hero.jpg" fetchpriority="high">
```

#### B. Add Critical CSS Inline
Extract and inline critical CSS for above-the-fold content in `<head>`:
```html
<style>
/* Critical CSS for hero section */
.hero-section {
  position: relative;
  height: 100vh;
  display: flex;
  align-items: center;
  overflow: hidden;
}
/* Add more critical styles here */
</style>
```

#### C. Optimize Hero Component Loading
**File:** `src/pages/Home.tsx`

Change hero text to load immediately without animation delay:
```tsx
// BEFORE (line 227-231):
<motion.span
  className="block text-3xl md:text-5xl mt-4..."
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.4, delay: 0.6 }} // ← DELAY CAUSING LCP ISSUE
>
  PRODEJ • VÝMĚNA • MONTÁŽ
</motion.span>

// AFTER (remove delay, reduce duration):
<motion.span
  className="block text-3xl md:text-5xl mt-4..."
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ duration: 0.2, delay: 0 }} // ← NO DELAY
>
  PRODEJ • VÝMĚNA • MONTÁŽ
</motion.span>
```

#### D. Lazy Load YouTube Video
**File:** `src/components/HeroVideoBackground.tsx`

Add intersection observer to only load video when needed:
```tsx
// Load YouTube API only after hero text is visible
useEffect(() => {
  const timer = setTimeout(() => {
    // Load YouTube API after 1 second delay
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true; // ← Add async
      // ...
    }
  }, 1000); // Delay video loading
  
  return () => clearTimeout(timer);
}, []);
```

#### E. Add fetchpriority to Hero Image
**File:** `src/pages/Home.tsx` (line 141-148)

```tsx
<motion.img
  src={HERO_IMAGE}
  alt="Engine Hero"
  className="w-full h-full object-cover opacity-30"
  fetchpriority="high" // ← ADD THIS
  loading="eager" // ← ADD THIS
  initial={{ scale: 1.2 }}
  animate={{ scale: 1 }}
  transition={{ duration: 2, ease: "easeOut" }}
/>
```

---

### 4. ⚠️ Convert Images to WebP Format

**Current:** Using JPEG/PNG (2.85 MB total)  
**Target:** WebP format (save ~40-60% file size)

**Steps:**

#### A. Install image conversion tool:
```bash
npm install --save-dev imagemin imagemin-webp
```

#### B. Create conversion script:
**File:** `scripts/convert-to-webp.js`
```javascript
const imagemin = require('imagemin');
const imageminWebp = require('imagemin-webp');

(async () => {
  await imagemin(['public/**/*.{jpg,jpeg,png}'], {
    destination: 'public/',
    plugins: [
      imageminWebp({ quality: 85 })
    ]
  });
  console.log('Images converted to WebP!');
})();
```

#### C. Run conversion:
```bash
node scripts/convert-to-webp.js
```

#### D. Update image references to use `<picture>` element:
**Example for hero image in `Home.tsx`:**
```tsx
<picture>
  <source srcset="/premium_car_engine_hero.webp" type="image/webp" />
  <source srcset="/premium_car_engine_hero.jpg" type="image/jpeg" />
  <img
    src="/premium_car_engine_hero.jpg"
    alt="Engine Hero"
    fetchpriority="high"
    loading="eager"
    className="w-full h-full object-cover opacity-30"
  />
</picture>
```

---

### 5. ⚠️ Implement Lazy Loading for Images

**Files to update:**
- `src/pages/Home.tsx` (motor cards, team photos)
- `src/components/WorkshopReality.tsx`
- All other image-heavy components

**Implementation:**
```tsx
// For images below the fold:
<img
  src={imageSrc}
  alt="..."
  loading="lazy" // ← ADD THIS
  decoding="async" // ← ADD THIS
/>

// For above-the-fold images (hero):
<img
  src={imageSrc}
  alt="..."
  loading="eager" // ← EAGER LOAD
  fetchpriority="high" // ← HIGH PRIORITY
/>
```

---

### 6. ⚠️ Reduce HTTP Requests (68 → <30)

**Current breakdown:**
- Images: 40 requests (58.8%)
- JavaScript: 9 requests
- Other: 9 requests
- Fonts: 5 requests
- CSS: 3 requests

**Solutions:**

#### A. Combine CSS files
Use Vite's build optimization to bundle CSS:
**File:** `vite.config.ts`
```typescript
export default defineConfig({
  build: {
    cssCodeSplit: false, // Combine all CSS into one file
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'framer-motion'],
        }
      }
    }
  }
});
```

#### B. Use CSS Sprites for logos
Combine all brand logos into a single sprite sheet.

#### C. Lazy load below-fold images
Already covered in #5 above.

#### D. Reduce font weights
**File:** `index.html` (line 14-15)
```html
<!-- BEFORE: Loading all weights (100-900) -->
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..900&..." />

<!-- AFTER: Load only needed weights -->
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;700;900&family=Manrope:wght@400;700&family=Inter:wght@400;700&display=swap" />
```

---

### 7. ⚠️ Create Custom 404 Page

**File:** `src/pages/NotFound.tsx` (create new)
```tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Home, Search, Phone } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen font-outfit bg-bg-dark">
      <Navbar />
      <div className="container-full py-32 text-center">
        <h1 className="text-9xl font-black text-orange mb-8">404</h1>
        <h2 className="text-4xl font-bold mb-6">Stránka nenalezena</h2>
        <p className="text-xl text-text-muted mb-12 max-w-2xl mx-auto">
          Omlouváme se, ale stránka kterou hledáte neexistuje nebo byla přesunuta.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
          <Link to="/" className="btn-primary">
            <Home size={20} /> Zpět na hlavní stránku
          </Link>
          <Link to="/motors" className="btn-secondary">
            <Search size={20} /> Prohlédnout motory
          </Link>
          <a href="tel:+15551234567" className="btn-secondary">
            <Phone size={20} /> Zavolat nám
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
};
```

**Update:** `src/App.tsx` to include 404 route:
```tsx
<Routes>
  {/* ... existing routes ... */}
  <Route path="*" element={<NotFound />} />
</Routes>
```

---

### 8. ⚠️ Optimize Meta Title & Description

**File:** `index.html`

#### Current Title (83 chars):
```html
<title>Výměna motorů a repase | YourBrand - Motory se zárukou</title>
```

#### Optimized Title (54 chars):
```html
<title>Repasované Motory se Zárukou | YourBrand YourCity</title>
```

#### Current Description (141 chars):
```html
<meta name="description" content="Specialisté na prodej a repase motorů. Nabízíme repasované motory se zárukou 6 měsíců, montáž do 48 hodin a dopravu po celé ČR. Ceny od X Kč." />
```

#### Optimized Description (165 chars):
```html
<meta name="description" content="Prodej a repase motorů pro Audi, BMW, Ford, VW, Škoda. Záruka 6 měsíců, montáž do 48 hodin, doprava zdarma po ČR. Profesionální servis v YourCity. Ceny od 15 000 Kč." />
```

---

## 📋 IMPLEMENTATION CHECKLIST

### Phase 1: Quick Wins (1-2 hours)
- [x] Fix duplicate canonical tags
- [x] Optimize Google Fonts loading
- [ ] Update meta title (54 chars)
- [ ] Update meta description (165 chars)
- [ ] Add preload for hero image
- [ ] Add fetchpriority="high" to hero image
- [ ] Remove animation delays from LCP element
- [ ] Create 404 page

### Phase 2: Performance (2-4 hours)
- [ ] Convert all images to WebP
- [ ] Implement `<picture>` elements
- [ ] Add lazy loading to below-fold images
- [ ] Reduce font weights
- [ ] Optimize Vite build config
- [ ] Delay YouTube video loading

### Phase 3: Testing (1 hour)
- [ ] Test on Google PageSpeed Insights
- [ ] Test on GTmetrix
- [ ] Test on WebPageTest
- [ ] Verify LCP < 2.5s
- [ ] Verify FCP < 1.8s
- [ ] Check mobile performance

### Phase 4: Deployment
- [ ] Build production bundle
- [ ] Upload to Wedos
- [ ] Test live site
- [ ] Re-run SEO audit

---

## 🎯 EXPECTED RESULTS

| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| SEO Score | 72/100 | 85+/100 | +13 points |
| LCP | 31.05s | <2.5s | 92% faster |
| HTTP Requests | 68 | <30 | 56% reduction |
| Page Size | 2.85 MB | <1.5 MB | 47% smaller |
| Load Time | 1.45s | <1.0s | 31% faster |

---

## 🚀 QUICK START COMMANDS

```bash
# 1. Install dependencies
npm install --save-dev imagemin imagemin-webp

# 2. Convert images to WebP
node scripts/convert-to-webp.js

# 3. Build optimized production bundle
npm run build

# 4. Test locally
npm run preview

# 5. Upload to Wedos
./upload-to-wedos.sh
```

---

**Last Updated:** Feb 15, 2026  
**Next Steps:** Implement Phase 1 fixes first for immediate impact
