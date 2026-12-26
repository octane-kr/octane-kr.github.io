---
layout: ../../layouts/PostLayout.astro
---

Out of nowhere, it occurred to me that there are only two ways to divide a square into three rectangles of equal area. Six, if you count rotations and reflections separately.

![Two orientations of three parallel strips, and four orientations of a T-shaped cut. Each region has area one third.](/ai-math/files/equal-area-rectangles/three.svg)

One rectangle has to take at least two of the four corners. So it runs along a whole side of the square and takes up a third of it. There's only one cut left to make. It can go either way.

What I couldn't tell was whether this was just a quirk of three. If I gave myself enough rectangles, could I slide a few edges around and still keep all the areas equal? Would I eventually get infinitely many drawings?

I asked an AI what was known. The papers it found on the counting problem were from [1983](https://doi.org/10.1016/0012-365X%2883%2990103-6) and [1988](https://users.renyi.hu/~furedi/PUBS3/furedi_071_boros_rectangle_dissections_1988.pdf). It turned out the answer was finite for every $n$. I figured that if the estimates really went back that far, surely it was worth letting the AI have a go at improving them. What interested me most was how fast the count grows, so that's what I asked it to work on.

## Could someone check the seventh term?

There's a much smaller question you can help with even if you have no interest in asymptotics. [OEIS A189243](https://oeis.org/A189243) gives **1,914** ways for seven rectangles. The AI's program gets **1,926**.

The entry uses a nonsquare rectangle. Stretching the square horizontally gives a bijection, since we count different placements separately in both cases. So that shouldn't explain the extra twelve.

I'd love an independent count, especially one that doesn't use the same algorithm. If you work out which number is right, please [let me know](mailto:octanec8h18@kaist.ac.kr). And if you've verified a correction or some new terms yourself, I'd be happy for you to [submit them to the OEIS](https://oeis.org/Submit.html) in your own words, following its [AI policy](https://oeis.org/wiki/Use_of_AI_for_OEIS_Submissions).

[Browse the 281 symmetry classes](/ai-math/files/equal-area-rectangles/gallery.html) · [Get the Python check](/ai-math/files/equal-area-rectangles/verify7.py) · [Read the verification note](/ai-math/files/equal-area-rectangles/seven.md)

> **What I've checked.** The observation about three rectangles and the questions above are mine. I used ChatGPT and Codex to explore them and to put this post together in English. The research notes below, including the programs, counts and proposed proofs, are AI-generated. I haven't independently verified them. I also don't know whether the search missed later work on this problem.

---

## AI research notes

Let $f_n$ count tilings of a fixed unit square by $n$ unlabelled, axis-parallel rectangles of area $1/n$. Count a drawing once, however many ways there are to construct it. Keep rotations and reflections distinct when they change the drawing. There is no requirement that a cut go all the way across the square.

The [1983 paper by Häggkvist, Lindberg and Lindström](https://doi.org/10.1016/0012-365X%2883%2990103-6) establishes finiteness and the existence of the growth rate

$$
\lambda=\lim_{n\to\infty} f_n^{1/n}.
$$

The AI's estimate is **about $7.979566$**. Its proposed bounds, conditional on the proofs and computations below, are

$$
7.97404977 < \lambda < 7.97956910724.
$$

The striking part is how close this is to 8. In [Conjecture 2.5 of their 1988 paper](https://users.renyi.hu/~furedi/PUBS3/furedi_071_boros_rectangle_dissections_1988.pdf#page=2), Boros and Füredi conjectured, in particular, that $f_n$ is asymptotic to the $n$th Baxter number $B_n$. That would give growth rate 8. There's a short argument against this special case that you can check without trusting any of the computations.

### How one drawing gets counted twice

Start with one rectangle. To insert a new tile in the upper-right corner, choose one of two moves.

* $H_k$ takes the first $k$ tiles along the top, starting from the right. Trim a thin strip off their tops and fill the resulting space with one new tile.
* $V_k$ does the same along the right side, starting from the top.

You can choose any $k$ that fits. The strips can be arbitrarily thin at this stage. Prescribe the areas only after the last move.

Boros and Füredi show that there are $B_n$ valid insertion records for $n$ tiles and that each record has a unique realization for any prescribed positive areas summing to one. Their paper uses $M_n$ for this count.

To read a drawing backwards, remove the top-right tile and extend its neighbours to fill the gap. Look at the bottom-left corner of the tile you just picked. At a T-junction you have one choice. At a **crossing**, where four tiles meet, you have two.

![The two possible continuations through the middle of a two-by-two grid. The blue segment marks the wall treated as continuous.](/ai-math/files/equal-area-rectangles/cross.svg)

Removing the tile leaves every other crossing intact. So a drawing $D$ with $c(D)$ crossings has exactly $2^{c(D)}$ records. This gives

$$
B_n=\sum_D 2^{c(D)},\qquad f_n=\sum_D 1.
$$

At four tiles there are 22 records. Two of them give the same grid above, leaving 21 drawings.

### A three-move test of the conjecture

Keep one record per drawing by always choosing to undo an $H$ move when both choices are available. Now take **any** record on $n-3$ tiles and append

$$
V_1\ H_2\ V_1.
$$

The first move splits the corner tile into two columns. The second puts a new row across both columns. The third splits that row in two. When all four areas are equal, each row must split at its midpoint. The two midpoints line up.

So the last move of this record is $V_1$, but the rule at that crossing would undo an $H$ move. Every one of these records is discarded. Their prefixes are distinct, even if some prefixes could produce the same drawing. Consequently, for $n\ge4$,

$$
f_n\le B_n-B_{n-3}.
$$

Boros and Füredi's Proposition 2.2 gives $B_n\sim 32\,8^n/(\pi\sqrt3\,n^4)$. Thus

$$
\limsup_{n\to\infty}\frac{f_n}{B_n}
\le 1-\frac{1}{512}.
$$

This already rules out a limiting ratio of 1 if the argument is correct. A fixed percentage loss alone still allows growth rate 8.

<details>
<summary>Two more moves give a strict exponential gap</summary>

Append $H_2V_3$ to the three moves above. The new top strip covers both tiles in the upper row. The new right strip covers that strip and the two rightmost tiles of the little grid. The four tiles are now insulated from all later insertions. At equal area the same crossing is forced, so the chosen records avoid the five-letter string everywhere.

Give each letter $H_k$ or $V_k$ probability $2^{-k-1}$ independently for $k\ge1$. If $s$ is the total number of tiles on the top and right lists, counting the corner twice, either move changes $s$ by $2-k$. It starts at 2 and ends at least at 2. Thus every valid length-$(n-1)$ record has probability at least $8^{1-n}$.

The forbidden string has probability $2^{-14}$. Checking just disjoint windows of five letters gives

$$
f_n\le 8^{n-1}(1-2^{-14})^{\lfloor(n-1)/5\rfloor}.
$$

In particular this predicts $\lambda<8$ and $f_n/B_n\to0$.

</details>

## The count at seven

For $n=7$ the check generates 2,074 records. Here is how the program groups them.

| Crossings | Records | Drawings |
| ---: | ---: | ---: |
| 0 | 1,794 | 1,794 |
| 1 | 248 | 124 |
| 2 | 32 | 8 |
| **Total** | **2,074** | **1,926** |

A check on the symmetry convention is possible. Under the eight symmetries of a square, the program finds 9 classes of size 2, 67 of size 4 and 205 of size 8. The 281 classes agree with [A108066](https://oeis.org/A108066). Keeping only the four symmetries of a nonsquare rectangle gives 562 classes, agreeing with [A219861](https://oeis.org/A219861). Both checks use the same underlying drawings. Neither identifies the source of the discrepancy.

To repeat the small calculation, save [verify7.py](/ai-math/files/equal-area-rectangles/verify7.py) and run it with Python 3, with assertions enabled. It needs no external packages.

```sh
python verify7.py
```

The program uses numerical approximations to propose coordinates. It bounds their errors with integer arithmetic, then checks an exact rational solution whenever the error bound leaves a possible crossing. The [verification note](/ai-math/files/equal-area-rectangles/seven.md) explains why two different drawings cannot have been merged by rounding in this run.

<details>
<summary>All proposed counts through sixteen tiles</summary>

| $n$ | $f_n$ | $B_n$ |
| ---: | ---: | ---: |
| 1 | 1 | 1 |
| 2 | 2 | 2 |
| 3 | 6 | 6 |
| 4 | 21 | 22 |
| 5 | 88 | 92 |
| 6 | 390 | 422 |
| 7 | 1,926 | 2,074 |
| 8 | 9,882 | 10,754 |
| 9 | 53,393 | 58,202 |
| 10 | 298,054 | 326,240 |
| 11 | 1,727,056 | 1,882,960 |
| 12 | 10,161,084 | 11,140,560 |
| 13 | 61,615,486 | 67,329,992 |
| 14 | 378,872,290 | 414,499,438 |
| 15 | 2,368,250,642 | 2,593,341,586 |
| 16 | 15,020,791,426 | 16,458,756,586 |

The larger enumeration uses a separate implementation. It groups records by symmetry, contracts rectangular blocks around difficult comparisons and checks polynomial identities when rational coordinates do not suffice. At sixteen tiles the last stage reported 13,239 distinct comparisons and no undecided cases. Running the seven-tile script alone does not check these larger entries.

</details>

## What might the growth rate actually be?

The AI's proposed answer is an infinite series. Its reciprocal starts like this.

$$
\frac1\lambda=
\frac18+\frac1{8^4}+\frac{14}{8^6}
+\frac8{8^7}+\frac{146}{8^8}+\cdots
$$

The coefficients count certain trees. The idea is to record exactly where the construction first overcounts a drawing, then allow the same kind of overcounting inside each of its pieces.

Here's the part of the argument that took the most work. Summing the series in one direction gives an upper bound on $\lambda$. To show that it reaches the actual growth rate, the AI proposes varying the area of **a single corner tile**. That tile can be far from the crossing being studied.

The rest of this post is a proof draft. The corner argument is the part most in need of independent scrutiny.

### What goes on the trees?

A **wall** is a maximal straight internal boundary segment, following the chosen continuation through crossings. A **full cut** goes all the way across the outer rectangle. A full cut in the drawing can be broken into several walls in a record.

Think of the insertion record as a layout before any accidental alignments. In this generic layout all the internal junctions are T's. A **block** is a set of tiles whose union in this layout is a rectangle. A **simple layout** has at least three tiles and has no blocks except single tiles and the whole layout.

If a generic layout has more than one tile and no full cut, contract its maximal proper blocks to single tiles. This gives a simple layout, called the root here. Its tiles are the slots where the original blocks, or children, go back in. This is the substitution decomposition used in the argument below. For related background see [Balachandran and Koroth on hierarchical floorplans](https://arxiv.org/abs/1112.1396).

<details>
<summary>Why can we recover the root and its children?</summary>

A generic record keeps the order of contacts on each side of a wall. The relative order of contacts on opposite sides can change. A block is bounded by parts of four supporting lines. Along each of its sides, the tiles on the inside occupy a consecutive portion of the corresponding list, with the same endpoints under any realization. So a block stays rectangular when the coordinates vary, including at the equal-area realization.

If two blocks share a tile and neither contains the other, their projections must coincide on at least one axis. Otherwise two sides meet in the interiors of both, producing a crossing in a generic layout. With one equal projection their union is again a block. Thus two different maximal proper blocks cannot overlap unless their union is the whole rectangle, in which case there is a full cut.

Conversely, fill a simple layout with arbitrary child layouts. A full cut cannot emerge inside a child and continue through its boundary in generic position. A full cut following child boundaries would already have existed in the root. Hence the maximal proper blocks are disjoint. If one combined two or more children, it would yield a nontrivial proper block of the root. This proves the claimed recovery.

</details>

Set $d_1=0$. For $k\ge 2$, let $d_k$ count insertion records on $k$ tiles that pass one of the following tests, using their equal-area drawings.

1. There is a horizontal full cut in the record. Every such cut contains a crossing, and every crossing in the drawing is marked horizontal.
2. There is no full cut in the record. At least one crossing on a root wall is marked horizontal, and every crossing inside a child is marked vertical.

Let $h_n$ count rooted trees with $n$ leaves and ordered children. An internal vertex with $k$ children gets one of those $d_k$ records as its label. A leaf takes no label. For example, $d_4=1$ and $d_7=4$. With seven leaves we can use one of the four labels at a seven-child root, or start with a four-child root and expand one of its four leaves into four. So $h_7=4+4=8$.

The proposed formula is

$$
\boxed{\displaystyle \lambda=
\left(\sum_{n\ge1}\frac{h_n}{8^n}\right)^{-1}}.
$$

It doesn't take the unknown growth rate as an input. The two tests and the tree rule specify every coefficient by a finite computation.

### Why the easy direction gives an upper bound

Write $B,F,P,D,H$ for the ordinary generating functions of insertion records, actual drawings, simple layouts, the two kinds of labels and the trees, respectively. They all have zero constant term. In particular $B(x)=\sum_{n\ge1}B_nx^n$ and $F(x)=\sum_{n\ge1}f_nx^n$.

A generic layout is a single tile, a layout with a full cut in one of two directions, or a simple root filled with arbitrary children. The corresponding equation is

$$
B=x+\frac{2B^2}{1+B}+P(B).
$$

For actual drawings the analogous equation has a correction.

$$
F=x+\frac{2F^2}{1+F}+P(F)-D(x).
$$

<details>
<summary>Why exactly those two tests?</summary>

Cut along every vertical full cut. The resulting columns, each with no further vertical full cut, form a unique nonempty sequence. If the generating function for columns is $U$, then $F=U/(1-U)$, since column widths are proportional to tile counts. Thus drawings with at least one vertical full cut have generating function $F-U=F^2/(1+F)$. The same calculation works horizontally and for generic records. In a generic layout the two directions are mutually exclusive.

For each actual drawing choose the record in which every crossing is marked vertical. Every vertical full cut survives. A horizontal full cut survives precisely when it has no crossings. So from the horizontal term we must subtract those drawings that have horizontal full cuts but none without crossings. To count these exclusions once each, mark all their crossings horizontal instead. That is test 1.

For the remaining records the root is simple. Fill its slots with actual drawings and use the all-vertical choice within each child. The one way this can fail the all-vertical rule is to have a horizontal crossing on a root wall. Those failures are exactly test 2. Uniqueness of the decomposition makes this a count of records without any further choice of a decomposition.

</details>

The tree rule gives $H(t)=t+D(H(t))$. Substituting into the equation for $F$ and comparing formal power series gives

$$
F(H(t))=B(t).
$$

Put $R=1/8$, $A=B(R)$ and $r=H(R)$. All coefficients in this last composition are nonnegative. Since $B_n$ has order $8^n/n^4$, the sum $A$ is finite and $F(r)=A$. If $\rho=1/\lambda$ is the radius of convergence of $F$, then $r\le\rho$. So far we only have $\lambda\le 1/r$.

### The corner trick

Suppose $F(x)$ is finite for some $x>0$. We want to show $F(x)\le A$. This will force $r=\rho$, since otherwise any $x$ strictly between them gives $F(x)>F(r)=A$.

Take a large simple layout with $m$ slots. In each slot except the bottom-left one, put any dissection with at most $K$ tiles, where $K$ is fixed. Give each slot weight equal to its tile count. Give the remaining corner slot $E$ a variable weight $z$. The root is realized with areas proportional to these weights.

Pick a wall in the root and a pair of boundaries approaching it from opposite sides. These may include cuts inside the fixed children. Leave out cuts internal to $E$ for now.

> **Proposed corner lemma.** For this fixed pair, the endpoints meet for at most one positive value of $z$.

<details>
<summary>Proof draft of the corner lemma</summary>

Use a horizontal wall $J$ by symmetry. If a selected endpoint comes from inside a child, replace that child by two rectangles separated vertically at the same relative position. Their weights split the child's weight in the same ratio. This preserves the chosen endpoint for every $z$. Contract each other child to one rectangle. Denote the chosen vertical walls from below and above by $s,t$. Every proper block of this expanded generic layout is still contained in one original slot.

Suppose two different values $z,z'$ make the pair meet. Scale each realization to width 1 and height equal to its total weight. Now the areas equal the weights. Write $d_i,h_i,w_i$ for widths, heights and areas in the first realization, using primes for the second.

Let $D_x$ send a vector on internal vertical walls to the right-minus-left difference on each tile, setting both exterior values to zero. If $X,X'$ are the vectors of internal horizontal coordinates, then

$$
\begin{aligned}
d'-d&=D_x(X'-X),\\
D_x^\top(h'-h)&=0.
\end{aligned}
$$

The second equality follows by summing heights on both sides of each internal wall. Put $M=\operatorname{diag}(h'_i/d_i)$ and $L=D_x^\top M D_x$. Following a chain of tiles to the left boundary shows $D_x$ has full column rank. Thus $L$ is positive definite.

Expand $w'_i-w_i=h'_i(d'_i-d_i)+d_i(h'_i-h_i)$. Multiplying by the difference matrix gives

$$
L(X'-X)=D_x^\top\operatorname{diag}(1/d_i)(w'-w).
$$

Solve $Lv=\mathbf e_s-\mathbf e_t$. The endpoint difference is zero in both realizations, and only one weight changed. Taking the inner product with $v$ yields

$$
0=\frac{z'-z}{d_E}(D_xv)_E.
$$

It remains to rule out $(D_xv)_E=0$. Here is the geometric step.

Define $D_y$ similarly, taking top-minus-bottom differences on horizontal walls. Split the column of $J$ into two columns $J_L,J_R$, dividing the lower list at $s$ and the upper list at $t$. Call the new matrix $D_y^*$. Telescoping along each wall gives

$$
D_x^\top D_y^*u
=(u_{J_L}-u_{J_R})(\mathbf e_s-\mathbf e_t).
$$

The columns of $D_y^*$ are independent. In a zero combination the two new coefficients must coincide by this identity, and $D_y$ already has independent columns. For $N$ tiles there are $N-1$ internal walls before splitting. Thus the image of $D_y^*$ has dimension $N-\operatorname{rank}D_x+1$. It is exactly the space mapped by $D_x^\top$ into the span of $\mathbf e_s-\mathbf e_t$. Hence there is a vector $u$ with

$$
D_y^*u=M D_xv,\qquad u_{J_L}-u_{J_R}=1.
$$

Use $v$ and $u$ as new coordinates. Each tile's two signed lengths have the same sign, or both vanish. For any two real functions $a,b$, the same telescoping identity gives

$$
\begin{aligned}
&\sum_i \big(a(v_r)-a(v_l)\big)
        \big(b(u_{\rm top})-b(u_{\rm bottom})\big)\\
&=\big(a(v_s)-a(v_t)\big)
        \big(b(u_{J_L})-b(u_{J_R})\big).
\end{aligned}
$$

Here $l,r$ refer to the tile's left and right supports. Subtract the constant exterior values $a(0),b(0)$ before applying the matrix identity. Choose $a,b$ to be indicators of exceeding two thresholds. Away from boundary coordinates, the left side counts the new rectangles containing the point, even if both directions were reversed. The right side is at most one. So the nondegenerate rectangles have disjoint interiors. At most four of their corners can lie at the origin.

The equation for $v$ describes a unit current from $s$ to $t$ with conductances $M_{ii}$. Identify the two exterior vertical walls at potential zero. Their combined net current vanishes. The maximum principle gives $v_s>0>v_t$, since the original alignment lets each terminal reach the exterior along decreasing horizontal coordinates without passing through the other.

Let $Z$ consist of tiles whose four new corners are all the origin. If $(D_xv)_E=0$, then $E$ belongs to $Z$ because it touches both exterior axes. Its complement $Y$ includes the tiles touching $s$ and $t$, so it meets more than one original slot.

Return to an original generic realization. For every tile in $Y$, put a plus sign at its lower-left and upper-right corners and a minus sign at the other two. At each T-junction the two corners cancel if both tiles are in $Y$. When the other tile is in $Z$, the surviving corner has new coordinates at the origin because the two corners share their supports. Splitting $J$ can break that pairing at $s,t$, but both tiles there belong to $Y$. Outer corners also map to the origin.

Any tile in $Y$ with a corner at the new origin must be nondegenerate in the new coordinates. Otherwise all four corners would be there, putting it in $Z$. Consequently at most four corners survive cancellation. Every row and column of the signed corner array sums to zero. A nonempty union needs at least four surviving positions, and with four they must be the corners of a rectangle. Taking cumulative sums of the signs gives the indicator of the union. Thus $Y$ is a rectangle in the generic layout.

This is a proper block, since it omits $E$, yet it meets several original slots. That contradicts the substitution decomposition.

</details>

### From one corner to a growth rate

The point of the lemma is that we can choose an integer $z$ that avoids most of the coincidences. We only need a large enough family of simple layouts with reasonably short lists of neighbours along their walls.

<details>
<summary>How many suitable simple layouts are there?</summary>

Let $p_m$ be the number of simple layouts of size $m$ and set $d=\lceil12\log_2 m\rceil$. For infinitely many $m$, at least $A^{-m}/(2m^5)$ of them have at most $d$ neighbours on either side of any wall.

To see this, use the compositional inverse of $B$ in the first decomposition.

$$
P(y)=y-\frac{2y^2}{1+y}-B^{\langle-1\rangle}(y).
$$

The coefficients of $P$ are nonnegative and $P(A)$ is finite by the decomposition. The Baxter asymptotic implies that $B'$ and $B''$ are finite at $R$, while $B'''$ tends to infinity there. Differentiating the inverse three times gives $P'''(y)\to\infty$ as $y$ increases to $A$. Thus $p_m A^m\ge m^{-5}$ infinitely often, or else the third derivative series would converge there.

Fill each slot independently with a record, giving each particular record on $j$ tiles probability $R^j/A$. The mean size is $RB'(R)/A<2$. For example the Baxter formula gives $B_j/8^j\le16/j^4$ by bounding two binomial factors by the central coefficient. Summing through 50 and bounding the remaining derivative tail by $64/50^2$ gives $B'(R)<2.5$, and the first ten terms give $A>0.18$.

At least half the probability lies on total sizes at most $4m$. A wall with too many neighbours retains that property after substitution. On its original side, the number of neighbours equals the subscript of the insertion that created it. The other side can be handled by turning the drawing through $180$ degrees. Using the independent letters from the five-move argument and a union bound, there are at most $2n\,8^{n-1}2^{-d}$ such records of size $n$.

If $q_m$ counts the unsuitable roots, unique recovery of the substitution gives

$$
\frac12 q_m A^m
\le \sum_{n\le4m}R^n\,2n\,8^{n-1}2^{-d}
=O(m^{-10}).
$$

Subtracting these roots proves the claim for a subsequence.

</details>

For one of these layouts, each side of a wall meets at most $Kd$ tiles, leaving out cuts inside $E$. Over all walls there are at most $4Km$ tile sides to consider. That gives at most $4K^2md$ candidate pairs.

Try $z=1,\ldots,M$ with $M=\lceil\sqrt{md}\rceil$. By the lemma, each pair meets at most once over all these trials. Fill the corner slot with $z$ horizontal strips. They add at most $2(z-1)$ new endpoints. For at least one choice, the number of crossings outside the children is at most

$$
b_m=\frac{4K^2md}{M}+2M=o(m).
$$

Choose the smallest $z$ giving the minimum number of outside crossings. The corner costs only $o(m)$ extra tiles, too. Why is this enough?

A final drawing with $c$ crossings has $2^c$ records. If one choice of root and children produces it with $b$ crossings inside the children, we can vary the markings at those $b$ crossings to obtain $2^b$ records. Different choices give disjoint sets of records because their generic root and children can be recovered. So this drawing can arise from at most $2^{b_m}$ choices in the construction.

Write $F_{\le K}(x)=\sum_{j=1}^K f_jx^j$. Weighting a drawing of $n$ tiles by $x^n$, we get

$$
F(x)\ge
\frac{A^{-m}}{2m^5}
F_{\le K}(x)^{m-1}
\min(1,x^M)\,2^{-b_m}.
$$

Whenever $F(x)$ is finite, taking $m$th roots along the subsequence gives $F_{\le K}(x)\le A$. This holds for every $K$, so $F(x)\le A$. That finishes the proposed reverse inequality and gives

$$
\boxed{F(1/\lambda)=B(1/8).}
$$

### How the numbers were obtained

The proposed identity lets us bound the same number from both sides. For a lower bound, count a subset of the drawings. If its generating polynomial exceeds $A$ at $1/L$, then $\lambda>L$. For an upper bound, count just a subset of the tree labels. This decreases the tree sum, increasing its reciprocal.

The calculation uses full counts through 16. For sizes 17 through 36 it uses partial counts, including stacks of strips with matching cuts and substitutions where a crossing is forced on a root wall. The size-18 root calculation was incomplete and contributes zero to that part of the bound.

The decimal estimate comes from a separate experiment. The AI sampled 331,760,000 insertion records in nine size ranges from 17 to 2,048, with 226,035 passing one of the two label tests. It weighted the sizes using the Baxter numbers and the trial value $x=0.1253201$ to estimate the missing part of $D(x)$. None of the proof steps above depends on this sample.

[Download the calculation files and reproduction instructions](/ai-math/files/equal-area-rectangles/calculations.zip)

For a quick check, start with the three moves at the corner or the seven-tile program. For the growth-rate claim, the most useful check would be to find a flaw in the proposed corner lemma, or a simpler way to prove it.
