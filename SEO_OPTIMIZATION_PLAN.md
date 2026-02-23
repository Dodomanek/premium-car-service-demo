# SEO Optimization Action Plan
**Website:** www.yourdomain.com  
**Current Score:** 72/100  
**Target Score:** 85+/100  
**Report Date:** Feb 15, 2026

---

## 🚨 CRITICAL ISSUES (Must Fix Immediately)

### 1. ❌ Largest Contentful Paint - 31.05s (Target: <2.5s)
**Status:** CRITICAL - This is killing your SEO  
**Current:** 31.05 seconds  
**Target:** <2.5 seconds  
**Impact:** HIGH - Google Core Web Vitals failure

**Root Cause:**
- LCP element: `<span class="block text-3xl md:text-5xl mt-4 outline-text drop-...">` with text "PRODEJ • VÝMĚNA • MONTÁŽ"
- Hero section video/image loading blocking render
- Render-blocking CSS/JS resources

**Solutions:**
- [ ] Preload hero video/image with `<link rel="preload">`
- [ ] Implement critical CSS inline in `<head>`
- [ ] Defer non-critical JavaScript
- [ ] Use `fetchpriority="high"` on LCP image
- [ ] Optimize hero video compression
- [ ] Add `loading="eager"` to above-the-fold images

---

### 2. ❌ Render-Blocking Resources
**Status:** HIGH Priority  
**Impact:** Blocking First Contentful Paint (FCP)

**Current Issues:**
- Google Fonts blocking render
- CSS files blocking render
- JavaScript bundles blocking render

**Solutions:**
- [ ] Inline critical CSS (above-the-fold styles)
- [ ] Use `font-display: swap` for Google Fonts
- [ ] Defer non-critical CSS with media="print" trick
- [ ] Move scripts to end of body or use `defer`/`async`
- [ ] Implement code splitting for JavaScript

**Implementation:**
```html
<!-- Optimize Google Fonts -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
```

---

### 3. ❌ Modern Image Formats (WebP/AVIF)
**Status:** HIGH Priority  
**Current:** Using JPEG/PNG  
**Target:** WebP with JPEG fallback

**Images to Convert:**
- `/premium_car_engine_hero.jpg` (Hero image)
- `/images/reality/*.jpg` (Workshop photos)
- `/images/service/*.jpeg` (Service photos)
- `/images/team/*.jpg` (Team photos)
- `/brand-logos.png`

**Solutions:**
- [ ] Convert all images to WebP format
- [ ] Implement `<picture>` element with fallbacks
- [ ] Use responsive images with `srcset`
- [ ] Compress images to 80-85% quality

**Example Implementation:**
```html
<picture>
  <source srcset="/images/hero.webp" type="image/webp">
  <source srcset="/images/hero.jpg" type="image/jpeg">
  <img src="/images/hero.jpg" alt="..." loading="lazy">
</picture>
```

---

## 🔧 HIGH PRIORITY FIXES

### 4. ❌ Properly Sized Images
**Status:** MEDIUM Priority  
**Issue:** Serving oversized images for viewport

**Solutions:**
- [ ] Generate responsive image sizes (320w, 640w, 1024w, 1920w)
- [ ] Use `srcset` and `sizes` attributes
- [ ] Implement lazy loading for below-fold images
- [ ] Compress images without quality loss

---

### 5. ❌ Image Aspect Ratios
**Status:** MEDIUM Priority  
**Issue:** Distorted images affecting UX

**Solutions:**
- [ ] Audit all images for aspect ratio issues
- [ ] Use CSS `aspect-ratio` property
- [ ] Set explicit width/height attributes on `<img>` tags
- [ ] Fix container CSS to maintain aspect ratios

---

### 6. ❌ Too Many HTTP Requests (68 requests)
**Status:** MEDIUM Priority  
**Target:** <20 requests

**Current Breakdown:**
- Images: 40 requests (58.8%)
- JavaScript: 9 requests (13.2%)
- Other: 9 requests (13.2%)
- Fonts: 5 requests (7.4%)
- CSS: 3 requests (4.4%)

**Solutions:**
- [ ] Combine CSS files into one bundle
- [ ] Use CSS sprites for small icons/logos
- [ ] Implement lazy loading for images
- [ ] Bundle JavaScript modules
- [ ] Use font subsetting (only needed characters)
- [ ] Remove unused third-party scripts

---

## 🛠️ MEDIUM PRIORITY FIXES

### 7. ❌ Duplicate Canonical Tags
**Status:** LOW Priority (but easy fix)  
**Issue:** Two canonical tags found in index.html

**Current Code (index.html):**
```html
Line 10: <link rel="canonical" href="https://www.yourdomain.com" />
<!-- Later in React app -->
<link data-rh="true" href="https://www.yourdomain.com/" rel="canonical"/>
```

