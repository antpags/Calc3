"""Independent reference verification for Section 15.5 worked examples and radial generator formula.
Requires SymPy; not a replacement for Next.js build or browser QA.
"""
import sympy as s
x,y,r,t=s.symbols('x y r t', real=True)
p=s.pi
cases=[
 (s.sqrt(14)*s.integrate(s.integrate(1,(y,0,3-s.Rational(3,2)*x)),(x,0,2)),3*s.sqrt(14)),
 (s.sqrt(6)*s.integrate(s.integrate(1,(y,0,3)),(x,0,1)),3*s.sqrt(6)),
 (s.integrate(s.integrate(r*s.sqrt(1+r*r),(r,0,1)),(t,0,2*p)),2*p*(2*s.sqrt(2)-1)/3),
 (s.integrate(s.integrate(r*s.sqrt(1+4*r*r),(r,0,2)),(t,0,2*p)),p*(17*s.sqrt(17)-1)/6),
 (s.sqrt(6)*s.integrate(s.integrate(1,(y,0,3)),(x,0,2)),6*s.sqrt(6)),
 (s.integrate(s.integrate(r*s.sqrt(1+4*r*r),(r,0,3)),(t,0,2*p)),p*(37*s.sqrt(37)-1)/6),
 (s.sqrt(5)*s.integrate(s.integrate(r,(r,1,3)),(t,0,2*p)),8*p*s.sqrt(5)),
]
for index, (actual, expected) in enumerate(cases,1):
 assert s.simplify(actual-expected)==0, f'Worked example {index}: {actual} != {expected}'
for c in range(1,5):
 for radius in range(1,6):
  for q in (c*c,4*c*c):
   integral=s.integrate(s.integrate(r*s.sqrt(1+q*r*r),(r,0,radius)),(t,0,2*p))
   expected=2*p/(3*q)*((1+q*radius*radius)**s.Rational(3,2)-1)
   assert s.simplify(integral-expected)==0
print('7 exact worked examples and 40 exact radial surface-area generator identities verified.')
