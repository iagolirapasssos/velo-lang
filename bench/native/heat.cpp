#include <bits/stdc++.h>
using namespace std;
double run(vector<vector<double>>& u, vector<vector<double>>& w, int steps) {
  int n = u.size();
  for (int s = 0; s < steps; s++) {
    for (int i = 1; i < n - 1; i++)
      for (int j = 1; j < n - 1; j++)
        w[i][j] = u[i][j] + 0.2 * (u[i - 1][j] + u[i + 1][j] + u[i][j - 1] + u[i][j + 1] - 4 * u[i][j]);
    for (int i = 1; i < n - 1; i++)
      for (int j = 1; j < n - 1; j++) u[i][j] = w[i][j];
  }
  return u[n / 2][n / 2];
}
vector<vector<double>> grid() {
  vector<vector<double>> g(300, vector<double>(300, 0.0));
  for (auto& x : g[100]) x = 1000;
  return g;
}
int main() {
  vector<vector<double>> u, w;
  double best = 1e18;
  volatile double out = 0;
  for (int q = 0; q < 3; q++) {
    auto t = chrono::steady_clock::now();
    out = (u = grid(), w = grid(), run(u, w, 1000));
    best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - t).count());
  }
  printf("%.3f %.17g\n", best, (double)out);
}
