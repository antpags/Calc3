# Calculus III — Section 15.8 development release

**Version:** `1.3.0-beta.7` | **Status:** source-only / offline-validated / not deployed | **Source:** `Multivariable-Calculus-Section-15.7-Cylindrical-v1.3.0-beta.6.zip`

## New

- Section 15.8, **Triple Integrals in Spherical Coordinates**, the 27th lesson: `/learn/triple-integrals-spherical-coordinates`.
- Eight progressively revealed worked examples and eight code-computed infinite practice families, `sp-1`–`sp-8`.
- Two responsive black-and-gold React/SVG labs: **Spherical angle & coordinate explorer** (ρ, θ, φ slider-driven meridian and top views, coordinates) and **Spherical sectors & Jacobian volume** (ball, upper hemisphere, above-cone sector, first-octant ball with exact vs midpoint-volume comparisons).
- Harmonized Unit 15 Section 15.8 student-notes and teacher-key mapping, independent numerical tests, and expanded validation scripts.

## Preserved

- The entire incoming beta.6 site: **all 26 previous lessons**, **all 112 previous seeded generator families**, and existing CSS, previous interactive labs, search, lesson navigation, completion and saved progress shape. The added lesson makes 27 lessons / 120 families.
- The Triple Integral Coordinate Lab still appears in Section 15.6, with identical file hash `f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d`.
- Protected v1.2.0 baseline, GitHub and Vercel have not been modified.

## Validation performed

```
node scripts/verify-offline.mjs          # 24,000 generated problems; 12,200 mathematical invariants
node scripts/verify-spherical.mjs        # 4,000 additional spherical problems; 32 independent 3D integrals
node scripts/verify-cylindrical.mjs      # 4,000 cylindrical regressions
node scripts/verify-surface-structure.mjs
node scripts/verify-coordinate-lab.mjs
```

Both the environment's npm feed and the public npm registry returned HTTP 403 when installing packages. The required full `npm run typecheck`, `npm run build`, and browser interactions and responsive visual checks **remain pending**. This ZIP intentionally excludes `node_modules`; do not deploy it without those verifications.

See `docs/SECTION-15.8-ALIGNMENT.md` for exact source mapping and formulas.
