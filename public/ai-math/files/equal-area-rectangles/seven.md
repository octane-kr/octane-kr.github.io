# Seven equal-area rectangles

A verification note for [A189243](https://oeis.org/A189243). The convention distinguishes positions, including after rotations and reflections. Rescaling just one axis gives a bijection between the square and any prescribed nonsquare rectangle.

Run the standalone [Python check](verify7.py) with python -B verify7.py. Python's standard library suffices. No term of the sequence is used as input.

## Records and multiplicities

The corner construction of [Boros and Füredi, Rectangular Dissections of a Square (1988), §§3–5](https://users.renyi.hu/~furedi/PUBS3/furedi_071_boros_rectangle_dissections_1988.pdf) maintains the top list from right to left and the right list from top to bottom. Start with one tile. Trim the first $k$ tiles on either list by a common thin strip, then fill that strip with the new tile. This replaces those $k$ entries by one and prepends one tile to the other list. Try every admissible $k$ at each step. The areas are prescribed only at the end.

For any fixed record and any positive areas summing to 1 there is a unique realization. To check this, use the positive-width, positive-height domain of the internal wall coordinates. The area map is locally invertible. Indeed if the differential vanishes, then $h_i\dot w_i+w_i\dot h_i=0$ on every tile. The total area is constant so $\sum_i\dot w_i\dot h_i=0$, forcing every length variation to vanish. Paths along the tiles to the boundary then give zero variation of every coordinate. The image is open and relatively closed in the open area simplex, as a limit on the domain boundary has a zero area. Two solutions would have a coordinate midpoint where each area is at least its target by the arithmetic-geometric mean inequality. Their sum forces equality on every tile and the two solutions coincide.

On removing the upper-right tile, the junction at its lower-left corner tells which list to undo. Exactly at a four-way crossing both choices are possible. Neither choice changes any remaining crossing. Thus a dissection with $c$ crossings yields exactly $2^c$ records.

## How the numerical guesses are checked

Write $w_i,h_i$ for the proposed widths and heights after coordinates have been rounded using a common denominator $M$, and $w'_i,h'_i$ for the exact widths and heights. The proposed positive lengths realize the same record. Let $\delta_i=7w_ih_i-1$ and $p_i=w'_i/w_i$. Write $\delta=\max_i|\delta_i|$. The mixed quadratic term in the constant-total-area identity gives $\sum_i(w'_i-w_i)(h'_i-h_i)=0$. Hence

$$
 E=\sum_i(p_i-1)^2/p_i=-\sum_i\delta_i(p_i-1)
 \le\sqrt E\sqrt{\sum_i\delta_i^2p_i}.
$$

As $p_i\le 2+(p_i-1)^2/p_i$, this yields $E\le 14\delta^2/(1-\delta^2)$. The code checks $28\delta<1$. Thus $E<1$, $p_i<4$ and $|p_i-1|\le2\sqrt E\le12\delta$. The same applies to heights. Any coordinate is a sum along a monotone path of total length at most 1. The error per coordinate is therefore at most $12\delta$. The code evaluates this bound using integers.

When a pair of opposite tile corners cannot be separated by this bound, the program requires a rational solution with positive lengths and exactly the prescribed areas. The code also proves that rounding every coordinate to the nearest multiple of $2^{-16}$ cannot change under the error bound. Every dissection therefore gives only one such key. For each key the program checks that the crossing count is constant and the number of records equals exactly the multiplicity for one dissection. This rules out key collisions.

## Results

| Crossings | Records | Dissections |
|---:|---:|---:|
| 0 | 1794 | 1794 |
| 1 | 248 | 124 |
| 2 | 32 | 8 |
| Total | 2074 | 1926 |

For a nonsquare rectangle the orbit counts under its four symmetries, in sizes 1, 2 and 4, are 18, 134 and 410. They sum to 562 as in [A219861](https://oeis.org/A219861). For the square the orbit counts under its eight symmetries, in sizes 2, 4 and 8, are 9, 67 and 205. They sum to 281 as in [A108066](https://oeis.org/A108066). Both weighted sums give 1926.

This establishes the proposed replacement under the stated convention. The computation does not identify the source of the previous discrepancy.
