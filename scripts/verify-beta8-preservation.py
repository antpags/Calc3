#!/usr/bin/env python3
"""Optional byte-level preservation audit against the unmodified beta.8 source ZIP.
Usage: python3 scripts/verify-beta8-preservation.py /path/to/original-beta8.zip
"""
import pathlib, sys, zipfile, hashlib

root = pathlib.Path(__file__).resolve().parent.parent
if len(sys.argv) != 2:
    raise SystemExit('Pass the unmodified v1.3.0-beta.8 source ZIP as an argument')
with zipfile.ZipFile(sys.argv[1]) as z:
    original = {n: z.read(n) for n in z.namelist() if not n.endswith('/')}
allow_changes = {
    'README.md', 'DEPLOYMENT.md', 'docs/HARMONIZED-LESSON-STANDARD.md',
    'app/learn/[slug]/page.tsx', 'lib/unit15-change-variables.ts',
    'lib/practice-generators.ts', 'scripts/verify-change-variables.mjs',
    'scripts/verify-cylindrical.mjs'
}
renamed = {
    'BETA-8-SECTION-15.9.md': 'BETA-8-SECTION-15.10.md',
    'docs/SECTION-15.9-ALIGNMENT.md': 'docs/SECTION-15.10-ALIGNMENT.md'
}
for name, content in original.items():
    dest = root / renamed.get(name, name)
    assert dest.exists(), f'Missing original file: {name}'
    if name not in allow_changes and name not in renamed:
        assert dest.read_bytes() == content, f'Unexpected legacy change: {name}'
old_generator = original['lib/practice-generators.ts'].decode()
new_generator = (root / 'lib/practice-generators.ts').read_text()
assert new_generator == old_generator.replace(
    '// Website 15.9 / Stewart 15.10: parameterized Jacobian families.',
    '// Canonical Stewart 15.10: parameterized Jacobian families.'), 'Generator implementation changed'
old_progress = original['components/progress-provider.tsx']
assert old_progress == (root/'components/progress-provider.tsx').read_bytes(), 'Saved progress contract changed'
old_cv = original['lib/unit15-change-variables.ts'].decode()
new_cv = (root/'lib/unit15-change-variables.ts').read_text()
assert new_cv == old_cv.replace(
    '/** Website section 15.9; harmonized notes label this same topic Stewart 15.10. */',
    '/** Canonical Stewart 15.10; stable lesson slug, module number, and practice IDs retained. */'
).replace('section: "15.9"', 'section: "15.10"'), 'Changed instructional content or identifiers'
old_page = original['app/learn/[slug]/page.tsx'].decode()
new_page = (root/'app/learn/[slug]/page.tsx').read_text()
assert new_page == old_page.replace('currentModule.section === "15.9"', 'currentModule.section === "15.10"'), 'Changed unrelated route/UI content'
assert hashlib.sha256((root/'public/labs/triple_integral_coordinate_lab_calc3_theme.html').read_bytes()).hexdigest() == 'f992d328d10c883790d9f4e9f60b53b9e65436cc1d72171da202ce4c6ae7db7d'
print(f'PASS {len(original)} original files accounted for (two documentation renames); all other existing lesson, generator, progress, lab, route and styling sources byte-preserved or changed only by the canonical section patch.')
