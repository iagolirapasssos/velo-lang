# Loops inside loops

A clock has one hand inside the other: for each hour, the minutes go all the way round. Loops can do the same.

## Rows and columns

```velo
for row in 1..=3 {
  for column in 1..=4 {
    print("({row},{column})", end: " ")
  }
  print()
}
```

```out
(1,1) (1,2) (1,3) (1,4)
(2,1) (2,2) (2,3) (2,4)
(3,1) (3,2) (3,3) (3,4)
```

For **each** turn of the outer loop, the inner one runs **completely**. Here that is 3 × 4 = 12 turns. The empty `print()`, outside the inner loop, starts a new line.

## The whole times table

```velo
for i in 1..=9 {
  for j in 1..=9 { print("{i * j:>3}", end: " ") }
  print()
}
```

```out
  1   2   3   4   5   6   7   8   9
  2   4   6   8  10  12  14  16  18
  3   6   9  12  15  18  21  24  27
  4   8  12  16  20  24  28  32  36
  5  10  15  20  25  30  35  40  45
  6  12  18  24  30  36  42  48  54
  7  14  21  28  35  42  49  56  63
  8  16  24  32  40  48  56  64  72
  9  18  27  36  45  54  63  72  81
```

Two lines of code did 81 sums. Careful, though: nested loops grow fast. A thousand by a thousand is already a million turns.

## Drawing with text

Drawings are great training, because the eye sees the mistake at once. The question is always the same: **on row number so-and-so, how many spaces and how many symbols?**

```velo
let height = 5
for i in 1..=height {
  print("*" * i)
}
```

```out
*
**
***
****
*****
```

A centered triangle. On row `i` there are `height - i` spaces and `2 * i - 1` stars:

```velo
let height = 5
for i in 1..=height {
  print(" " * (height - i) + "*" * (2 * i - 1))
}
print(" " * (height - 1) + "|")
```

```out
    *
   ***
  *****
 *******
*********
    |
```

A frame, in which each position decides what it is:

```velo
let width = 12
let height = 5
for y in 0..height {
  var line = ""
  for x in 0..width {
    let border = x == 0 or y == 0 or x == width - 1 or y == height - 1
    line += border ? "#" : "."
  }
  print(line)
}
```

```out
############
#..........#
#..........#
#..........#
############
```

This last way is the most powerful. Instead of thinking about how many symbols come next, we ask each point (x, y): "are you part of the drawing?". That is how graphics cards paint screens. Here is a circle, using the distance to the center:

```velo
let radius = 7
for y in -radius..=radius {
  var line = ""
  for x in -radius..=radius {
    let distance = sqrt(x ** 2 + y ** 2)
    line += distance <= radius + 0.3 ? "##" : "  "
  }
  print(line)
}
```

```out
          ##########
      ##################
    ######################
  ##########################
  ##########################
##############################
##############################
##############################
##############################
##############################
  ##########################
  ##########################
    ######################
      ##################
          ##########
```

## Finding combinations

Which positive whole numbers up to 20 form the sides of a right triangle, with a² + b² = c²?

```velo
for a in 1..=20 {
  for b in a..=20 {
    for c in b..=20 {
      if a ** 2 + b ** 2 == c ** 2 { print(a, b, c) }
    }
  }
}
```

```out
3 4 5
5 12 13
6 8 10
8 15 17
9 12 15
12 16 20
```

The second loop starts at `a`, and the third at `b`. That way we do not repeat the same trio in another order, and the program makes fewer turns. Thinking about **where to start** an inner loop is a saving that always pays off.

## Leaving two loops at once

`break` leaves only the loop it is in. To leave all of them, a clean way out is a function with `return`, which you will learn soon. For now, a flag variable solves it:

```velo
var found = false
for a in 1..100 {
  for b in 1..100 {
    if a * b == 1147 {
      print("{a} x {b}")
      found = true
      break
    }
  }
  if found { break }
}
```

```out
31 x 37
```

## The Mandelbrot set

