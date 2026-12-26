"""Verify the seventh term of OEIS A189243. Python 3, no dependencies.

The real solver supplies guesses only. Integer checks give the rounded
coordinates and exclude crossings. Every remaining crossing is checked
with an exact rational solution. See seven.md for the counting argument.
"""
from collections import Counter
from fractions import Fraction
from itertools import product

N, M, G = 7, 2**50, 2**16

def histories(boxes, top, right, x):
    i = len(boxes)
    if i == N:
        yield boxes, x
        return
    for horizontal, stack in [(True, top), (False, right)]:
        a = int(horizontal)
        b = boxes.copy()
        lower = 0
        for k, j in enumerate(stack, 1):
            lower = max(lower, x[b[j][a]])
            row = list(b[j])
            row[2 + a] = i + 1
            b[j] = tuple(row)
            new = (row[0], i+1, 1, 1) if horizontal else (i+1, row[1], 1, 1)
            t = [i] + (top[k:] if horizontal else top)
            r = [i] + (right if horizontal else right[k:])
            yield from histories(b+[new], t, r, x+[(1+lower)/2])

def guess(b, x):
    # Damped Newton on the first six area equations.
    x = list(x)
    for step in range(60):
        rows, limit = [], 1.
        for l,d,r,u in b[:-1]:
            w,h = x[r]-x[l], x[u]-x[d]
            row = [0.]*(N+2)
            for j,v in ((r,h),(l,-h),(u,w),(d,-w)):
                if j >= 2:
                    row[j] += v
            row[-1] = 1/N - w*h
            rows.append(row)
        if max(abs(row[-1]) for row in rows) < 1e-15:
            return x
        for j in range(2, N+1):
            p = max(range(j-2, N-1), key=lambda k: abs(rows[k][j]))
            rows[p], rows[j-2] = rows[j-2], rows[p]
            pivot = rows[j-2]
            for k,row in enumerate(rows):
                if k != j-2:
                    t = row[j]/pivot[j]
                    for q in range(j, N+2):
                        row[q] -= t*pivot[q]
        dx = [0., 0.] + [row[-1]/row[j] for j,row in enumerate(rows, 2)]
        for l,d,r,u in b:
            for i,j in [(l,r), (d,u)]:
                if dx[i] > dx[j]:
                    limit = min(limit, .7*(x[j]-x[i])/(dx[i]-dx[j]))
        x = [v+limit*d for v,d in zip(x,dx)]
    raise ArithmeticError('no converged guess')

def certify(b, x):
    z = [round(t*M) for t in x]
    assert z[0:2] == [0,M] and min(z) >= 0 and max(z) <= M
    pts = [tuple(z[i] for i in box) for box in b]
    assert all(l<r and d<u for l,d,r,u in pts)
    err = max(abs(N*(r-l)*(u-d)-M*M) for l,d,r,u in pts)
    assert 4*N*err < M*M
    radius = (12*err + M-1)//M  # 4 sqrt(7) < 12, measured in grid units
    assert all(abs((v*G % M) - M//2) > radius*G for v in z)
    key = tuple(sorted(tuple((v*G+M//2)//M for v in rect) for rect in pts))
    if all(max(abs(l-r), abs(d-u))>2*radius
           for l,d,_,_ in pts for _,_,r,u in pts):
        return key, 0
    y = [Fraction(v,M).limit_denominator(10000) for v in z]
    t = [tuple(y[i] for i in box) for box in b]
    assert y[:2]==[0,1] and all(l<r and d<u and N*(r-l)*(u-d)==1 for l,d,r,u in t)
    return key, len({(l,d) for l,d,r,u in t} & {(r,u) for l,d,r,u in t})

def images(key, square):
    for s,h,v in product(range(1+square), range(2), range(2)):
        rows = []
        for l,d,r,u in key:
            if s: l,d,r,u = d,l,u,r
            if h: l,r = G-r,G-l
            if v: d,u = G-u,G-d
            rows.append((l,d,r,u))
        yield tuple(sorted(rows))

def main():
    if not __debug__: raise RuntimeError('Run this check without -O.')
    records, multiplicities, types = Counter(), Counter(), {}
    for b,x in histories([(0,0,1,1)], [0], [0], [0.,1.]):
        key,c = certify(b, guess(b,x))
        records[c] += 1
        multiplicities[key] += 1
        assert types.setdefault(key,c) == c
    assert all(multiplicities[k] == 2**c for k,c in types.items())
    print('Insertion records:',sum(records.values()),dict(sorted(records.items())))
    print('Dissections:',len(types),dict(sorted(Counter(types.values()).items())))
    for square in [False, True]:
        reps = {}
        for key in types:
            orbit = set(images(key,square))
            assert all(v in types and types[v]==types[key] for v in orbit)
            reps[min(orbit)] = len(orbit)
        print('D4' if square else 'D2',len(reps),dict(sorted(Counter(reps.values()).items())))

if __name__=='__main__':
    main()
