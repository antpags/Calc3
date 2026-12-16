#!/usr/bin/env python3
"""Check that beta.3 legacy lessons, generator logic, and localStorage compatibility remain unchanged."""
import zipfile,pathlib,re,sys
base=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/home/oai/share/base.zip')
root=pathlib.Path(__file__).resolve().parent.parent
with zipfile.ZipFile(base) as z:
    original=z.read('lib/practice-generators.ts').decode()
    updated=(root/'lib/practice-generators.ts').read_text()
    addition='  // Additive Stewart Section 15.6; previous 95 generator functions/IDs are untouched.'
    assert updated.split(addition)[0].rstrip()==original.split('\n};\n\nexport const generatedPracticeIds')[0].rstrip(), 'Prior 95 generator implementations modified'
    for filename in ['components/progress-provider.tsx','components/practice-set.tsx','components/site-shell.tsx','components/surface-area-explorers.tsx','components/polar-explorers.tsx','components/region-slice-lab.tsx','lib/unit15-surface-area.ts','lib/unit15-polar.ts','lib/unit15-general-regions.ts','app/globals.css','app/layout.tsx']:
        assert z.read(filename)==(root/filename).read_bytes(), f'Protected file altered: {filename}'
    previous_content=z.read('lib/content.ts').decode()
    new_content=(root/'lib/content.ts').read_text().replace('import { tripleIntegralsModule } from "@/lib/unit15-triple-integrals";\n','').replace('  tripleIntegralsModule,\n','')
    assert new_content==previous_content, 'Legacy lesson content modified'
    original_route=z.read('app/learn/[slug]/page.tsx').decode()
    current_route=(root/'app/learn/[slug]/page.tsx').read_text()
    for anchor in ['generateStaticParams','generateMetadata','getAdjacentModules','ModuleCompletion','PracticeSet','DesmosEmbed']:
        assert anchor in original_route and anchor in current_route, f'Legacy router feature missing: {anchor}'
    old_ids=re.findall(r'"([a-z0-9]+(?:-[0-9]+))": \(r\) =>',original)
    new_ids=re.findall(r'"([a-z0-9]+(?:-[0-9]+))": \(r\) =>',updated)
    assert len(set(old_ids))==95 and set(old_ids).issubset(new_ids), 'Prior practice generator IDs changed'
print('PASS: all 95 pre-existing generator implementations, earlier modules, key visual tools, CSS, and progress infrastructure preserved.')
