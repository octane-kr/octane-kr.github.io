# Cutting a hexagon into at most three darts

This is an earlier AI-generated argument from *Which polygons can be cut into concave quadrilaterals?* The proof in the main article does not use this result.

A polygon here is simple and has no straight angles. A reflex vertex has interior angle greater than `pi`. A *dart* is a quadrilateral with one reflex vertex, called its *tail*. A Steiner vertex is an added vertex. The kernel of a polygon consists of the points from which every point of the polygon is visible by a straight segment in the closed polygon. We use `orient(a,b,c)=det(b-a,c-a)`, twice the signed area.

## Statement

> **Hexagon theorem (H6).**  Every simple hexagon with exactly two reflex
> vertices has a dart quadrangulation with no boundary Steiner vertex and at
> most one interior Steiner vertex.

First try the three diagonals joining opposite vertices. If none yields two darts, we construct an interior point `z` and join it to three alternating boundary vertices. The three resulting faces are darts.

All polygons and faces are oriented counterclockwise.  Write

```text
[a b c] = orient(a,b,c).
```

For a quadrilateral `(a,b,c,z)` its four signed turns, starting at `a`, are

```text
[a b z],  [a b c],  [b c z],  [a c z].                 (1)
```

Thus the quadrilateral is a dart exactly when these four quantities are
nonzero and exactly one is negative.  Formula (1), together with the location
of `z`, will be used repeatedly below.

We will also use the following certificate, which separates all later
planarity questions from the coordinate constructions.

> **Alternating-star certificate.**  Suppose the three cycles of an even or
> odd alternating star have four nonzero turns each and exactly one negative
> turn each.  Then they are three simple counterclockwise darts, their
> interiors are disjoint, they lie in the hexagon, and they cover it.

For the first assertion, classify four points in general position.  If they
are in convex position, a cyclic order has either four equal turn signs or,
in a crossed order, two signs of each kind.  If one point is inside the
triangle of the other three, every four-cycle is simple and concave. Its
counterclockwise orders have one negative turn and its clockwise orders have
three.  Thus one negative certifies a simple counterclockwise dart.

For the global assertion, orient the three certified dart boundaries as
listed.  Their oriented one-chains sum to the boundary of the hexagon,
because every spoke occurs twice with opposite orientations.  Winding numbers
therefore give, away from the finitely many edges,

```text
1_P = 1_F0 + 1_F2 + 1_F4
```

(and the identical formula for the odd star).  Every term on the right is a
`0/1` indicator of a simple counterclockwise polygon.  Hence no face can lie
outside `P`, no two interiors can overlap, and the faces cover `P`.  A generic
choice inside any open feasible set avoids tangential contacts. A transverse
spoke crossing would create an overlap and is therefore impossible.  This
proves the certificate.

## 1. Two elementary lemmas

### 1.1 A principal diagonal either solves the problem or produces a kernel vertex

A **principal diagonal** of a hexagon `v0,...,v5` is one of
`v0v3`, `v1v4`, `v2v5`.  A diagonal is called **proper** if its relative
interior is contained in the interior of the polygon and it enters the open
interior-angle cone at both endpoints.  Suppose a principal diagonal is
proper.  It divides the hexagon into two simple, possibly weak
quadrilaterals.  At an endpoint lying at a reflex polygon vertex the diagonal may be
opposite an incident edge, producing a flat corner in one side.  A weak
quadrilateral with a flat corner cannot also have a reflex corner, since its
four interior angles sum to `2*pi`.  Hence each side is either a strict dart
or a (strict or weak) convex quadrilateral.

If both quadrilaterals are strict darts, they are the desired two darts.
Otherwise at least one is weakly convex.  A weakly convex quadrilateral has
every vertex in its visibility kernel.  A dart has both its tail and the
vertex opposite its tail
in its kernel. Every boundary edge of a dart has one of those two
vertices as an endpoint.  Consequently one endpoint `g` of the common
principal diagonal belongs to the kernels of both quadrilaterals. Choose the
appropriate endpoint for a dart side, while a weakly convex side accepts either
endpoint.  Every point of the hexagon lies in one of the two quadrilaterals, so
`g` sees the whole hexagon.  Hence `g` is a polygon vertex in the kernel of the
hexagon.

We will use the following result, proved in Section 3.

> **Kernel-vertex lemma.**  A simple hexagon with exactly two reflex vertices
> and with a boundary vertex in its kernel has a dart quadrangulation using one
> interior Steiner vertex.

It follows that every hexagon having a proper principal diagonal satisfies
H6.