This is one of the most beautiful drawings in mathematics. Each point of the screen repeats a calculation, and what matters is whether the result explodes or stays quiet. You do not need to understand the calculation to enjoy it: three loops and a few lines bring out a shape of infinite complexity.

```velo
for row in 0..21 {
  var text = ""
  for column in 0..61 {
    let cx = column / 61 * 3.2 - 2.2
    let cy = row / 20 * 2.4 - 1.2
    var x = 0.0
    var y = 0.0
    var turns = 0
    while x * x + y * y < 4 and turns < 60 {
      [x, y] = [x * x - y * y + cx, 2 * x * y + cy]
      turns += 1
    }
    text += turns == 60 ? "#" : turns > 8 ? "+" : turns > 4 ? "." : " "
  }
  print(text)
}
```

```out

                                    ......
                                   ....+++..
                                .....+++#++....
                             .......++####++......
                       .......++#+###########+++++..
                  ...........++#################++..
               ...++..++....++###################++..
            ......++#+###+++######################+..
          .....++++###############################...
    ###########################################++....
          .....++++###############################...
            ......++#+###+++######################+..
               ...++..++....++###################++..
                  ...........++#################++..
                       .......++#+###########+++++..
                             .......++####++......
                                .....+++#++....
                                   ....+++..
                                    ......
```

Make the `3.2` and the `2.4` smaller to zoom in, and change the `2.2` and the `1.2` to choose where to look. There is always more detail.

## Exercises

**1.** Draw an 8 by 8 chessboard, alternating `██` and two spaces.

<details><summary>See the answer</summary>

```velo
for y in 0..8 {
  var line = ""
  for x in 0..8 { line += (x + y) % 2 == 0 ? "██" : "  " }
  print(line)
}
```

```out
██  ██  ██  ██
  ██  ██  ██  ██
██  ██  ██  ██
  ██  ██  ██  ██
██  ██  ██  ██
  ██  ██  ██  ██
██  ██  ██  ██
  ██  ██  ██  ██
```

The sum of the row and the column is even in one color and odd in the other.

</details>

**2.** Show a diamond of height 9.

<details><summary>See the answer</summary>

```velo
let middle = 4
for y in -middle..=middle {
  let spaces = abs(y)
  print(" " * spaces + "*" * (2 * (middle - spaces) + 1))
}
```

```out
    *
   ***
  *****
 *******
*********
 *******
  *****
   ***
    *
```

</details>

**3.** Show all the prime numbers up to 60.

<details><summary>See the answer</summary>

```velo
for n in 2..=60 {
  var prime = true
  var d = 2
  while d * d <= n {
    if n % d == 0 { prime = false; break }
    d += 1
  }
  if prime { print(n, end: " ") }
}
print()
```

```out
2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 53 59
```

It is enough to test divisors up to the square root of the number. If `n = a × b`, one of the two is smaller than or equal to the root.

</details>

**4.** In how many ways can you pay 100 cents with coins of 10, 25 and 50?

<details><summary>See the answer</summary>

```velo
var ways = 0
for c50 in 0..=2 {
  for c25 in 0..=4 {
    let missing = 100 - c50 * 50 - c25 * 25
    if missing >= 0 and missing % 10 == 0 {
      print("{c50} of 50, {c25} of 25, {missing // 10} of 10")
      ways += 1
    }
  }
}
print(ways, "ways")
```

```out
0 of 50, 0 of 25, 10 of 10
0 of 50, 2 of 25, 5 of 10
0 of 50, 4 of 25, 0 of 10
1 of 50, 0 of 25, 5 of 10
1 of 50, 2 of 25, 0 of 10
2 of 50, 0 of 25, 0 of 10
6 ways
```

We do not need a loop for the 10-cent coins: they make up whatever is missing.

</details>

## Summary

- The inner loop runs completely for each turn of the outer one.
- To draw, ask each point whether it is part of the drawing.
- Choose carefully where the inner loop starts and you avoid repeated work.
