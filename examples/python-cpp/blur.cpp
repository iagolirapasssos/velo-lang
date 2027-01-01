// blur INPUT OUTPUT SIDE TIMES: smooths a square image of doubles, kept in a file with nothing but the numbers
#include <cstdio>
#include <cstdlib>
#include <iostream>
#include <vector>
int main(int argc, char** argv) {
  if (argc != 5) { std::cerr << "blur INPUT OUTPUT SIDE TIMES"; return 1; }
  const size_t n = std::atoi(argv[3]), times = std::atoi(argv[4]);
  std::vector<double> a(n * n), b;
  FILE* in = std::fopen(argv[1], "rb");
  if (!in || std::fread(a.data(), sizeof(double), n * n, in) != n * n) { std::cerr << "cannot read " << argv[1]; return 1; }
  std::fclose(in);
  b = a;
  for (size_t t = 0; t < times; t++) {
    for (size_t i = 1; i + 1 < n; i++)
      for (size_t j = 1; j + 1 < n; j++)
        b[i * n + j] = (4 * a[i * n + j] + a[(i - 1) * n + j] + a[(i + 1) * n + j] + a[i * n + j - 1] + a[i * n + j + 1]) / 8;
    std::swap(a, b);
  }
  FILE* out = std::fopen(argv[2], "wb");
  if (!out || std::fwrite(a.data(), sizeof(double), n * n, out) != n * n) { std::cerr << "cannot write " << argv[2]; return 1; }
  std::fclose(out);
  std::cout << n * n * times;
}
