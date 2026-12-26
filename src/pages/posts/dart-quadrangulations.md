---
layout: ../../layouts/PostLayout.astro
---

I was playing around with shapes again. This time I was trying to cut a concave quadrilateral into smaller concave quadrilaterals. I'll call them [darts](https://arxiv.org/abs/2402.12357).

![One dart, then two, then five. Each cut runs between the same two wing tips and bends once in the middle.](/ai-math/files/dart-quadrangulations/stack.svg)

I could get as many pieces as I liked. Join the two wing tips with a line that bends once in the middle, then do it again a little higher up. Was there a way to do it that didn't just give me a taller stack?

Then I started wondering about the outline. If every piece has a dent in it, does the whole thing have to have one too? Could I even make a square out of darts?

And if a square was impossible, which polygons would work?

## What I could prove

I wanted to cut up a simple polygon using finitely many straight segments. I could add points anywhere inside it or on its boundary. The pieces had to fit together edge to edge, so a corner of one piece couldn't land in the middle of another piece's side. The darts could all have different shapes.

Suppose the polygon has $n$ corners and no straight angles. Call a corner *reflex* if its angle is greater than $\pi$. Let $r$ count the reflex corners.

Say I managed to get $f$ darts by adding $p$ points on the boundary and $i$ points in the interior. Each dart has angle sum $2\pi$. Count the same angles at the vertices instead. The original corners contribute $(n-2)\pi$, the extra boundary points contribute $p\pi$, and the interior points contribute $2i\pi$. So

$$
2f = n-2+p+2i.
$$

Every dart needs exactly one reflex angle. It has to be at one of the $r$ original reflex corners or one of the $i$ interior points. Two such angles at the same point would exceed a full turn, so $f\le r+i$.

No matter how many interior points I add, they cancel out. I get

$$
n-2+p \le 2r.
$$

So much for the square. In fact, no convex polygon works.

For both pentagons and hexagons, the count says I need at least two reflex corners. I tried drawing a few of each by hand and started to suspect that the count was the whole story.

**Conjecture.** A simple $n$-gon with no straight angles and $r$ reflex corners can be cut into darts if and only if

$$
2r\ge n-2.
$$

I asked Codex whether I was right. It went through several longer proofs before coming up with the one below.

> **What I've checked.** The question, the angle count and the conjecture are mine. My own proof stops at the necessary condition. I used Codex to put this post together in English. The figures, the proposed proof of the converse and the extra results below are AI-generated.

---

## AI research notes

Look again at $n-2+p\le 2r$. The left side is exactly the number of triangles in a triangulation using just the boundary vertices. What about the right side? **Can each reflex corner eliminate two triangles?**

