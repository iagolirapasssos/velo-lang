# Statistics and charts

The numbers in a table do not speak for themselves. Statistics sums them up, and a good chart shows them. Both can lie too, and knowing how is the best defense.

## The center

```velo
use stats
let salaries = [2100, 2300, 2300, 2500, 2700, 2900, 48000]
print("mean:   {stats.mean(salaries):.0f}")
print("median:", stats.median(salaries))
print("mode:  ", stats.mode(salaries))
```

```out
mean:   8971
median: 2500
mode:   2300
```

The mean says that people earn almost nine thousand. Nobody earns that. One value far from the others dragged the whole mean along. The **median**, the value in the middle, did not even notice. When you read "the average income", ask for the median.

## The spread

Two classes with the same average can be very different:

```velo
use stats
let class_a = [7, 7, 6.5, 7.5, 7, 7]
let class_b = [10, 4, 9.5, 3.5, 10, 5]
for [name, grades] in [["A", class_a], ["B", class_b]] {
  print("{name}: mean {stats.mean(grades):.1f}, deviation {stats.stdev(grades):.2f}, from {min(grades)} to {max(grades)}")
}
```

```out
A: mean 7.0, deviation 0.29, from 6.5 to 7.5
B: mean 7.0, deviation 2.87, from 3.5 to 10
```

The **standard deviation** measures how far the values usually stray from the mean. It is the square root of the mean of the squared distances:

```velo
use stats
fn deviation(xs) {
  let m = xs.avg()
  return sqrt(xs.map(x => (x - m) ** 2).avg())
}
print(deviation([10, 4, 9.5, 3.5, 10, 5]).round(4), stats.stdev([10, 4, 9.5, 3.5, 10, 5]).round(4))
```

```out
2.8723 2.8723
```

## The shape: histograms

How many values fall in each range? Let us add 3 dice, ten thousand times:

```velo
use random
random.seed(4)
var how_many = {}
for _ in 0..10000 {
  let sum = random.int(1, 6) + random.int(1, 6) + random.int(1, 6)
  how_many[sum] = (how_many[sum] ?? 0) + 1
}
for sum in 3..=18 { print("{sum:>2} {"█" * round((how_many[sum] ?? 0) / 40)}") }
```

```out
 3 █
 4 ███
 5 ███████
 6 ███████████
 7 █████████████████
 8 ████████████████████████
 9 ██████████████████████████████
10 ███████████████████████████████
11 ███████████████████████████████
12 █████████████████████████████
13 ████████████████████████
14 ██████████████████
15 ████████████
16 ███████
17 ███
18 █
```

This mountain is the **normal curve**. It appears whenever many small chances add up: heights, measurement errors, grades.

## Relationships

Do people who study more get better grades? **Correlation** goes from -1 (one goes up, the other goes down) to 1 (they go up together). Close to zero, there is no straight-line relationship.

```velo
use stats
let hours = [1, 2, 3, 4, 5, 6, 7, 8]
let grades = [4.0, 4.5, 5.5, 5.0, 6.5, 7.5, 7.0, 9.0]
print("correlation {stats.correlation(hours, grades):.3f}")
let line = stats.linear_regression(hours, grades)
print("grade = {line.intercept:.2f} + {line.slope:.2f} x hours")
print("prediction for 9 hours: {line.intercept + line.slope * 9:.1f}")
```

```out
correlation 0.952
grade = 3.18 + 0.65 x hours
prediction for 9 hours: 9.1
```

**Regression** found the line closest to the points. Be careful when using it far from the data: with 20 hours, it predicts a grade of 16.

And the most important warning in statistics: **correlation is not cause**. In summer, ice cream sales and drownings both go up. The ice cream is innocent. The heat causes both.

## Charts

The `charts` library makes charts as images. Here on the page, the result appears drawn:

```velo live
use charts
print(charts.bar(["Jan", "Feb", "Mar", "Apr", "May"], [12, 18, 9, 24, 21], {title: "Books read by the class"}))
```

