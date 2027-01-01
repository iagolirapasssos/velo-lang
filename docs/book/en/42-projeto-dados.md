# Project: investigating data

A school snack bar wants to sell more and throw away less food. It has the sales of the last few days in a table. What do the numbers tell? This project joins CSV, dates, statistics and charts, and shows the work cycle of someone who analyzes data.

## 1. Getting to know the data

Before any calculation, look. How many lines? Which columns? Are there holes?

```velo
use csv
let RAW = """
date;product;quantity;price;weather
2027-03-01;juice;34;5,00;sun
2027-03-01;pastry;41;6,50;sun
2027-03-02;juice;12;5,00;rain
2027-03-02;pastry;44;6,50;rain
2027-03-02;chocolate;31;4,00;rain
2027-03-03;Juice;38;5,00;sun
2027-03-03;pastry;;6,50;sun
2027-03-03;chocolate;9;4,00;sun
2027-03-04;juice;15;5,00;rain
2027-03-04;pastry;47;6,50;rain
2027-03-04;chocolate;28;4,00;rain
2027-03-05;juice;41;5,00;sun
2027-03-05;pastry;390;6,50;sun
2027-03-05;chocolate;11;4,00;sun
""".strip()

let lines = csv.parse(RAW, {sep: ";"})
print(len(lines), "lines, columns:", keys(lines[0]).join(", "))
print(lines[0])
print("products:", lines.map(l => l.product).unique())
print("without a quantity:", lines.filter(l => l.quantity is not int).len())
print("largest quantity:", max(lines.map(l => l.quantity is int ? l.quantity : 0)))
```

```out
14 lines, columns: date, product, quantity, price, weather
{date: "2027-03-01", product: "juice", quantity: 34, price: "5,00", weather: "sun"}
products: ["juice", "pastry", "chocolate", "Juice"]
without a quantity: 1
largest quantity: 390
```

We have already found four problems: the price came as text with a comma, "Juice" and "juice" are the same product, one quantity is missing, and 390 pastries in one day looks like one zero too many.

## 2. Cleaning

Real-world data is dirty. Cleaning often takes longer than analyzing. The golden rule: **never change the original, and record every decision**.

```velo
use csv
let RAW = """
date;product;quantity;price;weather
2027-03-01;juice;34;5,00;sun
2027-03-03;Juice;38;5,00;sun
2027-03-03;pastry;;6,50;sun
2027-03-05;pastry;390;6,50;sun
""".strip()

var notes = []
fn clean(line, n) {
  let q = line.quantity
  if q is not int { notes.append("line {n}: no quantity, discarded"); return nil }
  if q > 200 { notes.append("line {n}: suspicious quantity {q}, discarded"); return nil }
  return {
    date: line.date, weather: line.weather, product: line.product.lower().strip(),
    quantity: q, price: float(str(line.price).replace(",", ".")),
  }
}
let sales = csv.parse(RAW, {sep: ";"}).map((l, i) => clean(l, i + 2)).filter(s => s != nil)
for s in sales { print(s) }
for n in notes { print("NOTE", n) }
```

```out
{date: "2027-03-01", weather: "sun", product: "juice", quantity: 34, price: 5}
{date: "2027-03-03", weather: "sun", product: "juice", quantity: 38, price: 5}
NOTE line 4: no quantity, discarded
NOTE line 5: suspicious quantity 390, discarded
```

Discarding the 390 is a **decision**, not a fact. Changing it to 39 would be guessing. The best thing would be to ask whoever wrote it down. With the note written, whoever reads the report can disagree.

## 3. Asking

With clean data, the `frame` library groups and sums up in one line what we would do with maps:

```velo
use frame

let t = frame.parse_csv("""
date,product,quantity,price,weather
2027-03-01,juice,34,5.0,sun
2027-03-01,pastry,41,6.5,sun
2027-03-02,juice,12,5.0,rain
2027-03-02,pastry,44,6.5,rain
2027-03-02,chocolate,31,4.0,rain
2027-03-03,juice,38,5.0,sun
2027-03-03,chocolate,9,4.0,sun
2027-03-04,juice,15,5.0,rain
2027-03-04,pastry,47,6.5,rain
2027-03-04,chocolate,28,4.0,rain
2027-03-05,juice,41,5.0,sun
2027-03-05,chocolate,11,4.0,sun
""".strip())

print(t.group("product").summary({sold: ["quantity", "sum"], per_day: ["quantity", "mean"]}).sort("-sold"))
print(t.group(["product", "weather"]).summary({per_day: ["quantity", "mean"]}))
```

```out
product    sold  per_day
juice       140       28
pastry      132       44
chocolate    79    19.75
(3 rows)
product    weather  per_day
juice      sun      37.6667
pastry     sun           41
juice      rain        13.5
pastry     rain        45.5
chocolate  rain        29.5
chocolate  sun           10
(6 rows)
```

The second table brings the discovery: juice sells three times more with sun, chocolate sells three times more with rain, and the pastry does not care about the weather.

## 4. Showing

One discovery, one chart. The title states the conclusion, and not the subject:

```velo live
use charts
print(charts.bar(["juice", "pastry", "chocolate"], {sun: [37.7, 41, 10], rain: [13.5, 45.5, 29.5]}, {
  title: "When it rains, chocolate takes the place of juice",
}))
```

## 5. Using

An analysis is only worth it if it changes a decision. A small helper suggests what to prepare tomorrow:

```velo
let average = {
  juice: {sun: 37.7, rain: 13.5},
  pastry: {sun: 41, rain: 45.5},
  chocolate: {sun: 10, rain: 29.5},
}
fn suggest(chance_of_rain, margin = 0.1) {
  var plan = {}
  for product, m in average {
    let expected = m.rain * chance_of_rain + m.sun * (1 - chance_of_rain)
    plan[product] = ceil(expected * (1 + margin))
  }
  return plan
}
for chance in [0.0, 0.5, 0.9] { print("rain {chance * 100:.0f}%:", suggest(chance)) }
```

```out
rain 0%: {juice: 42, pastry: 46, chocolate: 11}
rain 50%: {juice: 29, pastry: 48, chocolate: 22}
rain 90%: {juice: 18, pastry: 50, chocolate: 31}
```

## 6. Doubting

Before you celebrate, ask what could be wrong:

- **Five days is not much.** It may have been a coincidence. How many more days would be needed?
- **We only see what was sold.** If the juice ran out at ten in the morning, the demand was larger than the number shows.
- **Did anything else change?** If there was also a match at school on the rainy days, the weather may be innocent.

Writing the doubts next to the result does not weaken the work. It is what separates an analysis from a hunch with charts.

## The report

Finally, a short text, with the conclusion on the first line:

```velo
let sales = [{p: "juice", total: 700}, {p: "pastry", total: 858}, {p: "chocolate", total: 316}]
let all_sales = sales.map(s => s.total).sum()
print("""
On rainy days, prepare less juice and more chocolate.

Sales from March 1 to March 5: $ {all_sales:.2f}
{[" - {s.p}: $ {s.total:.2f} ({s.total / all_sales * 100:.0f}%)" for s in sales].join("\n")}

Limits: five days of data, two lines discarded because of writing mistakes.
""".strip())
```

```out
On rainy days, prepare less juice and more chocolate.

Sales from March 1 to March 5: $ 1874.00
 - juice: $ 700.00 (37%)
 - pastry: $ 858.00 (46%)
 - chocolate: $ 316.00 (17%)

Limits: five days of data, two lines discarded because of writing mistakes.
```

## Go further

1. Look for your city's open data (buses, rain, schools), download a CSV and repeat the six steps.
2. Make the program read the file and write the report to a `.md`, to run every week.
3. Turn the report into a page, with `template` and `charts`.

## What you have learned to do

- Look, clean, ask, show, use and doubt, in that order.
- Record decisions instead of hiding them.
- Write the conclusion first.

End of Part 6. In the next one, your programs get windows, buttons, colors and movement.