**Solution:**
- [ ] Remove canonical tag from index.html (line 10)
- [ ] Keep only React Helmet canonical tag
- [ ] Ensure trailing slash consistency

---

### 8. ❌ Custom 404 Error Page
**Status:** MEDIUM Priority  
**Impact:** User experience

**Solutions:**
- [ ] Create custom 404 component in React
- [ ] Add helpful navigation links
- [ ] Include search functionality
- [ ] Add link to contact form
- [ ] Configure server to serve custom 404

---

### 9. ⚠️ Meta Title Length (83 chars)
**Status:** WARNING  
**Current:** "Repasované motory, Prodej motorů & Výměna | YourBrand | YourBrand | Výměna Motorů"  
**Target:** 50-60 characters

**Issues:**
- Too long (83 chars)
- Duplicate "YourBrand" and "Výměna Motorů"
- May get truncated in search results

**Recommended Title:**
```
"Repasované Motory se Zárukou | YourBrand YourCity"
(51 characters)
```

---

### 10. ⚠️ Meta Description Length (141 chars)
**Status:** WARNING  
**Current:** 141 characters  
**Target:** 150-220 characters

**Current:**
"Specialisté na prodej a repase motorů. Nabízíme repasované motory se zárukou 6 měsíců, montáž do 48 hodin a dopravu po celé ČR. Ceny od X Kč."

**Recommended (165 chars):**
```
"Prodej a repase motorů pro Audi, BMW, Ford, VW, Škoda. Záruka 6 měsíců, montáž do 48 hodin, doprava zdarma po ČR. Profesionální servis v YourCity. Ceny od 15 000 Kč."
```

---

## 📊 ONGOING IMPROVEMENTS

### 11. ❌ Backlinks (26 backlinks, Domain Rank: 0/1000)
**Status:** Ongoing marketing effort  
**Target:** 100+ quality backlinks

**Strategies:**
- [ ] Submit to Czech business directories (Firmy.cz, Seznam.cz)
- [ ] Create Google My Business profile
- [ ] Partner with auto repair blogs
- [ ] Guest posts on automotive websites
- [ ] Local business partnerships
- [ ] Social media engagement
- [ ] YouTube channel with repair tutorials

---

## ✅ WHAT'S WORKING WELL

- ✅ HTTPS/SSL properly configured
- ✅ Mobile responsive design
- ✅ Structured data (LocalBusiness schema)
- ✅ Social media meta tags (OG, Twitter)
- ✅ Robots.txt and Sitemap.xml
- ✅ Google Analytics tracking
- ✅ Fast TTFB (0.112s)
- ✅ Good FCP (1.056s)
- ✅ Excellent CLS (0.0000)
- ✅ GZIP compression enabled
- ✅ HTTP/2 protocol
- ✅ HSTS security header

---

## 🎯 IMPLEMENTATION PRIORITY

### Phase 1: Critical Performance (Week 1)
1. Fix LCP by optimizing hero section
2. Eliminate render-blocking resources
3. Convert images to WebP format
4. Implement lazy loading

**Expected Impact:** +10-15 points

### Phase 2: Technical SEO (Week 2)
1. Fix duplicate canonical tags
2. Optimize meta title/description
3. Create custom 404 page
4. Reduce HTTP requests
5. Fix image sizing and aspect ratios

**Expected Impact:** +5-8 points

### Phase 3: Ongoing (Monthly)
1. Build quality backlinks
2. Monitor Core Web Vitals
3. Update content regularly
4. Track keyword rankings

**Expected Impact:** Gradual improvement over 3-6 months

---

## 📈 EXPECTED RESULTS

| Metric | Current | Target | Timeline |
|--------|---------|--------|----------|
| SEO Score | 72/100 | 85+/100 | 2 weeks |
| LCP | 31.05s | <2.5s | 1 week |
| HTTP Requests | 68 | <30 | 1 week |
| Image Format | JPEG/PNG | WebP | 3 days |
| Backlinks | 26 | 100+ | 3-6 months |

---

## 🔍 MONITORING TOOLS

- Google Search Console
- Google PageSpeed Insights
- SEO Site Checkup (current tool)
- GTmetrix
- WebPageTest
- Lighthouse (Chrome DevTools)

---

## 📝 NOTES

- Focus on Core Web Vitals (LCP, FID, CLS) - these are ranking factors
- Mobile performance is equally important
- Content quality and backlinks take time but are essential
- Monitor competitors' SEO strategies
- Regular audits every 2 weeks during optimization phase

---

**Last Updated:** Feb 15, 2026  
**Next Review:** Mar 1, 2026