### 1.2 If no principal diagonal is proper

Take an ordinary triangulation, whose diagonals are proper.  If no principal
diagonal is proper, all three diagonals of the triangulation are short
diagonals.  Three noncrossing short diagonals must cut off three pairwise nonadjacent ear tips. Thus up to reversing parity they are

```text
AC, CE, EA
```

for a cyclic labeling

```text
P = (A,b,C,d,E,f).
```

Thus the triangulation consists of the central triangle `ACE` and the three
ear triangles `AbC`, `CdE`, `EfA`.  The ear tips `b,d,f` are convex.  The two
reflex vertices therefore lie among `A,C,E`. Relabel cyclically so that `A,C`
are reflex and `E` is convex.

Consider the possibly weak simple quadrilateral `(A,C,d,E)`, which is the
union of the central triangle and the ear at `d`.  If it is strict and
convex, its other diagonal `Ad` is a proper principal diagonal of `P`,
contrary to the hypothesis.  Thus it is either a strict dart, necessarily
with tail `C`, or it has a flat corner and is weakly convex.  Here `A` has the
strict central-triangle angle, `d` is an ear tip, and the central diagonals at
the convex original vertex `E` lie inside its angle, so `C` is the only
possible reflex corner.  In the
strict-dart case,

```text
[C d A] < 0.                                            (2)
```

Similarly `(C,E,f,A)` is either weakly convex or a strict dart with tail `A`. In the latter case,

```text
[f A C] < 0.                                            (3)
```

Choose `s` in the relative interior of `AC`, and move it a sufficiently small
distance into the ear triangle `AbC`. Call the resulting point `z`.  Join `z`
to `A,C,E`.  The three faces are

```text
(A,b,C,z), (C,d,E,z), (E,f,A,z).
```

If both quadrilaterals just considered are strict darts, continue as follows.
The first face is a dart with tail `z`, because `z` lies just inside triangle
`AbC`.  At `z=s`, the first turn of `(C,d,E,z)` has the sign

```text
[C d s] = lambda [C d A] < 0
```

for some `lambda>0`, while its other three turns are positive. This follows
from the dart `(A,C,d,E)` and the central triangle.  These signs persist under
the small move from `s` to `z`, so this face is a dart with tail `C`.  Equation
(3) gives the symmetric conclusion for `(E,f,A,z)`, whose tail is `A`.

The alternating-star certificate now proves that these three darts form the
required subdivision.  This proves H6 when no principal diagonal is proper.

It remains to justify the weak possibility suppressed in the preceding
paragraph.  If `(A,C,d,E)` is weakly convex, `A` belongs to its kernel.  It
also belongs to the kernel of `(C,E,f,A)`, since that quadrilateral is either
weakly convex, or a strict dart whose tail is `A`.  Finally `A` sees the ear
triangle `AbC`.  These three regions cover `P`, so `A` is a kernel vertex of
`P` and the kernel-vertex lemma applies.  If `(C,E,f,A)` is weakly convex,
the symmetric argument makes `C` a kernel vertex.  Thus all weak
subquadrilateral cases also reduce to Section 3.

It remains to prove the kernel-vertex lemma.

## 2. Setup for the kernel-vertex lemma

Let

```text
P=(v0,v1,v2,v3,v4,v5)
```

and suppose `v0` belongs to the kernel. Write

```text
hi(z) = [vi v(i+1) z]
```

with indices modulo six.  Kernel membership says `hi(v0)>=0` for every `i`.
In particular,

```text
[v0 v1 v2] = h1(v0) > 0,
[v4 v5 v0] = h4(v0) > 0,
```

so `v1` and `v5` are convex.  The two reflex positions are therefore one of

```text
{0,2}, {0,3}, {0,4}, {2,3}, {2,4}, {3,4}.              (4)
```

There are two alternating degree-three stars.  The even star has faces

```text
Ei=(vi,v(i+1),v(i+2),z),  i=0,2,4,
```

and the odd star has the analogous faces for `i=1,3,5`.  In each construction
below we certify the four turn signs of all three faces.  The
alternating-star certificate then supplies simplicity, planarity, and
coverage.

We also use the following radial-order fact.  If a boundary vertex
`v0` belongs to the kernel, every ray from `v0` meets the polygon in an
interval.  The boundary chain from `v1` to `v5` is therefore a weak polar
graph about `v0`.  Consequently the ray angles can be lifted in boundary
order, every successive angular increment lies in `[0,pi]`, and their total
span is the interior angle at `v0`.  Equality in a successive increment means
that `v0,vi,v(i+1)` are collinear. The order of their radial distances is then
fixed by the reflex/convex turn at the adjacent original vertex.