```velo live
use charts
print(charts.line(["Mon", "Tue", "Wed", "Thu", "Fri"], {morning: [18, 19, 21, 20, 22], afternoon: [27, 29, 31, 28, 30]}, {title: "Temperature"}))
```

```velo live
use charts
use random
random.seed(2)
let points = [[x, 2 + 0.8 * x + random.gauss(0, 1)] for x in 0..20]
print(charts.scatter(points, {title: "Hours of study and grade", x_title: "hours"}))
```

### Choosing the chart

| Question | Chart |
|---|---|
| Who has more? | bars |
| How did it change over time? | line |
| How are two measures related? | points |
| How are the values distributed? | histogram |
| What part of the whole? | stacked bars, or a pie with two or three slices |

### How a chart lies

The most common trick is cutting the axis. Look at the same two numbers, 50 and 52, drawn starting from zero and starting from 49:

```velo
for [title, base] in [["starting at zero", 0], ["starting at 49", 49]] {
  print(title)
  for [name, v] in [["brand A", 50], ["brand B", 52]] {
    print("  {name} {"█" * round((v - base) * 40 / (52 - base))} {v}")
  }
}
```

```out
starting at zero
  brand A ██████████████████████████████████████ 50
  brand B ████████████████████████████████████████ 52
starting at 49
  brand A █████████████ 50
  brand B ████████████████████████████████████████ 52
```

In the second, B looks like three times A. The numbers did not change. With bars, always start at zero.

## Simulating to understand: the confidence interval

A survey asked 400 people, and 52% prefer blue. Is blue ahead? Let us suppose that the truth is **50%** and see what surveys like this usually give:

```velo
use random
random.seed(9)
let results = sorted([[random.bool(0.5) ? 1 : 0 for _ in 0..400].sum() / 4 for _ in 0..2000])
print("95 out of 100 surveys would give between {results[50]:.1f}% and {results[1949]:.1f}%")
print("they would give 52% or more: {results.filter(r => r >= 52).len() / 20:.0f}% of the time")
```

```out
95 out of 100 surveys would give between 45.0% and 54.8%
they would give 52% or more: 21% of the time
```

Even with a true tie, 52% would appear often. The survey proves nothing. That is what they mean by "a margin of error of five points". You have just done a **hypothesis test** without a single formula.

## Exercises

**1.** What is the chance that, in a class of 30 people, two share a birthday? Simulate it.

<details><summary>See the answer</summary>

```velo
use random
random.seed(6)
fn repeats(n) {
  let days = [random.int(1, 365) for _ in 0..n]
  return len(set(days)) < n
}
for n in [10, 23, 30, 50] {
  print("{n} people: {[repeats(n) ? 1 : 0 for _ in 0..4000].avg() * 100:.0f}%")
}
```

```out
10 people: 12%
23 people: 50%
30 people: 69%
50 people: 97%
```

With 23 people it is already fifty-fifty. Almost nobody believes it before seeing it.

</details>

**2.** Calculate the median and the mean of the response times `[80, 95, 90, 100, 85, 4000]`. Which one would you show your boss? And what would you be hiding by showing only that one?

<details><summary>See the answer</summary>

```velo
use stats
let t = [80, 95, 90, 100, 85, 4000]
print(stats.median(t), stats.mean(t), max(t))
```

```out
92.5 741.666666666667 4000
```

The median, 92.5, shows the common experience. But it hides that one person waited four seconds. That is why people who look after systems watch the median **and** the worst cases.

</details>

**3.** Estimate π by throwing points at random on a square and counting how many fall inside the circle.

<details><summary>See the answer</summary>

```velo
use random
random.seed(1)
let n = 200000
var inside = 0
for _ in 0..n { if random.float() ** 2 + random.float() ** 2 <= 1 { inside += 1 } }
print((4 * inside / n).round(2))
```

```out
3.14
```

The quarter circle takes up π/4 of the square.

</details>

## Summary

- The median for data with extreme values, the deviation for the spread.
- Correlation is not cause.
- Bars start at zero.
- When in doubt, simulate: chance produces more patterns than it seems.
