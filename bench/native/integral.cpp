#include <bits/stdc++.h>
using namespace std;
double run(long long n) {
  double h = 3.0 / n, s = 0;
  for (long long i = 0; i < n; i++) s += sin(h * (i + 0.5)) * exp(-h * i);
  return s * h;
}
int main() {
  double best = 1e18;
  volatile double out = 0;
  for (int q = 0; q < 3; q++) {
    auto t = chrono::steady_clock::now();
    out = run(20000000);
    best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - t).count());
  }
  printf("%.3f %.17g\n", best, (double)out);
}