The six cases in (4) are treated next.  Reflection of the cyclic order exchanges
`{0,2}` with `{0,4}` and `{2,3}` with `{3,4}`, so only four constructions are
needed.

## 3. Proof of the kernel-vertex lemma

### 3.1 Reflex set `{2,4}`

Here `v0` is convex.  Translate it to the origin and lift the ray angles as

```text
theta1=0 < theta2 <= theta3 <= theta4 < theta5 < pi.
```

Only `theta2=theta3` or `theta3=theta4` can be an equality.  If the first
equality occurs, reflexness of `v2` forces `v3` to be farther from `v0` than
`v2`. If the second occurs, reflexness of `v4` forces `v4` to be nearer to
`v0` than `v3`.  Both equalities cannot occur, because the angle at `v3`
would then be flat.  Choose a direction `delta` satisfying

```text
(theta2 if theta2=theta3 else 0)
    < delta <
(theta4 if theta3=theta4 else theta5).                  (5)
```

The interval is nonempty.  Take `z` sufficiently close to `v0` in this
direction and use the odd star.  Condition (5) makes a boundary-edge turn
strictly positive when its limiting value at `v0` is zero.

In the limiting cycle `(v1,v2,v3,v0)` the only negative turn is at `v2`.  All its other turns are positive
except that the boundary-edge turn at `v3` can be zero, precisely in the first
equality case of (5).  The direction choice makes that turn positive at `z`.
The symmetric statement holds for `(v3,v4,v5,v0)`, with tail `v4`. The second
equality case of (5) is handled in the same way.  Finally
`(v5,v0,v1,z)` has positive turns at `v5,v0,v1` and a negative turn at `z`, because at the limit

```text
[v5 v1 v0] = -[v5 v0 v1] < 0.
```

Even in the equality cases the two chord turns
`[v1 v3 v0]` and `[v3 v5 v0]` are positive, since
`0=theta1<theta3<theta5<pi`.

Thus the odd faces have tails `(v2,v4,z)`, or tail-position pattern
`(1,1,3)`.

### 3.2 Reflex set `{0,3}`

Translate `v0` to the origin.  Lift the polar angles of the rays from `v0` to
the other vertices so that

```text
theta1=0 <= theta2 <= theta3 <= theta4 <= theta5 < 2*pi.
```

The inequalities are strict except when `v0` is collinear with a nonincident
edge.  Adjacent fan sectors have width at most `pi`.  Since `v0` is reflex,

```text
theta5 > pi.                                            (6)
```

The reflex turn at `v3` and the weak radial order give

```text
[v0 v2 v4] > 0,
theta4-theta2 < pi.                                     (7)
```

Indeed, with the origin at `v0`, the identity
`[v0 v2 v4] = [v0 v2 v3] + [v0 v3 v4] - [v2 v3 v4]`
has two nonnegative terms and a strictly positive final contribution. Since `0 <= theta4-theta2 < 2*pi`, the positive determinant puts this angle strictly between zero and `pi`.

First suppose `h2(v0)>0`.  Choose a direction angle `delta` in

```text
max(pi, theta4, theta5-pi)
    < delta <
min(theta5, theta2+pi).                                 (8)
```

This interval is nonempty.  Indeed each of the three lower endpoints is less
than both upper endpoints, using (6), (7), `theta4<theta5`, and
`theta5<2*pi`.

Put `z=epsilon*d`, where `d` has direction `delta` and `epsilon>0` is
sufficiently small.  It lies in the local sector between the rays to `v4`
and `v5`.  Use the even star.  In `E0`, (8) gives

```text
[v0 v1 z] < 0,  [v0 v2 z] > 0,
```

while the other two turns are positive, so the tail is `v0`.  In `E2`, the
tail is `v3`. Its two boundary-edge turns are positive for small `epsilon`,
and its chord turn tends to `[v2 v4 v0]=[v0 v2 v4]>0`.  If `h3(v0)=0`, then
`v3,v4` lie on the same ray and reflexness of `v3` forces the edge `v3v4` to
point outward. The inequality `delta>theta4` makes this boundary-edge turn strictly positive.
Finally, (8) gives all three boundary turns of `E4` positive and

```text
[v4 v0 z] < 0,
```

so its tail is `z`.  The tail pattern is `(0,1,3)`.

