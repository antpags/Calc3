#!/usr/bin/env python3
"""Independent per-instance mathematical oracle for all alpha archetypes.

The producer is TypeScript. This verifier uses Python + SymPy for algebraic
identities/analytic integrals and for independently checking each numeric value.
"""
import sys,json,math
import sympy as s
from collections import Counter
from fractions import Fraction

x,y,z,t=s.symbols('x y z t',real=True)
R,A,B,L,H,C,K,Q=s.symbols('R A B L H C K Q',positive=True)
# Once-per-archetype symbolic integral/identity checks, independently derived.
assert s.integrate(A*x*(L-x),(x,0,L))==A*L**3/6
assert s.integrate(A*y-A*y*y/L,(y,0,L))==A*L**2/6
assert s.integrate(A*x*(L-x),(x,0,L))==A*L**3/6
assert s.integrate(A*(L-y),(y,0,L))==A*L**2/2
assert s.integrate(A*x,(x,0,H))+s.integrate(A*(2*H-x),(x,H,2*H))==A*H**2
assert s.integrate(2*A*t,(t,0,L))==A*L**2
assert s.simplify(s.sqrt((3*A*s.sin(t))**2+(3*A*s.cos(t))**2+(4*A)**2))==5*A
assert s.simplify(s.diff((R*(t-s.sin(t))),t)**2+s.diff(R*(1-s.cos(t)),t)**2-4*R*R*s.sin(t/2)**2)==0
assert s.integrate(2*R*s.sin(t/2),(t,0,2*s.pi))==8*R
counts=Counter();total=0

def num(p,k):
    a=p['parameters'][k]
    assert isinstance(a,(int,float)) and math.isfinite(a),(p['id'],k,a)
    return a

def eq(got,want,problem):
    assert got==want,(problem['id'],problem['seed'],got,want)

