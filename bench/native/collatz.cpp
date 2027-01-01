#include <bits/stdc++.h>
using namespace std;
long long run(long long n) {
  long long best = 0;
  for (long long i = 1; i < n; i++) {
    long long x = i, k = 0;
    while (x != 1) {
      x = x % 2 == 0 ? x / 2 : 3 * x + 1;
      k++;
    }
    if (k > best) best = k;
  }
  return best;
}
int main() {
  double best = 1e18;
  volatile double out = 0;
  for (int q = 0; q < 3; q++) {
    auto t = chrono::steady_clock::now();
    out = run(1000000);
    best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - t).count());
  }
  printf("%.3f %.17g\n", best, (double)out);
}
