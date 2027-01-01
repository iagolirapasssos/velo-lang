#include <bits/stdc++.h>
using namespace std;
double run(double* p, double* v, double* m, int n, int steps) {
  for (int s = 0; s < steps; s++) {
    for (int i = 0; i < n; i++)
      for (int j = i + 1; j < n; j++) {
        double dx = p[3 * i] - p[3 * j], dy = p[3 * i + 1] - p[3 * j + 1], dz = p[3 * i + 2] - p[3 * j + 2],
               d2 = dx * dx + dy * dy + dz * dz, g = 0.001 / (d2 * sqrt(d2));
        v[3 * i] -= dx * m[j] * g;
        v[3 * i + 1] -= dy * m[j] * g;
        v[3 * i + 2] -= dz * m[j] * g;
        v[3 * j] += dx * m[i] * g;
        v[3 * j + 1] += dy * m[i] * g;
        v[3 * j + 2] += dz * m[i] * g;
      }
    for (int i = 0; i < 3 * n; i++) p[i] += 0.001 * v[i];
  }
  return p[0] + v[1];
}
int main() {
  double p[15], v[15], m[5];
  for (int i = 0; i < 15; i++) {
    p[i] = sin(i * 1.3) * 9;
    v[i] = cos(i * 0.7);
  }
  for (int i = 0; i < 5; i++) m[i] = 1 + i;
  double best = 1e18;
  volatile double out = 0;
  for (int q = 0; q < 3; q++) {
    for (int i = 0; i < 15; i++) {
      p[i] = sin(i * 1.3) * 9;
      v[i] = cos(i * 0.7);
    }
    auto t = chrono::steady_clock::now();
    out = run(p, v, m, 5, 2000000);
    best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - t).count());
  }
  printf("%.3f %.17g\n", best, (double)out);
}
