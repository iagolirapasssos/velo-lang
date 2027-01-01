#include <bits/stdc++.h>
using namespace std;
__attribute__((noinline)) long long run(long long n) { return n < 2 ? n : run(n - 1) + run(n - 2); }
int main() {
  double best = 1e18;
  volatile double out = 0;
  for (int q = 0; q < 3; q++) {
    auto t = chrono::steady_clock::now();
    out = run(38);
    best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - t).count());
  }
  printf("%.3f %.17g\n", best, (double)out);
}
