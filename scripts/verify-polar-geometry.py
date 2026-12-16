"""Independent geometric checks on the formulae used by the three polar SVG explorers."""
import math

def shoelace(points):
    return abs(sum(x*y2-x2*y for (x,y),(x2,y2) in zip(points,points[1:]+points[:1])))/2

def region_points(inner,outer,start,end,count=2400):
    return ([(outer*math.cos(start+(end-start)*i/count),outer*math.sin(start+(end-start)*i/count)) for i in range(count+1)]
        +[(inner*math.cos(end-(end-start)*i/count),inner*math.sin(end-(end-start)*i/count)) for i in range(count+1)])

for lo,hi,a,b in [(0,3,0,2*math.pi),(1,3,math.pi/6,math.pi/2),(1.25,3,-math.pi/3,math.pi),(0,4,0,math.pi)]:
    measured=shoelace(region_points(lo,hi,a,b))
    expected=(hi*hi-lo*lo)*(b-a)/2
    assert abs(measured-expected)<.001,(measured,expected)
    print('PASS Polar Region Explorer polygon area and sweep',lo,hi,a,b)

for rad,dr,dt in [(.25,.1,5),(1.5,.5,20),(3,.75,60)]:
    angle=math.radians(dt)
    exact=.5*((rad+dr)**2-rad**2)*angle
    first=rad*dr*angle
    correction=.5*dr**2*angle
    assert math.isclose(exact,first+correction,abs_tol=1e-12)
    assert 0<first<=exact
    print('PASS Polar Area Element exact, first-order and correction',rad,dr,dt)

# Cartesian converter shapes: area checks against their Cartesian forms.
for R,inner in [(1,.25),(2,.75),(4,1.5)]:
    disk=shoelace(region_points(0,R,0,2*math.pi))
    annulus=shoelace(region_points(inner,R,0,2*math.pi))
    half=shoelace(region_points(0,R,0,math.pi))
    offset=[(R*max(0,math.cos(t))*math.cos(t),R*max(0,math.cos(t))*math.sin(t)) for t in (-math.pi/2+i*math.pi/2400 for i in range(2401))]
    assert abs(disk-math.pi*R**2)<.001
    assert abs(annulus-math.pi*(R**2-inner**2))<.001
    assert abs(half-math.pi*R**2/2)<.001
    assert abs(shoelace(offset)-math.pi*R**2/4)<.001
    print('PASS Cartesian-to-Polar Converter disk, annulus, upper half, offset circle',R)
