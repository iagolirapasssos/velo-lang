#include <bits/stdc++.h>
using namespace std;
double run(const double* x, const double* y, int n, int r) {
  double t = 0;
  for (int k = 0; k < r; k++)
    for (int i = 0; i < n; i++) t += x[i] * y[i];
  return t;
}
int main() {
  vector<double> A(4000), B(4000);
  for (int i = 0; i < 4000; i++) {
    A[i] = sin(i * 1.3);
    B[i] = cos(i * 0.7);
  }
  double best = 1e18;
  volatile double out = 0;
  for (int q = 0; q < 3; q++) {
    auto t = chrono::steady_clock::now();
    out = run(A.data(), B.data(), 4000, 100000);
    best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - t).count());
  }
  printf("%.3f %.17g\n", best, (double)out);
}
