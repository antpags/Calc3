"""Independent symbolic/numeric audits for the original Section 15.3 examples and geometry."""
import sympy as s
r,t=s.symbols('r t', real=True, nonnegative=True)
pi=s.pi
cases=[
    ('disk weighted', s.integrate((2+r**2)*r,(r,0,3),(t,0,2*pi)),117*pi/2),
    ('annular sector', s.integrate(2*r,(r,1,3),(t,pi/6,pi/2)),8*pi/3),
    ('Cartesian semicircle',s.integrate(r**3,(r,0,2),(t,0,pi)),4*pi),
    ('higher radial power',s.integrate(r**5,(r,0,2),(t,0,2*pi)),64*pi/3),
    ('offset circle',s.integrate(r,(r,0,4*s.cos(t)),(t,-pi/2,pi/2)),4*pi),
    ('signed symmetry',s.integrate(r**3*s.sin(t)*s.cos(t),(r,0,5),(t,0,2*pi)),0),
    ('paraboloid volume',s.integrate((9-r**2)*r,(r,0,3),(t,0,2*pi)),81*pi/2),
    ('average radius square', s.integrate(r**3,(r,0,3),(t,0,2*pi))/(9*pi),s.Rational(9,2)),
    ('polar cell exact-minus-first-order',s.expand(s.Rational(1,2)*((r+s.Symbol('dr'))**2-r**2)*s.Symbol('dt')-r*s.Symbol('dr')*s.Symbol('dt')),s.Symbol('dr')**2*s.Symbol('dt')/2),
]
for name,got,expected in cases:
    assert s.simplify(got-expected)==0,(name,got,expected)
    print('PASS',name)
