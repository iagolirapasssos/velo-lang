// The same program as examples/19_benchmark.velo, in C++.
#include <chrono>
#include <cstdio>
#include <vector>

int count_primes(int n) {
  std::vector<bool> sieve(n + 1, true);
  sieve[0] = sieve[1] = false;
  for (long long i = 2; i * i <= n; i++)
    if (sieve[i])
      for (long long j = i * i; j <= n; j += i) sieve[j] = false;
  int count = 0;
  for (int k = 0; k <= n; k++)
    if (sieve[k]) count++;
  return count;
}

int main() {
  const int limit = 2000000;
  auto t0 = std::chrono::steady_clock::now();
  int result = count_primes(limit);
  double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t0).count();
  std::printf("Primes below %d: %d\n", limit, result);
  std::printf("Time inside the program: %.1f ms\n", ms);
  return 0;
}