It remains possible that `h2(v0)=0`.  Then `v2,v3` lie on the same ray, and
reflexness of `v3` forces `v3` to lie strictly between `v0` and `v2`.
Moreover `h3(v0)>0`, since otherwise (7) would fail.  Choose instead

```text
max(0, theta4-pi)
    < delta <
min(theta2, theta5-pi).                                 (9)
```

Again the interval is nonempty by (6), (7), and `theta4<theta5`.  With
`z=epsilon*d`, the even faces now have tail pattern `(3,1,2)`. The face `E0` has tail
`z`, `E2` has tail `v3` (the inward radial edge `v2v3` has positive turn
toward directions in (9)), and `E4` has tail `v0`.  Each assertion follows
immediately from (1) and the inequalities in (9).  This also covers the
nonconsecutive-collinearity degeneracy.

### 3.3 Reflex set `{2,3}`

Apply an orientation-preserving affine transformation with

```text
v2=(0,0), v1=(1,0), v3=(0,1).
```

The first kernel inequality gives `b>0`, while the second initially gives
`a>=0`, so

```text
v0=(-a,-b),  a>=0, b>0.
```

Write `v4=(c,d)`.  Reflexness of `v3` gives `c>0`.  The kernel inequality
`[v0 v3 v4]>=0` gives

```text
a(d-1) >= c(1+b),
```

and hence, strictly,

```text
ad > bc.                                                (10)
```

This also forces `a>0`, because `c>0`. Hence both `a,b` are strictly
positive as required in the crossing parameters below.

On the segment from `v0` to `v4`, write

```text
s(t)=(1-t)v0+t v4.
```

The supporting line of `v1v2` is crossed at

```text
t1=b/(b+d),
```

and the supporting line of `v2v3` is crossed at

```text
t2=a/(a+c).
```

Equation (10) says `t1<t2`.  Choose `t` strictly between them.  Then

```text
[v1 v2 s] < 0,  [v2 v3 s] > 0,  [v0 v2 v4]=ad-bc>0.     (11)
```

All other required turns are nonnegative on the open segment `v0v4`, and the
chord turns are strict.  In detail, radial order at the convex kernel vertex
gives `h0(v4)>=0`, while `h3(v0)>=0`. Linearity along `v0v4` gives the two
possibly zero boundary turns.  The turns involving `h4,h5` and
`[v0 v2 v4]` are strict.  Move `s` a sufficiently small distance toward
`v5`, into the triangle `(v0,v4,v5)`, obtaining `z`.  The strict original
turns `[v0 v1 v5]>0` and `[v3 v4 v5]>0` make either possible equality in
`h0,h3` strict.  This move also makes

```text
[v4 v0 z] < 0
```

while preserving the strict signs in (11).

Use the even star.  Its three sign rows and tails are

```text
E0  (+,+,-,+)  tail v2
E2  (+,-,+,+)  tail v3
E4  (+,+,+,-)  tail z
```

Thus the tail-position pattern is `(2,1,3)`, and the alternating-star
certificate supplies planarity.  The case `{3,4}` is the reflection of this
construction.

### 3.4 Reflex set `{0,2}`

Put

```text
q=[v3 v5 v0].
```

At `v0` the two chord signs not involving `q` are strict.  Indeed the area
identity

```text
[v0 v1 v2]+[v1 v3 v2]+[v3 v0 v2]=[v0 v1 v3]
```

has three positive or nonnegative terms, with the first two strict.  Hence
`[v1 v3 v0]=[v0 v1 v3]>0`. Reflexness at `v0` also gives
`[v5 v1 v0]>0`.

First suppose `q<=0`.  Translate `v0` to the origin and use the radial-order
lemma to lift the ray angles as

```text
theta1=0 <= theta2 <= theta3 <= theta4 <= theta5 < 2*pi.
```

Here `theta5>pi`, because `v0` is reflex.  Also `h3(v0)>0`.  For if
`v0,v3,v4` were collinear, simplicity would put `v3,v4` on the same ray.
When `v3v4` points outward, the turn at `v3` is nonpositive by
`h2(v0)>=0`. When it points inward, the turn at `v4` is negative by
`h4(v0)>0`.  Either conclusion contradicts the strict convexity of
`v3,v4`.

The strict original angle at `v4` implies `theta3<theta5`.  Since

```text
q=|v3| |v5| sin(theta5-theta3),
```

the inequality `q<=0` is equivalent to

```text
theta5-theta3 >= pi.                                  (12)
```

Choose a direction `delta` in the nonempty interval

