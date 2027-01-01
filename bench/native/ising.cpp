#include <bits/stdc++.h>
using namespace std;
long long run(long long* s, long long n, int steps, double t) {
  long long r = 12345;
  for (int q = 0; q < steps; q++)
    for (long long i = 0; i < n; i++)
      for (long long j = 0; j < n; j++) {
        long long c = s[i * n + j],
                  h = s[(i + 1) % n * n + j] + s[(i + n - 1) % n * n + j] + s[i * n + (j + 1) % n] +
                      s[i * n + (j + n - 1) % n],
                  d = 2 * c * h;
        r = (r * 16807) % 2147483647;
        if (d <= 0 || r / 2147483647.0 < exp(-d / t)) s[i * n + j] = -c;
      }
  long long m = 0;
  for (int i = 0; i < n * n; i++) m += s[i];
  return m;
}
int main() {
  vector<long long> s;
  double best = 1e18;
  volatile double out = 0;
  for (int q = 0; q < 3; q++) {
    auto t = chrono::steady_clock::now();
    out = (s.assign(10000, 1), run(s.data(), 100, 2000, 2.1));
    best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - t).count());
  }
  printf("%.3f %.17g\n", best, (double)out);
}
