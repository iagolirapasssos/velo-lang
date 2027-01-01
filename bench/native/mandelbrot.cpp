#include <bits/stdc++.h>
using namespace std;
long long run(long long n) {
  long long total = 0;
  for (long long y = 0; y < n; y++)
    for (long long x = 0; x < n; x++) {
      double cr = 2.0 * x / n - 1.5, ci = 2.0 * y / n - 1, a = 0, b = 0;
      long long k = 0;
      while (k < 200 && a * a + b * b <= 4) {
        double t = a * a - b * b + cr;
        b = 2 * a * b + ci;
        a = t;
        k++;
      }
      total += k;
    }
  return total;
}
int main() {
  double best = 1e18;
  volatile double out = 0;
  for (int q = 0; q < 3; q++) {
    auto t = chrono::steady_clock::now();
    out = run(1000);
    best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - t).count());
  }
  printf("%.3f %.17g\n", best, (double)out);
}