Assume $2r\ge n-2$. [Triangulate the polygon](https://jeffe.web.engr.illinois.edu/teaching/comptop/2023/notes/01-simple-polygons.html) using its original vertices. Add $2r-(n-2)$ points on the boundary, one at a time. Join each to the opposite corner of its triangle. Now there are exactly $2r$ triangles.

Visit the original reflex corners one at a time. The aim is to remove two triangles at each visit. Between visits we want only triangles and darts, with all face angles at unvisited corners still convex.

### Splitting a corner

Through an unvisited reflex corner $v$, draw a line with both rays pointing into the polygon. The angle exceeds $\pi$, so we have an open interval of choices and can avoid all incident edges. Turn the picture so the line is horizontal and both boundary edges point down.

![Before the split, the horizontal rays pass through two different shaded faces at v. After the split, the upper edges meet at w, the lower edges stay at v, and the segment vw belongs to both shaded faces.](/ai-math/files/dart-quadrangulations/split.svg)

Put $w$ on the line just to the right of $v$. Reattach every upward edge at $w$, leave every downward edge at $v$, and draw $vw$.

The two horizontal rays started in different faces, since each face angle at $v$ was less than $\pi$. Each of those faces gains the edge $vw$ and one reflex corner. At $v$, the angle of the left face sweeps through the entire upper half-plane and a little more. At $w$, the right face does the same below the line.

The two groups of edges stay in separate half-planes. Within each group the rays keep their order for $w$ close enough to $v$. We will use the same observation several more times. In a finite drawing, disjoint edges have positive separation, and small moves preserve the order of incident rays and the signs of strict turns. Nonconsecutive vertices may be collinear.

If either face was a triangle, it has become a dart. If it was a dart, it has become a pentagon with two reflex corners. Each such pentagon will let us remove a triangle somewhere else.

### Moving a pentagon

**Pentagon lemma.** Given any side of a pentagon with two reflex corners, we can cut it into darts using just one new boundary vertex, somewhere in the interior of the chosen side. We may add interior vertices.

We'll prove this in a moment. First, use the lemma on a side shared with a dart or triangle. Push the new point a little into the neighbouring face, taking all incident cuts with it.

![An orange pentagon moves into the middle dart. A second move into the green triangle leaves five blue darts. The dashed segments show where the shared edges used to be.](/ai-math/files/dart-quadrangulations/move.svg)

The new darts stay darts. The neighbour gains a reflex corner at the bend. In the first step above, the neighbouring dart becomes a pentagon, so the orange pentagon has moved one step. In the second step the green triangle becomes a dart, so the pentagon disappears.

Choose a shortest path across shared edges between a pentagon and a triangle, minimising over all such pairs. The interior is connected, so we can always get from one face to another while avoiding the finitely many vertices. Every intermediate face is a dart, or we would have a shorter path. Move the pentagon along this path. Each step leaves the next edge untouched.

If the split created $k$ pentagons, it already turned $2-k$ triangles into darts. Provided we began with at least two triangles, at least $k$ remain. So we can repeat the procedure until all $k$ pentagons are gone. Exactly two triangles have disappeared.

At each unvisited corner, every face angle stays convex or is divided into smaller convex angles. We can therefore continue as the triangle count falls from $2r$ to $2r-2$ and so on down to zero. After $r$ visits only darts remain.

## Why any side of the pentagon works

Call a side *good* if it can carry the extra boundary point in the pentagon lemma. The key observation is that we can move this point past a convex corner.

![A mark on VW moves to the next side UV. The old V moves to N on UV and the old mark moves just inside triangle NVW. The gap is a new dart.](/ai-math/files/dart-quadrangulations/slide.svg)

Suppose $VW$ is good and $V$ is convex. Start with a mark $M$ on $VW$ and a subdivision into darts. Move $V$ a short way towards its other neighbour $U$, to $N$. The thin triangle $NVW$ lies inside the pentagon for $N$ close enough to $V$, since $V$ is convex. Move $M$ to $M'$ just inside this triangle. Carry the incident edges along in both moves.

Both moves can be arbitrarily small, so the old darts survive. Put back the original $V$. The gap $NVWM'$ is itself a dart, and the only extra boundary point is now $N$ on $UV$.

The reflex corners $R,S$ divide the boundary into two chains. Since all intermediate corners are convex, **one good side on each chain suffices**.

The convex hull is a triangle $ABC$. Indeed, a reflex corner cannot lie on a supporting line, and there are only three other corners.

### Adjacent reflex corners

Write the boundary in order as $R,S,A,B,C$. The region $CRSA$ cut out of the hull is a convex quadrilateral. Its angles at $R,S$ are convex because the pentagon’s angles there are reflex, and $A,C$ are hull corners. Thus $A,C$ lie on the same side of the line $RS$. Since the line cuts the interior of the hull, $B$ lies on the other side.

![For adjacent reflex corners, a cut from B ends on RS. For the other chain, extend RS to X on AB and move the endpoint a little toward B.](/ai-math/files/dart-quadrangulations/adjacent.svg)

Join $B$ to any interior point of $RS$. The cut stays on the $B$ side of the line $RS$ and gives two quadrilaterals, each retaining one reflex corner.

For the other chain, extend $RS$ past $S$ to $X$ on $AB$. Move $X$ slightly towards $B$, to $M$. The open segment $RM$ stays on the $B$ side of $RS$, inside the pentagon. The angle at $R$ on the $C$ side stays reflex for a small enough move, and the other piece keeps the reflex angle at $S$. Thus $AB$ is good as well.

### Separated reflex corners

Write the boundary as $R,A,S,B,C$. The two missing triangles $ACR$ and $ASB$ leave the angle $RAS$ between them.

![For separated reflex corners, a ray from A between the notches meets BC. For the other chain, the diagonal BR swings to a point M on RA near R.](/ai-math/files/dart-quadrangulations/separated.svg)

A ray from $A$ strictly between $AR$ and $AS$ reaches $BC$ between the two missing triangles. Cutting along it gives one dart on each side.

For the other chain, temporarily remove triangle $RAS$. The remaining quadrilateral $RSBC$ has an interior diagonal, say $BR$ by symmetry. If a corner is flat, take the diagonal through it.

In the original pentagon, $BR$ separates triangle $BCR$ from the dart $RASB$. Swing the cut to $BM$, with $M$ on $RA$ very close to $R$. The dart stays a dart. The ray from $A$ through $R$ reaches $BC$ beyond $R$, so $R$ lies strictly inside triangle $BCM$. That makes the other piece $BCRM$ a dart too.

This gives a good side on each chain in both cases. The pentagon lemma follows, and with it the conjecture. $\square$

<details>
<summary>What did the longer proofs say about pentagons and hexagons?</summary>

For a pentagon with two reflex corners, **two darts always suffice**. In either case above, use the cut in the left-hand picture. There is no need to move the mark when we can choose the side freely.

For a hexagon with exactly two reflex corners, the angle count forces $p=0$. An earlier AI proof gives a stronger conclusion than the general construction does. **At most three darts suffice**, using at most one interior point.

![Two long diagonals of a hexagon run outside it and the third gives two trapezoids. On the right an interior point and three cuts give three darts.](/ai-math/files/dart-quadrangulations/hexagon.svg)

Sometimes three are necessary. With just two darts the angle count would force $i=0$ as well. The cut would have to be one of the three diagonals joining opposite corners. In this example the two dashed diagonals leave the polygon and the horizontal one gives two convex pieces.

[Read the earlier proof for hexagons (Markdown)](/ai-math/files/dart-quadrangulations/hexagons.md)

</details>

## Back to the first dart

There’s a small catch. Apply the theorem to the dart we started with and it’s perfectly happy to leave it in one piece.

In the stack at the top, every point added inside the dart is just a bend where two pieces meet. Here's one way to make that first question precise. Can we cut a dart into two or more darts so that **at least three pieces meet at every interior vertex**?

![A dart ABCD cut into five darts. A smaller dart abcd sits inside it. The four segments Aa, Bb, Cc and Dd connect corresponding corners, and three pieces meet at each blue dot.](/ai-math/files/dart-quadrangulations/five.svg)

**Five pieces suffice, and five is the minimum.** The little dart in the middle has its dent at $b$. Starting at the side $AB$ and going around the outside, the other four darts have their dents at $a,C,c,d$.

<details>
<summary>Why five is the minimum</summary>

For a dart the angle count gives $p=0$ and $f=i+1$. Any subdivision into more than one piece therefore has at least one interior vertex. Counting sides gives $(4f-4)/2=2i$ internal edges.

The sum of the degrees at the interior vertices is at least $3i$. Each of the $2i$ internal edges contributes at most one to this sum unless both ends are interior. So at least $i$ edges join two interior vertices.

Those $i$ vertices must contain a cycle. Every simple cycle has even length, since adding up the four sides of each face inside it counts the enclosed edges twice and the cycle edges once. The cycle has at least four vertices, so $f=i+1\ge5$.

This also explains why we can never get the drawing above by repeatedly cutting a single piece into two darts. The last such cut would create one new interior point, and only two pieces would meet there.

</details>

<details>
<summary>Can I do this with any dart?</summary>

Here are coordinates for the drawing, in boundary order.

$$
\begin{aligned}
A&=(8,12) & a&=(4,5)\\
B&=(0,0)  & b&=(8,7)\\
C&=(8,4)  & c&=(12,3)\\
D&=(16,0) & d&=(8,10).
\end{aligned}
$$

The three convex corners $A,B,D$ form a triangle with $C$ strictly inside. The same is true of any other dart. A projective transformation can send the first triangle to the second while also sending the dent to the right place.

To see this directly, write points in barycentric coordinates with respect to the three convex corners. Let $s_1,s_2,s_3$ be the coordinates of the old dent and $t_1,t_2,t_3$ those of the new one. All six numbers are positive. Multiply each coordinate $x_j$ by $t_j/s_j$, then divide the three results by their sum.

This fixes the three corner labels and takes $s$ to $t$. It maps segments to segments, since a positive mixture of two coordinate triples is still a positive mixture after rescaling and normalising. Swapping $s$ and $t$ gives the inverse. Apply the map to the four blue dots to get the same five-piece subdivision in the new dart.

</details>

---

*Related problem.* The impossibility for convex polygons also appears as [Problem 23.18 in Viktor Prasolov’s *Problems in Plane and Solid Geometry*](https://www.math.uni.wroc.pl/~gogolok/prasolov.pdf#page=417).
