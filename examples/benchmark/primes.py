# The same program as examples/19_benchmark.velo, in Python.
import time

limit = 2000000


def count_primes(n):
    sieve = [True] * (n + 1)
    sieve[0] = sieve[1] = False
    i = 2
    while i * i <= n:
        if sieve[i]:
            j = i * i
            while j <= n:
                sieve[j] = False
                j += i
        i += 1
    count = 0
    for k in range(n + 1):
        if sieve[k]:
            count += 1
    return count


t0 = time.perf_counter()
result = count_primes(limit)
print(f"Primes below {limit}: {result}")
print(f"Time inside the program: {(time.perf_counter() - t0) * 1000:.1f} ms")
