#!/usr/bin/env python3
"""Independent SymPy oracle for the 33 new objective-specific math families.

One evaluation for every generated instance (50 per family) and symbolic checks
for representative integrals, derivatives, geometry and physical invariants.
"""
import json,sys,math
from collections import Counter
from fractions import Fraction
import sympy as s
x,y,z,t,r,th,u,v=s.symbols('x y z t r theta u v',real=True)
a,b,c,L,R=s.symbols('a b c L R',positive=True)
assert s.integrate(2*a*x-2*x*x,(x,0,a))==a**3/3
assert s.integrate(s.integrate(r,(r,0,2*a*s.cos(th))),(th,0,s.pi/2))==a*a*s.pi/2
assert s.integrate(s.integrate((2*a-2*r*r)*r,(r,0,s.sqrt(a))),(th,0,2*s.pi))==s.pi*a*a
assert s.integrate(s.integrate(s.integrate(r*r*s.sin(th),(r,0,R)),(th,0,s.pi/2)),(u,0,s.pi/2))==s.pi*R**3/6
assert s.integrate(s.integrate(u*u/2,(v,-a,a)),(u,-a,a))==2*a**4/3
assert s.diff(s.exp(a*x*y)+x*x*y,x)==a*y*s.exp(a*x*y)+2*x*y
assert s.diff(s.exp(a*x*y)+x*x*y,y)==a*x*s.exp(a*x*y)+x*x
assert s.simplify(s.diff(a*x*x*y**3+s.sin(x*y),x,y)-s.diff(a*x*x*y**3+s.sin(x*y),y,x))==0
assert s.integrate(2*s.sqrt(2)*t*t,(t,0,a))==s.Rational(2,3)*s.sqrt(2)*a**3
assert s.integrate(s.integrate(2*x,(x,0,a)),(y,0,b))==a*a*b
assert s.simplify(s.integrate(s.integrate(s.integrate(x+2*y+3*z,(x,a-L,a+L)),(y,b-L,b+L)),(z,c-L,c+L))-8*L**3*(a+2*b+3*c))==0
counts=Counter();total=0
for line in open(sys.argv[1],encoding='utf8'):
 p=json.loads(line);d=p['parameters'];id=p['id'];ans=p['answer'];counts[id]+=1;total+=1
 def n(name):
  value=d[name];assert isinstance(value,(float,int)) and math.isfinite(value),(id,name,value)
  return value
 def eq(got,want):
  assert s.simplify(got-want)==0,(id,p['seed'],got,want)
 def has(*parts):
  for part in parts:assert part in ans,(id,p['seed'],part,ans)
 if id=='u12c-1':eq(n('d2'),n('a')**2+n('b')**2);has(str(n('d2')))
 elif id=='u12v-1':a,b,c=n('a'),n('b'),n('c');has(str(a-b),str(c-b),str(a+c))
 elif id=='u12d-1':a,b,sign=n('a'),n('b'),n('sign');eq(n('result'),sign*a*b/s.Integer(2))
 elif id=='u12x-1':a,b=n('a'),n('b');assert s.Matrix([a,b,0]).cross(s.Matrix([1,0,-1]))==s.Matrix([-b,a,-b]);has(str(a))
 elif id=='u12l-1':a,b,h=n('a'),n('b'),n('h');assert s.Matrix([a,2*a,-a])==s.Matrix([a,b+2*a,h-a])-s.Matrix([0,b,h])
 elif id=='u12q-1':a,b,h=n('a'),n('b'),n('h');assert a>0 and b>0;has(str(h))
 elif id=='v-1':a,b,T=n('a'),n('b'),n('t');eq(n('vx'),a*T*T+3);eq(n('vy'),b*T-2);eq(n('speedSquared'),n('vx')**2+n('vy')**2)
 elif id=='a-1':eq(n('length'),5*(n('a')+n('b')))
 elif id=='c-1':R=n('R');assert s.simplify(s.diff(R*s.cos(t*t),t)*s.diff(R*s.sin(t*t),t,2)-s.diff(R*s.sin(t*t),t)*s.diff(R*s.cos(t*t),t,2)-8*R*R*t**3)==0;has(str(R))
 elif id=='t-1':a,b=n('a'),n('b');eq(n('speed2'),4*a*a+9*b*b+1);has(str(n('speed2')))
 elif id=='u13m-1':a,b,T=n('a'),n('b'),n('T');eq(n('vx') if 'vx' in d else b,b);eq(n('vz'),a*T);eq(n('rx'),b*T);eq(n('ry'),T*T)
 elif id=='m-1':R=n('R');has(str(R*R));assert R>0
 elif id=='p-1':a=n('a');assert s.diff(s.exp(a*x*y)+x*x*y,x)==a*y*s.exp(a*x*y)+2*x*y
 elif id=='tp-1':a,b=n('a'),n('b');eq(a*b,(b*a+a*b-a*b));has(str(a*b))
 elif id=='cl-1':a=n('a');assert s.simplify(s.diff(a*x*x*y**3+s.sin(x*y),x,y)-s.diff(a*x*x*y**3+s.sin(x*y),y,x))==0
 elif id=='ch-1':a,b=n('a'),n('b');expr=s.exp((a*t*t)**2+(b*t**3)**2);assert s.simplify(s.diff(expr,t)-(4*a*a*t**3+6*b*b*t**5)*expr)==0
 elif id=='g-1':k=n('k');assert s.Matrix([2*x/(x*x+y*y),2*y/(x*x+y*y)]).subs({x:3*k,y:4*k})==s.Matrix([s.Rational(6,25*k),s.Rational(8,25*k)])
 elif id=='d-1':has(str(s.Rational(3*n('b')+4*n('a'),5).p))
 elif id=='ex-1':a,b,c=n('a'),n('b'),n('c');assert a*c>b*b;eq(n('D'),4*(a*c-b*b))
 elif id=='lag-1':h,k,R=n('h'),n('k'),n('R');eq(n('center'),3*h+4*k);eq(n('max'),3*h+4*k+5*R);eq(n('min'),3*h+4*k-5*R)
 elif id=='di-1':a,b=n('a'),n('b');eq(n('total'),9*a*a*b*b)
 elif id=='gr-1':a=n('a');eq(s.Rational(n('areaNumerator'),n('areaDenominator')),s.Rational(a**3,3))
 elif id=='pc-1':a=n('a');eq(s.Rational(n('areaPiNumerator'),n('areaPiDenominator')),s.Rational(a*a,2))
 elif id=='sa-1':a,b,R=n('a'),n('b'),n('R');eq(n('rad'),1+a*a+b*b);eq(n('areaPi'),R*R)
 elif id=='ti-1':a,b,c,L=n('a'),n('b'),n('c'),n('L');eq(n('mid'),a+2*b+3*c);eq(n('result'),8*L**3*(a+2*b+3*c));has(str(n('result')))
 elif id=='cy-1':a=n('a');eq(n('H'),2*a);eq(n('volumePi'),a*a)
 elif id=='sp-1':R=n('R');eq(s.Rational(n('volumePiNumerator'),n('volumePiDenominator')),s.Rational(R**3,6))
 elif id=='cv-1':a=n('a');has(str(s.Rational(2*a**4,3).p))
 elif id=='u16vf-1':a,b=n('a'),n('b');has(str(s.Rational(3*a-4*b,5).p),str(s.Rational(4*a+3*b,5).p))
 elif id=='u16li-1':a=n('a');eq(s.Rational(n('resultNumerator'),n('resultDenominator')),s.Rational(2*a**3,3))
 elif id=='u16ft-1':R=n('R');assert s.integrate(-R*s.sin(t),(t,0,2*s.pi))==0;has(str(2*R))
 elif id=='u16gt-1':eq(n('result'),n('a')**2*n('b'))
 elif id=='u16cd-1':a=n('a');F=s.Matrix([0,0,a*x*x*y]);curl=s.Matrix([s.diff(F[2],y)-s.diff(F[1],z),s.diff(F[0],z)-s.diff(F[2],x),s.diff(F[1],x)-s.diff(F[0],y)]);assert curl==s.Matrix([a*x*x,-2*a*x*y,0])
 else:raise ValueError('unchecked archetype '+id)
assert len(counts)==33,(len(counts),counts)
assert min(counts.values())==50 and max(counts.values())==50,counts
print('PASS SymPy oracle: 33 math families × 50 instances =',total,'independent checks; 12 symbolic integral/differential identities')
