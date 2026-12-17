#!/usr/bin/env python3
"""Audit new beta.9 against the original corrected beta.8 archive.

All legacy files other than explicit integration points must be exactly preserved.
"""
import pathlib,zipfile,sys
root=pathlib.Path(__file__).resolve().parent.parent
archive=pathlib.Path(sys.argv[1])
allowed={'package.json','README.md','lib/content-types.ts','lib/content.ts','lib/practice-generators.ts','components/site-shell.tsx','components/home-dashboard.tsx','app/learn/[slug]/page.tsx','scripts/verify-generators.mts'}
with zipfile.ZipFile(archive) as z:
 names=[n for n in z.namelist() if not n.endswith('/')]
 for name in names:
  target=root/name
  assert target.is_file(),f'Missing old file {name}'
  if name not in allowed:assert target.read_bytes()==z.read(name),f'Old file modified: {name}'
 print('PASS',len(names),'previous files preserved (only',len(allowed),'explicit integration files modified)')