for line in open(sys.argv[1],encoding='utf8'):
    p=json.loads(line); d=p['parameters'];key=d['archetype']; counts[(p['id'],key)]+=1;total+=1
    v=lambda n:num(p,n)
    if key=='segment':
        pt=list(map(int,d['p'].split(',')));delta=list(map(int,d['v'].split(',')));q=list(map(int,d['q'].split(',')))
        eq([pt[i]+delta[i] for i in range(3)],q,p);assert any(delta)
        eq(s.Matrix(q)-s.Matrix(pt),s.Matrix(delta),p)
    elif key=='point-normal-plane':
        pt=list(map(int,d['p'].split(','))); n=list(map(int,d['n'].split(',')))
        eq(sum(a*b for a,b in zip(pt,n)),v('c'),p); assert any(n)
    elif key=='three-point-plane':
        pt=list(map(int,d['p'].split(',')));a,b,c=v('a'),v('b'),v('c');n=list(map(int,d['n'].split(',')))
        eq(n,[0,-c,b],p);assert a*b!=0
        assert s.Matrix([a,0,0]).cross(s.Matrix([0,b,c]))==a*s.Matrix(n)
        for X in [pt,[pt[0]+a,pt[1],pt[2]],[pt[0],pt[1]+b,pt[2]+c]]:
            eq(sum(u*w for u,w in zip(n,X)),v('k'),p)
    elif key=='intersecting-planes':
        eq(v('sum'),v('a')+v('b'),p);eq(v('difference'),v('a')-v('b'),p)
        assert s.solve([x+y-v('sum'),x-y-v('difference')],[x,y])=={x:v('a'),y:v('b')}
    elif key=='point-plane-distance':
        eq(abs(v('z0')-v('b')),v('distance'),p);assert v('distance')>0
    elif key=='linear-space-curve':
        eq(v('speed'),math.isqrt((3*v('k'))**2+(4*v('k'))**2),p)
        eq(v('length'),v('speed')*v('L'),p)
    elif key=='helix':
        eq(v('speed'),5*v('k'),p);eq(v('piCoefficient'),10*v('k')*v('turns'),p)
        assert v('k')>0 and v('turns')>0
    elif key=='circular-arc':
        eq(Fraction(v('piNumerator'),v('piDenominator')),Fraction(v('R')*v('quarters'),2),p)
        assert 1<=v('quarters')<=3
    elif key=='nonconstant-polynomial-speed':
        eq(v('length'),v('a')*v('T')**2,p)
        assert s.integrate(2*v('a')*t,(t,0,v('T')))==v('length')
    elif key=='cycloid':
        eq(v('length'),8*v('R'),p);assert v('R')>0
    elif key in ['strict-minimum','strict-maximum','saddle','degenerate-quartic']:
        a,b,h,k=v('a'),v('b'),v('h'),v('k');
        if key=='strict-minimum':ff=a*(x-h)**2+b*(y-k)**2+v('c'); expected=4*a*b
        elif key=='strict-maximum':ff=-a*(x-h)**2-b*(y-k)**2+v('c');expected=4*a*b
        elif key=='saddle':ff=a*(x-h)**2-b*(y-k)**2;expected=-4*a*b
        else:ff=a*(x-h)**4+b*(y-k)**4;expected=0
        assert s.diff(ff,x).subs({x:h,y:k})==0
        assert s.diff(ff,y).subs({x:h,y:k})==0
        D=s.diff(ff,x,2).subs({x:h,y:k})*s.diff(ff,y,2).subs({x:h,y:k})-s.diff(ff,x,y).subs({x:h,y:k})**2
        eq(D,expected,p);eq(v('D'),expected,p)
        if key in ('strict-minimum','strict-maximum'):eq(ff.subs({x:h,y:k}),v('c'),p)
        if key=='degenerate-quartic':assert ff.subs({x:h+1,y:k})>ff.subs({x:h,y:k})
    elif key=='absolute-rectangle':
        a,b,xx,yy,c=v('a'),v('b'),v('L'),v('H'),v('c')
        corners=[a*i+b*j+c for i in (0,xx) for j in (0,yy)]
        eq(min(corners),v('min'),p);eq(max(corners),v('max'),p)
        assert a>0 and b>0 and xx>0 and yy>0
    elif key=='type-I-parabolic-area':
        eq(Fraction(v('numerator'),v('denominator')),Fraction(v('c')*v('L')**3,6),p)
        assert v('c')>0 and v('L')>0
    elif key=='type-II-curved-area':
        eq(Fraction(v('numerator'),v('denominator')),Fraction(v('c')*v('L')**2,6),p)
        assert v('c')>0 and v('L')>0
    elif key=='triangle-moment':
        eq(Fraction(v('numerator'),v('denominator')),Fraction(v('k')*v('L')**3,6),p)
    elif key=='reverse-triangle':
        eq(Fraction(v('numerator'),v('denominator')),Fraction(v('c')*v('L')**2,2),p)
    elif key=='split-piecewise':
        eq(v('L'),2*v('h'),p)
        eq(Fraction(v('numerator'),v('denominator')),Fraction(v('c')*v('h')**2,1),p)
    elif key=='mixed-quadratic-potential':
        a,b,c,xx,yy=v('a'),v('b'),v('c'),v('X'),v('Y');phi=a*x*x+b*x*y+c*y*y
        eq(s.diff(phi,x).subs({x:xx,y:yy}),2*a*xx+b*yy,p)
        eq(s.diff(phi,y).subs({x:xx,y:yy}),b*xx+2*c*yy,p)
        eq(phi.subs({x:xx,y:yy})-phi.subs({x:0,y:0}),v('work'),p)
    elif key=='cubic-potential':
        a,b,xx,yy=v('a'),v('b'),v('X'),v('Y');phi=a*x**3+b*y**2
        eq(s.diff(phi,x).subs(x,xx),3*a*xx*xx,p)
        eq(s.diff(phi,y).subs(y,yy),2*b*yy,p)
        eq(phi.subs({x:xx,y:yy})-phi.subs({x:0,y:0}),v('work'),p)
    elif key=='exponential-potential':
        k,b,yy=v('k'),v('b'),v('Y');phi=s.exp(x)+b*y**2
        assert s.diff(phi,x)==s.exp(x) and s.diff(phi,y)==2*b*y
        eq(s.simplify(phi.subs({x:s.log(k),y:yy})-phi.subs({x:0,y:0})),v('work'),p)
    elif key=='nonconservative-curl':
        k=v('k');P=-k*y;QQ=k*x
        eq(s.diff(QQ,x)-s.diff(P,y),v('curl'),p);assert v('curl')!=0
    elif key=='punctured-plane-topology':
        k=v('k');rr=v('R');P=-k*y/(x*x+y*y);QQ=k*x/(x*x+y*y)
        assert s.simplify(s.diff(QQ,x)-s.diff(P,y))==0
        integrand=s.simplify((P*(-rr*s.sin(t))+QQ*(rr*s.cos(t))).subs({x:rr*s.cos(t),y:rr*s.sin(t)}))
        eq(integrand,k,p)
        eq(v('piCoefficient'),2*k,p);assert rr>0
    else:raise AssertionError('missing independent verifier: '+key)
assert total==5000,total
assert len(counts)==25,len(counts)
assert all(n>0 for n in counts.values())
print(f'PASS independent Python/SymPy checks: {total} instances, all {len(counts)} archetypes; exact identities, gradients, extrema, domains, bounds and circulation.')
