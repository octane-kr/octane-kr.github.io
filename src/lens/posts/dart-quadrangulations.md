---
kind: post
post: dart-quadrangulations
---

## darts

I was playing around with shapes again. This time I was trying to cut a concave quadrilateral into smaller concave quadrilaterals. I'll call them [darts](https://arxiv.org/abs/2402.12357).

## edge to edge

I wanted to cut up a simple polygon using finitely many straight segments. I could add points anywhere inside it or on its boundary. The pieces had to fit together edge to edge, so a corner of one piece couldn't land in the middle of another piece's side. The darts could all have different shapes.

## reflex | r | n

Suppose the polygon has $n$ corners and no straight angles. Call a corner *reflex* if its angle is greater than $\pi$. Let $r$ count the reflex corners.

## f | p | i

Say I managed to get $f$ darts by adding $p$ points on the boundary and $i$ points in the interior. Each dart has angle sum $2\pi$. Count the same angles at the vertices instead. The original corners contribute $(n-2)\pi$, the extra boundary points contribute $p\pi$, and the interior points contribute $2i\pi$. So

$$
2f = n-2+p+2i.
$$

## Conjecture

**Conjecture.** A simple $n$-gon with no straight angles and $r$ reflex corners can be cut into darts if and only if

$$
2r\ge n-2.
$$

## Pentagon lemma

**Pentagon lemma.** Given any side of a pentagon with two reflex corners, we can cut it into darts using just one new boundary vertex, somewhere in the interior of the chosen side. We may add interior vertices.

## k

If the split created $k$ pentagons, it already turned $2-k$ triangles into darts. Provided we began with at least two triangles, at least $k$ remain. So we can repeat the procedure until all $k$ pentagons are gone. Exactly two triangles have disappeared.

## good

Call a side *good* if it can carry the extra boundary point in the pentagon lemma. The key observation is that we can move this point past a convex corner.
