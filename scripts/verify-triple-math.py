#!/usr/bin/env python3
"""Independent SymPy verification of Section 15.6 source-key worked results."""
from fractions import Fraction
from sympy import symbols, integrate, Rational

x,y,z=symbols('x y z',real=True)
cases={
    'teacher box integral 21':(integrate(x+2*y+z,(x,0,3),(y,0,1),(z,0,2)),21),
    'teacher guided integral 9':(integrate(2*x-y+z,(z,0,3),(y,0,2),(x,0,1)),9),
    'teacher tetrahedron volume':(integrate(1,(z,0,1-x-y),(y,0,1-x),(x,0,1)),Rational(1,6)),
    'teacher reverse order':(integrate(1,(y,0,1-x-z),(x,0,1-z),(z,0,1)),Rational(1,6)),
    'teacher box average':(integrate(x+y+z,(z,0,3),(y,0,2),(x,0,1))/6,3),
    'teacher cube average xyz':(integrate(x*y*z,(x,0,1),(y,0,1),(z,0,1)),Rational(1,8)),
    'teacher plane tetrahedron':(integrate(1,(z,0,4-x-y),(y,0,4-x),(x,0,4)),Rational(32,3)),
    'extension mass':(integrate(2+x,(z,0,1),(y,0,3),(x,0,2)),18),
    'extension moment':(integrate(x,(z,0,1-x-y),(y,0,1-x),(x,0,1)),Rational(1,24)),
}
for label,(actual,expected) in cases.items():
    assert actual==expected,(label,actual,expected)
    print(f'PASS {label} = {actual}')
print(f'All {len(cases)} independently derived exact results passed.')

# Every one of the six differential orders must yield the same region and volume.
L=symbols('L',positive=True)
permutations=[('z','y','x'),('y','z','x'),('z','x','y'),('x','z','y'),('y','x','z'),('x','y','z')]
v={'x':x,'y':y,'z':z}
for inner,middle,outer in permutations:
    o=v[outer];m=v[middle];i=v[inner]
    actual=integrate(1,(i,0,L-o-m),(m,0,L-o),(o,0,L))
    assert actual==L**3/6,(inner,middle,outer,actual)
print('PASS all 6 Fubini orders of the tetrahedron, exact symbolic value L³/6')
