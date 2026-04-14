# Challenge Tracker - Logo Package

## 🎨 Logo Design Concept

The logo represents the core concept of Challenge Tracker:

- **Target Rings**: Symbolize goals and targets to hit daily
- **Flame Icon**: Represents the streak/fire you build through consistency
- **Lime Green (#A3E635)**: Matches your website's accent color
- **Orange Flame (#F59E0B)**: Adds energy and warmth
- **Dark Background**: Matches your dark theme interface

---

## 📦 Files Included

### SVG Files (Vector - Scalable)
- `logo-full.svg` - Full vertical logo with text
- `logo-horizontal.svg` - Horizontal layout for navbar
- `logo-icon.svg` - Icon only (square)

### PNG Files (Raster - Fixed Size)
- `logo-16.png` - Tiny icon (16×16px)
- `logo-32.png` - Small icon (32×32px)
- `logo-64.png` - Medium icon (64×64px)
- `logo-128.png` - Large icon (128×128px)
- `logo-256.png` - Extra large (256×256px)
- `logo-512.png` - High resolution (512×512px)
- `favicon.png` - For browser tab (32×32px)
- `logo-horizontal.png` - Navbar logo (360×80px)

---

## 🚀 How to Use in Your Project

### 1. Update Frontend Navbar

Replace the "CT" text in your navbar:

**File:** `frontend/src/pages/Dashboard.jsx` (and other pages)

**Current:**
```jsx
<div className="...">
  <h1 className="text-3xl font-bold text-gray-900">Challenge Tracker</h1>
  ...
</div>
```

**Updated:**
```jsx
<div className="flex items-center gap-3">
  <img src="/logo-horizontal.svg" alt="Challenge Tracker" className="h-10" />
</div>
```

### 2. Add Favicon to HTML

**File:** `frontend/index.html`

**Add in `<head>` section:**
```html
<link rel="icon" type="image/png" href="/favicon.png" />
<link rel="apple-touch-icon" href="/logo-256.png" />
```

### 3. Copy Logo Files to Frontend

Copy all logo files to: `frontend/public/`

```bash
# From your challenge-tracker root directory
cp logo-package/* frontend/public/
```

### 4. Create a Shared Logo Component (Optional)

**File:** `frontend/src/components/Logo.jsx`

```jsx
import React from 'react';

const Logo = ({ variant = 'horizontal', className = '' }) => {
  const logos = {
    horizontal: '/logo-horizontal.svg',
    icon: '/logo-icon.svg',
    full: '/logo-full.svg'
  };

  return (
    <img 
      src={logos[variant]} 
      alt="Challenge Tracker" 
      className={className}
    />
  );
};

export default Logo;
```

**Usage:**
```jsx
import Logo from '../components/Logo';

// In navbar
<Logo variant="horizontal" className="h-10" />

// As icon
<Logo variant="icon" className="w-8 h-8" />
```

### 5. Update Browser Tab Icon

The `favicon.png` will automatically show up in browser tabs once you add it to `index.html` as shown above.

---

## 📐 Size Guidelines

### When to Use Each Size

**16px - 32px**: Browser favicons, tiny UI elements
**64px - 128px**: App icons, buttons, small displays
**256px - 512px**: High-resolution displays, app stores, social media

**SVG Files**: Use whenever possible (scalable, sharp at any size)
**PNG Files**: Use when SVG isn't supported or you need exact pixel control

---

## 🎨 Color Codes (For Reference)

- **Lime Green**: `#A3E635` (Primary accent - matches your site)
- **Orange Flame**: `#F59E0B` (Streak fire)
- **Dark Background**: `#0F172A` (Matches navbar)
- **White Text**: `#FFFFFF`

---

## 🔄 Regenerating Logos

If you need to modify the logos:

1. Edit the SVG files directly (they're just XML/text)
2. Run the generation script again:
   ```bash
   cd logo-package
   python3 generate_logos.py
   ```

---

## 💡 Design Notes

- The target rings represent "hitting your daily goals"
- The flame represents your "streak/consistency fire"
- Concentric circles = progress tracking (like your calendar grid)
- Simple, clean, memorable
- Works on both dark and light backgrounds
- Scalable vector format

---

## 📱 Social Media Sizes (If Needed Later)

For sharing on social media, you may want:
- **Twitter/X**: 400×400px (use logo-512.png, crop if needed)
- **LinkedIn**: 300×300px (use logo-256.png)
- **Facebook**: 180×180px (use logo-256.png)

---

**The logo is ready to use! Just copy the files to `frontend/public/` and update your HTML/components.** 🎯
