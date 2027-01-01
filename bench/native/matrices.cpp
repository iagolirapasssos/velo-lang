#include <bits/stdc++.h>
using namespace std;
double run(const double* a, const double* b, double* c, int n) {
  for (int i = 0; i < n; i++)
    for (int k = 0; k < n; k++) {
      double w = a[i * n + k];
      for (int j = 0; j < n; j++) c[i * n + j] += w * b[k * n + j];
    }
  return c[7];
}
int main() {
  vector<double> A(250000), B(250000), C(250000);
  for (int i = 0; i < 250000; i++) {
    A[i] = sin(i * 1.3);
    B[i] = cos(i * 0.7);
  }
  double best = 1e18;
  volatile double out = 0;
  for (int q = 0; q < 3; q++) {
    auto t = chrono::steady_clock::now();
    out = (fill(C.begin(), C.end(), 0.0), run(A.data(), B.data(), C.data(), 500));
    best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - t).count());
  }
  printf("%.3f %.17g\n", best, (double)out);
}