```text
theta5-pi < delta < pi.                               (13)
```

If `h2(v0)=0`, simplicity forces `v2,v3` onto the same ray, and reflexness at
`v2` forces `v3` to be farther from `v0` than `v2`.  By (12)--(13),
`delta>theta3=theta2`, so this formerly zero boundary-edge turn becomes
positive.  All other nonincident boundary-edge turns are already strict.
Condition (13) makes the two incident turns `h0,h5` positive.  If `q<0`, its sign
persists near `v0`.  If `q=0`, (12) says that the rays to `v3,v5` are
opposite, and the same inequality `delta>theta3` gives
`[v3 v5 z]<0` for `z` sufficiently near `v0` in direction `delta`.
Consequently such a point `z` satisfies

```text
hi(z)>0 for every boundary edge,
[v1 v3 z]>0, [v3 v5 z]<0, [v5 v1 z]>0.
```

Thus the odd-star sign table displayed below already applies.  All six strict
half-plane inequalities also put `z` in the interior of the kernel, so the
three spokes are internal.

It remains to treat `q>0`.  The quadrilateral `(v0,v3,v4,v5)` is then weakly
convex (it may have a flat turn at `v3`).

Use an orientation-preserving affine transformation to put three vertices at

```text
v0=(0,0), v3=(1,0), v5=(0,1).
```

Write `v4=(u,v)`.  Weak convexity and the strict original turns at `v4,v5`
give

```text
u>0, v>=0, u+v>1.                                       (14)
```

The identity above gives `[v0 v1 v3]>0`, while reflexness of `v0` gives

```text
v1=(-a,-b), a,b>0.
```

The signs `[v0 v1 v2]>0`, `[v1 v3 v2]>0`, and
`[v3 v0 v2]=h2(v0)>=0` put `v2` in the corresponding closed triangle.
Therefore there are `lambda>=0`, `mu>0`, with `lambda+mu<1`, such that

```text
v2=lambda v1+mu v3=(mu-a lambda,-b lambda).             (15)
```

Put

```text
D=mu+a(1-lambda),
E=1-mu+a lambda.
```

Both are positive.  On the open segment `v3v5`, put

```text
s=(X,1-X).
```

The six boundary-edge halfplane expressions at `s` are

```text
h0(s)=(a+b)X-a,
h1(s)=D+b mu-X(D+b(1-lambda)),
h2(s)=(E+b lambda)(1-X),
h3(s)=(u+v-1)(1-X),
h4(s)=(u+v-1)X,
h5(s)=X.                                                (16)
```

Set

```text
A0=a/(a+b),
A1=(D+b mu)/(D+b(1-lambda)).
```

Then `0<A0<A1<1`.  The only nontrivial inequality is `A0<A1`. After
cross-multiplication its positive difference is

```text
b mu(1+a+b)>0.
```

Choose `X` strictly between `A0` and `A1`.  Equations (14)--(16) show that
all six boundary-edge turns at `s` are positive.  The two other chord turns
needed for the odd star are

```text
[v1 v3 s]=(1+a+b)(1-X)>0,
[v5 v1 s]=(1+a+b)X>0.                                  (17)
```

At `s`, `[v3 v5 s]=0`.  Move `s` a sufficiently small distance toward
`v4`, say `z=(1-t)s+t v4` for small `t>0`.  All strict inequalities in
(16)--(17) persist, while

```text
[v3 v5 z]=t[v3 v5 v4]<0.                               (18)
```

Use the odd star.  Equations (16)--(18) give

```text
O1  (+,-,+,+)  tail v2
O3  (+,+,+,-)  tail z
O5  (+,-,+,+)  tail v0
```

The pattern is `(1,3,1)`.  In fact `z` lies in the kernel and in triangle
`(v3,v4,v5)`, so all three spokes are internal and the faces cover `P`.

The calculation permits `lambda=0`. This is exactly the case in which
`v0,v2,v3` are collinear and the visible segment `v0v3` overlaps the boundary
edge `v2v3`.  Thus no unspoken proper-diagonal assumption occurs.  The case
`{0,4}` is obtained by reflection.

This exhausts (4) and proves the kernel-vertex lemma.

## 4. Conclusion and construction size

If a principal diagonal is proper, Section 1.1 and the kernel-vertex lemma
give either two darts with no Steiner vertex or three darts with one interior
Steiner vertex.  If no principal diagonal is proper, Section 1.2 gives three darts or reduces to the same kernel-vertex lemma. In all cases we need at most one added point inside the hexagon and none on its boundary.
