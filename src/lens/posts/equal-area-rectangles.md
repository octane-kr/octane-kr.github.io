---
kind: post
post: equal-area-rectangles
---

## crossing

To read a drawing backwards, remove the top-right tile and extend its neighbours to fill the gap. Look at the bottom-left corner of the tile you just picked. At a T-junction you have one choice. At a **crossing**, where four tiles meet, you have two.

## Baxter number | B_n

Boros and Füredi show that there are $B_n$ valid insertion records for $n$ tiles and that each record has a unique realization for any prescribed positive areas summing to one. Their paper uses $M_n$ for this count.

## growth rate | λ

The [1983 paper by Häggkvist, Lindberg and Lindström](https://doi.org/10.1016/0012-365X%2883%2990103-6) establishes finiteness and the existence of the growth rate

$$
\lambda=\lim_{n\to\infty} f_n^{1/n}.
$$

## f_n

Let $f_n$ count tilings of a fixed unit square by $n$ unlabelled, axis-parallel rectangles of area $1/n$. Count a drawing once, however many ways there are to construct it. Keep rotations and reflections distinct when they change the drawing. There is no requirement that a cut go all the way across the square.

## H_k | V_k

* $H_k$ takes the first $k$ tiles along the top, starting from the right. Trim a thin strip off their tops and fill the resulting space with one new tile.
* $V_k$ does the same along the right side, starting from the top.

## c(D)

Removing the tile leaves every other crossing intact. So a drawing $D$ with $c(D)$ crossings has exactly $2^{c(D)}$ records. This gives

$$
B_n=\sum_D 2^{c(D)},\qquad f_n=\sum_D 1.
$$

## wall | full cut

A **wall** is a maximal straight internal boundary segment, following the chosen continuation through crossings. A **full cut** goes all the way across the outer rectangle. A full cut in the drawing can be broken into several walls in a record.

## block | simple layout

Think of the insertion record as a layout before any accidental alignments. In this generic layout all the internal junctions are T's. A **block** is a set of tiles whose union in this layout is a rectangle. A **simple layout** has at least three tiles and has no blocks except single tiles and the whole layout.

## root | slots | children

If a generic layout has more than one tile and no full cut, contract its maximal proper blocks to single tiles. This gives a simple layout, called the root here. Its tiles are the slots where the original blocks, or children, go back in. This is the substitution decomposition used in the argument below. For related background see [Balachandran and Koroth on hierarchical floorplans](https://arxiv.org/abs/1112.1396).

## d_k

Set $d_1=0$. For $k\ge 2$, let $d_k$ count insertion records on $k$ tiles that pass one of the following tests, using their equal-area drawings.

1. There is a horizontal full cut in the record. Every such cut contains a crossing, and every crossing in the drawing is marked horizontal.
2. There is no full cut in the record. At least one crossing on a root wall is marked horizontal, and every crossing inside a child is marked vertical.

## h_n

Let $h_n$ count rooted trees with $n$ leaves and ordered children. An internal vertex with $k$ children gets one of those $d_k$ records as its label. A leaf takes no label. For example, $d_4=1$ and $d_7=4$. With seven leaves we can use one of the four labels at a seven-child root, or start with a four-child root and expand one of its four leaves into four. So $h_7=4+4=8$.

## ordinary generating functions | B | F | P | D | H

Write $B,F,P,D,H$ for the ordinary generating functions of insertion records, actual drawings, simple layouts, the two kinds of labels and the trees, respectively. They all have zero constant term. In particular $B(x)=\sum_{n\ge1}B_nx^n$ and $F(x)=\sum_{n\ge1}f_nx^n$.

## radius of convergence | R | A | ρ

Put $R=1/8$, $A=B(R)$ and $r=H(R)$. All coefficients in this last composition are nonnegative. Since $B_n$ has order $8^n/n^4$, the sum $A$ is finite and $F(r)=A$. If $\rho=1/\lambda$ is the radius of convergence of $F$, then $r\le\rho$. So far we only have $\lambda\le 1/r$.

## proposed corner lemma | z

Take a large simple layout with $m$ slots. In each slot except the bottom-left one, put any dissection with at most $K$ tiles, where $K$ is fixed. Give each slot weight equal to its tile count. Give the remaining corner slot $E$ a variable weight $z$. The root is realized with areas proportional to these weights.

Pick a wall in the root and a pair of boundaries approaching it from opposite sides. These may include cuts inside the fixed children. Leave out cuts internal to $E$ for now.

> **Proposed corner lemma.** For this fixed pair, the endpoints meet for at most one positive value of $z$.
