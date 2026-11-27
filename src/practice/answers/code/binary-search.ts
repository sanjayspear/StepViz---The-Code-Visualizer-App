// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in binary-search, per language. The explanations are hand-written in ../binary-search.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  171: {
    code: {
      python: `def binary_search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      javascript: `function binarySearch(nums, target) {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
      java: `static int binarySearch(int[] nums, int target) {
    int low = 0;
    int high = nums.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
      cpp: `int binarySearch(vector<int>& nums, int target) {
    int low = 0;
    int high = nums.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
      c: `int binarySearch(int nums[], int n, int target) {
    int low = 0;
    int high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  172: {
    code: {
      python: `def search_insert(nums, target):
    low, high = 0, len(nums)
    while low < high:
        mid = (low + high) // 2
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid
    return low`,
      javascript: `function searchInsert(nums, target) {
  let low = 0;
  let high = nums.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] < target) low = mid + 1;
    else high = mid;
  }
  return low;
}`,
      java: `static int searchInsert(int[] nums, int target) {
    int low = 0;
    int high = nums.length;
    while (low < high) {
        int mid = (low + high) / 2;
        if (nums[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}`,
      cpp: `int lowerBound(vector<int>& nums, int target) {
    int low = 0;
    int high = nums.size();
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}

int searchInsert(vector<int>& nums, int target) {
    return lowerBound(nums, target);
}`,
      c: `int searchInsert(int nums[], int n, int target) {
    int low = 0;
    int high = n;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  173: {
    code: {
      python: `def count_occurrences(nums, target):
    def first_at_least(x):
        low, high = 0, len(nums)
        while low < high:
            mid = (low + high) // 2
            if nums[mid] < x:
                low = mid + 1
            else:
                high = mid
        return low
    return first_at_least(target + 1) - first_at_least(target)`,
      javascript: `function countOccurrences(nums, target) {
  const firstAtLeast = (x) => {
    let low = 0;
    let high = nums.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (nums[mid] < x) low = mid + 1;
      else high = mid;
    }
    return low;
  };
  return firstAtLeast(target + 1) - firstAtLeast(target);
}`,
      java: `static int firstAtLeast(int[] nums, int x) {
    int low = 0;
    int high = nums.length;
    while (low < high) {
        int mid = (low + high) / 2;
        if (nums[mid] < x) low = mid + 1;
        else high = mid;
    }
    return low;
}

static int countOccurrences(int[] nums, int target) {
    return firstAtLeast(nums, target + 1) - firstAtLeast(nums, target);
}`,
      cpp: `int lowerBound(vector<int>& nums, int target) {
    int low = 0;
    int high = nums.size();
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}

int countOccurrences(vector<int>& nums, int target) {
    return lowerBound(nums, target + 1) - lowerBound(nums, target);
}`,
      c: `int lowerBound(int nums[], int n, int target) {
    int low = 0;
    int high = n;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}

int countOccurrences(int nums[], int n, int target) {
    return lowerBound(nums, n, target + 1) - lowerBound(nums, n, target);
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  174: {
    code: {
      python: `def floor_sqrt(n):
    low, high, answer = 0, n, 0
    while low <= high:
        mid = (low + high) // 2
        if mid * mid <= n:
            answer = mid
            low = mid + 1
        else:
            high = mid - 1
    return answer`,
      javascript: `function floorSqrt(n) {
  let low = 0;
  let high = n;
  let answer = 0;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (mid * mid <= n) {
      answer = mid;
      low = mid + 1;
    } else high = mid - 1;
  }
  return answer;
}`,
      java: `static int floorSqrt(int n) {
    long low = 0;
    long high = n;
    long answer = 0;
    while (low <= high) {
        long mid = (low + high) / 2;
        if (mid * mid <= n) {
            answer = mid;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return (int) answer;
}`,
      cpp: `int floorSqrt(int n) {
    long long low = 0;
    long long high = n;
    long long best = 0;
    while (low <= high) {
        long long mid = low + (high - low) / 2;
        if (mid * mid <= n) {
            best = mid;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return best;
}`,
      c: `int floorSqrt(int n) {
    long long low = 0;
    long long high = n;
    long long best = 0;
    while (low <= high) {
        long long mid = low + (high - low) / 2;
        if (mid * mid <= n) {
            best = mid;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return (int) best;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  175: {
    code: {
      python: `def is_perfect_square(n):
    low, high = 1, n
    while low <= high:
        mid = (low + high) // 2
        if mid * mid == n:
            return True
        if mid * mid < n:
            low = mid + 1
        else:
            high = mid - 1
    return False`,
      javascript: `function isPerfectSquare(n) {
  let low = 1;
  let high = n;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (mid * mid === n) return true;
    if (mid * mid < n) low = mid + 1;
    else high = mid - 1;
  }
  return false;
}`,
      java: `static boolean isPerfectSquare(int n) {
    long low = 1;
    long high = n;
    while (low <= high) {
        long mid = (low + high) / 2;
        if (mid * mid == n) return true;
        if (mid * mid < n) low = mid + 1;
        else high = mid - 1;
    }
    return false;
}`,
      cpp: `bool isPerfectSquare(int n) {
    long long low = 1;
    long long high = n;
    while (low <= high) {
        long long mid = low + (high - low) / 2;
        long long sq = mid * mid;
        if (sq == n) return true;
        if (sq < n) low = mid + 1;
        else high = mid - 1;
    }
    return false;
}`,
      c: `bool isPerfectSquare(int n) {
    long long low = 1;
    long long high = n;
    while (low <= high) {
        long long mid = low + (high - low) / 2;
        long long sq = mid * mid;
        if (sq == n) return true;
        if (sq < n) low = mid + 1;
        else high = mid - 1;
    }
    return false;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  176: {
    code: {
      python: `def guess_number(n, guess):
    low, high = 1, n
    while low <= high:
        mid = (low + high) // 2
        r = guess(mid)
        if r == 0:
            return mid
        if r < 0:
            high = mid - 1
        else:
            low = mid + 1`,
      javascript: `function guessNumber(n, guess) {
  let low = 1;
  let high = n;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const r = guess(mid);
    if (r === 0) return mid;
    if (r < 0) high = mid - 1;
    else low = mid + 1;
  }
}`,
      java: `static int guessNumber(int n, Guesser g) {
    int low = 1;
    int high = n;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        int r = g.guess(mid);
        if (r == 0) return mid;
        if (r < 0) high = mid - 1;
        else low = mid + 1;
    }
    return -1;
}`,
      cpp: `int guessNumber(int n, Guesser g) {
    int low = 1;
    int high = n;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        int r = g.guess(mid);
        if (r == 0) return mid;
        if (r < 0) high = mid - 1;
        else low = mid + 1;
    }
    return -1;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
    },
  },
  177: {
    code: {
      python: `def first_bad_version(n, is_bad):
    low, high = 1, n
    while low < high:
        mid = (low + high) // 2
        if is_bad(mid):
            high = mid
        else:
            low = mid + 1
    return low`,
      javascript: `function firstBadVersion(n, isBad) {
  let low = 1;
  let high = n;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (isBad(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
      java: `static int firstBadVersion(int n, VersionChecker checker) {
    int low = 1;
    int high = n;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (checker.isBad(mid)) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
      cpp: `int firstBadVersion(int n, VersionChecker checker) {
    int low = 1;
    int high = n;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (checker.isBad(mid)) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
    },
  },
  178: {
    code: {
      python: `def next_letter(letters, target):
    low, high = 0, len(letters)
    while low < high:
        mid = (low + high) // 2
        if letters[mid] <= target:
            low = mid + 1
        else:
            high = mid
    return letters[low % len(letters)]`,
      javascript: `function nextLetter(letters, target) {
  let low = 0;
  let high = letters.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (letters[mid] <= target) low = mid + 1;
    else high = mid;
  }
  return letters[low % letters.length];
}`,
      java: `static char nextLetter(char[] letters, char target) {
    int low = 0;
    int high = letters.length;
    while (low < high) {
        int mid = (low + high) / 2;
        if (letters[mid] <= target) low = mid + 1;
        else high = mid;
    }
    return letters[low % letters.length];
}`,
      cpp: `char nextLetter(vector<char>& letters, char target) {
    int low = 0;
    int high = letters.size();
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (letters[mid] <= target) low = mid + 1;
        else high = mid;
    }
    return low == letters.size() ? letters[0] : letters[low];
}`,
      c: `char nextLetter(char letters[], int n, char target) {
    int low = 0;
    int high = n;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (letters[mid] <= target) low = mid + 1;
        else high = mid;
    }
    return low == n ? letters[0] : letters[low];
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  179: {
    code: {
      python: `def search_range(nums, target):
    def edge(leftmost):
        low, high, found = 0, len(nums) - 1, -1
        while low <= high:
            mid = (low + high) // 2
            if nums[mid] == target:
                found = mid
                if leftmost:
                    high = mid - 1
                else:
                    low = mid + 1
            elif nums[mid] < target:
                low = mid + 1
            else:
                high = mid - 1
        return found
    return [edge(True), edge(False)]`,
      javascript: `function searchRange(nums, target) {
  const edge = (leftmost) => {
    let low = 0;
    let high = nums.length - 1;
    let found = -1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (nums[mid] === target) {
        found = mid;
        if (leftmost) high = mid - 1;
        else low = mid + 1;
      } else if (nums[mid] < target) low = mid + 1;
      else high = mid - 1;
    }
    return found;
  };
  return [edge(true), edge(false)];
}`,
      java: `static int edge(int[] nums, int target, boolean leftmost) {
    int low = 0;
    int high = nums.length - 1;
    int found = -1;
    while (low <= high) {
        int mid = (low + high) / 2;
        if (nums[mid] == target) {
            found = mid;
            if (leftmost) high = mid - 1;
            else low = mid + 1;
        } else if (nums[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return found;
}

static int[] searchRange(int[] nums, int target) {
    return new int[] {edge(nums, target, true), edge(nums, target, false)};
}`,
      cpp: `int lowerBound(vector<int>& nums, int target) {
    int low = 0;
    int high = nums.size();
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}

vector<int> searchRange(vector<int>& nums, int target) {
    int first = lowerBound(nums, target);
    vector<int> out;
    if (first == nums.size() || nums[first] != target) {
        out.push_back(-1);
        out.push_back(-1);
        return out;
    }
    out.push_back(first);
    out.push_back(lowerBound(nums, target + 1) - 1);
    return out;
}`,
    },
  },
  180: {
    code: {
      python: `def find_peak(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] < nums[mid + 1]:
            low = mid + 1
        else:
            high = mid
    return low`,
      javascript: `function findPeak(nums) {
  let low = 0;
  let high = nums.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] < nums[mid + 1]) low = mid + 1;
    else high = mid;
  }
  return low;
}`,
      java: `static int findPeak(int[] nums) {
    int low = 0;
    int high = nums.length - 1;
    while (low < high) {
        int mid = (low + high) / 2;
        if (nums[mid] < nums[mid + 1]) low = mid + 1;
        else high = mid;
    }
    return low;
}`,
      cpp: `int findPeak(vector<int>& nums) {
    int low = 0;
    int high = nums.size() - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] < nums[mid + 1]) low = mid + 1;
        else high = mid;
    }
    return low;
}`,
      c: `int findPeak(int nums[], int n) {
    int low = 0;
    int high = n - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] < nums[mid + 1]) low = mid + 1;
        else high = mid;
    }
    return low;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  181: {
    code: {
      python: `def search_rotated(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        if nums[low] <= nums[mid]:
            if nums[low] <= target < nums[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            if nums[mid] < target <= nums[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1`,
      javascript: `function searchRotated(nums, target) {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] === target) return mid;
    if (nums[low] <= nums[mid]) {
      if (nums[low] <= target && target < nums[mid]) high = mid - 1;
      else low = mid + 1;
    } else if (nums[mid] < target && target <= nums[high]) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
      java: `static int searchRotated(int[] nums, int target) {
    int low = 0;
    int high = nums.length - 1;
    while (low <= high) {
        int mid = (low + high) / 2;
        if (nums[mid] == target) return mid;
        if (nums[low] <= nums[mid]) {
            if (nums[low] <= target && target < nums[mid]) high = mid - 1;
            else low = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return -1;
}`,
      cpp: `int searchRotated(vector<int>& nums, int target) {
    int low = 0;
    int high = nums.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[low] <= nums[mid]) {
            if (nums[low] <= target && target < nums[mid]) high = mid - 1;
            else low = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return -1;
}`,
      c: `int searchRotated(int nums[], int n, int target) {
    int low = 0;
    int high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[low] <= nums[mid]) {
            if (nums[low] <= target && target < nums[mid]) high = mid - 1;
            else low = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return -1;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  182: {
    code: {
      python: `def find_min_rotated(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] > nums[high]:
            low = mid + 1
        else:
            high = mid
    return nums[low]`,
      javascript: `function findMinRotated(nums) {
  let low = 0;
  let high = nums.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] > nums[high]) low = mid + 1;
    else high = mid;
  }
  return nums[low];
}`,
      java: `static int findMinRotated(int[] nums) {
    int low = 0;
    int high = nums.length - 1;
    while (low < high) {
        int mid = (low + high) / 2;
        if (nums[mid] > nums[high]) low = mid + 1;
        else high = mid;
    }
    return nums[low];
}`,
      cpp: `int findMinRotated(vector<int>& nums) {
    int low = 0;
    int high = nums.size() - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] > nums[high]) low = mid + 1;
        else high = mid;
    }
    return nums[low];
}`,
      c: `int findMinRotated(int nums[], int n) {
    int low = 0;
    int high = n - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] > nums[high]) low = mid + 1;
        else high = mid;
    }
    return nums[low];
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  183: {
    code: {
      python: `def search_matrix(matrix, target):
    if not matrix or not matrix[0]:
        return False
    r, c = 0, len(matrix[0]) - 1
    while r < len(matrix) and c >= 0:
        v = matrix[r][c]
        if v == target:
            return True
        if v > target:
            c -= 1
        else:
            r += 1
    return False`,
      javascript: `function searchMatrix(matrix, target) {
  if (matrix.length === 0 || matrix[0].length === 0) return false;
  let r = 0;
  let c = matrix[0].length - 1;
  while (r < matrix.length && c >= 0) {
    const v = matrix[r][c];
    if (v === target) return true;
    if (v > target) c--;
    else r++;
  }
  return false;
}`,
      java: `static boolean searchMatrix(int[][] matrix, int target) {
    if (matrix.length == 0 || matrix[0].length == 0) return false;
    int r = 0;
    int c = matrix[0].length - 1;
    while (r < matrix.length && c >= 0) {
        int v = matrix[r][c];
        if (v == target) return true;
        if (v > target) c--;
        else r++;
    }
    return false;
}`,
      cpp: `bool searchMatrix(vector<vector<int>>& matrix, int target) {
    if (matrix.empty()) return false;
    int r = 0;
    int c = matrix[0].size() - 1;
    while (r < matrix.size() && c >= 0) {
        if (matrix[r][c] == target) return true;
        if (matrix[r][c] > target) c--;
        else r++;
    }
    return false;
}`,
    },
  },
  184: {
    code: {
      python: `def single_in_sorted(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if mid % 2 == 1:
            mid -= 1
        if nums[mid] == nums[mid + 1]:
            low = mid + 2
        else:
            high = mid
    return nums[low]`,
      javascript: `function singleInSorted(nums) {
  let low = 0;
  let high = nums.length - 1;
  while (low < high) {
    let mid = Math.floor((low + high) / 2);
    if (mid % 2 === 1) mid--;
    if (nums[mid] === nums[mid + 1]) low = mid + 2;
    else high = mid;
  }
  return nums[low];
}`,
      java: `static int singleInSorted(int[] nums) {
    int low = 0;
    int high = nums.length - 1;
    while (low < high) {
        int mid = (low + high) / 2;
        if (mid % 2 == 1) mid--;
        if (nums[mid] == nums[mid + 1]) low = mid + 2;
        else high = mid;
    }
    return nums[low];
}`,
      cpp: `int singleInSorted(vector<int>& nums) {
    int low = 0;
    int high = nums.size() - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (mid % 2 == 1) mid--;
        if (nums[mid] == nums[mid + 1]) low = mid + 2;
        else high = mid;
    }
    return nums[low];
}`,
      c: `int singleInSorted(int nums[], int n) {
    int low = 0;
    int high = n - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (mid % 2 == 1) mid--;
        if (nums[mid] == nums[mid + 1]) low = mid + 2;
        else high = mid;
    }
    return nums[low];
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  185: {
    code: {
      python: `def min_eating_speed(piles, h):
    low, high = 1, max(piles)
    while low < high:
        k = (low + high) // 2
        hours = sum((p + k - 1) // k for p in piles)
        if hours <= h:
            high = k
        else:
            low = k + 1
    return low`,
      javascript: `function minEatingSpeed(piles, h) {
  let low = 1;
  let high = Math.max(...piles);
  while (low < high) {
    const k = Math.floor((low + high) / 2);
    let hours = 0;
    for (const p of piles) hours += Math.ceil(p / k);
    if (hours <= h) high = k;
    else low = k + 1;
  }
  return low;
}`,
      java: `static int minEatingSpeed(int[] piles, int h) {
    int low = 1;
    int high = 0;
    for (int p : piles) high = Math.max(high, p);
    while (low < high) {
        int k = low + (high - low) / 2;
        long hours = 0;
        for (int p : piles) hours += (p + k - 1) / k;
        if (hours <= h) high = k;
        else low = k + 1;
    }
    return low;
}`,
      cpp: `int minEatingSpeed(vector<int>& piles, int h) {
    int low = 1;
    int high = 1;
    for (int p : piles) high = max(high, p);
    while (low < high) {
        int mid = low + (high - low) / 2;
        long long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
      c: `int minEatingSpeed(int piles[], int n, int h) {
    int low = 1;
    int high = 1;
    for (int i = 0; i < n; i++) {
        if (piles[i] > high) high = piles[i];
    }
    while (low < high) {
        int mid = low + (high - low) / 2;
        long long hours = 0;
        for (int i = 0; i < n; i++) hours += (piles[i] + mid - 1) / mid;
        if (hours <= h) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  186: {
    code: {
      python: `def ship_within_days(weights, days):
    def days_needed(cap):
        count, load = 1, 0
        for w in weights:
            if load + w > cap:
                count += 1
                load = 0
            load += w
        return count
    low, high = max(weights), sum(weights)
    while low < high:
        mid = (low + high) // 2
        if days_needed(mid) <= days:
            high = mid
        else:
            low = mid + 1
    return low`,
      javascript: `function shipWithinDays(weights, days) {
  const daysNeeded = (cap) => {
    let count = 1;
    let load = 0;
    for (const w of weights) {
      if (load + w > cap) {
        count++;
        load = 0;
      }
      load += w;
    }
    return count;
  };
  let low = Math.max(...weights);
  let high = weights.reduce((a, b) => a + b, 0);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (daysNeeded(mid) <= days) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
      java: `static int daysNeeded(int[] weights, int cap) {
    int count = 1;
    int load = 0;
    for (int w : weights) {
        if (load + w > cap) {
            count++;
            load = 0;
        }
        load += w;
    }
    return count;
}

static int shipWithinDays(int[] weights, int days) {
    int low = 0;
    int high = 0;
    for (int w : weights) {
        low = Math.max(low, w);
        high += w;
    }
    while (low < high) {
        int mid = (low + high) / 2;
        if (daysNeeded(weights, mid) <= days) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
      cpp: `int shipWithinDays(vector<int>& weights, int days) {
    int low = 0;
    int high = 0;
    for (int w : weights) {
        low = max(low, w);
        high += w;
    }
    while (low < high) {
        int mid = low + (high - low) / 2;
        int need = 1;
        int load = 0;
        for (int w : weights) {
            if (load + w > mid) {
                need++;
                load = 0;
            }
            load += w;
        }
        if (need <= days) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
      c: `int shipWithinDays(int weights[], int n, int days) {
    int low = 0;
    int high = 0;
    for (int i = 0; i < n; i++) {
        if (weights[i] > low) low = weights[i];
        high += weights[i];
    }
    while (low < high) {
        int mid = low + (high - low) / 2;
        int need = 1;
        int load = 0;
        for (int i = 0; i < n; i++) {
            if (load + weights[i] > mid) {
                need++;
                load = 0;
            }
            load += weights[i];
        }
        if (need <= days) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  187: {
    code: {
      python: `def kth_smallest_matrix(matrix, k):
    n = len(matrix)
    def count_at_most(x):
        r, c, count = n - 1, 0, 0
        while r >= 0 and c < n:
            if matrix[r][c] <= x:
                count += r + 1
                c += 1
            else:
                r -= 1
        return count
    low, high = matrix[0][0], matrix[-1][-1]
    while low < high:
        mid = (low + high) // 2
        if count_at_most(mid) >= k:
            high = mid
        else:
            low = mid + 1
    return low`,
      javascript: `function kthSmallestMatrix(matrix, k) {
  const n = matrix.length;
  const countAtMost = (x) => {
    let r = n - 1;
    let c = 0;
    let count = 0;
    while (r >= 0 && c < n) {
      if (matrix[r][c] <= x) {
        count += r + 1;
        c++;
      } else r--;
    }
    return count;
  };
  let low = matrix[0][0];
  let high = matrix[n - 1][n - 1];
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (countAtMost(mid) >= k) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
      java: `static int countAtMost(int[][] matrix, int x) {
    int n = matrix.length;
    int r = n - 1;
    int c = 0;
    int count = 0;
    while (r >= 0 && c < n) {
        if (matrix[r][c] <= x) {
            count += r + 1;
            c++;
        } else {
            r--;
        }
    }
    return count;
}

static int kthSmallestMatrix(int[][] matrix, int k) {
    int n = matrix.length;
    int low = matrix[0][0];
    int high = matrix[n - 1][n - 1];
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (countAtMost(matrix, mid) >= k) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
      cpp: `int kthSmallestMatrix(vector<vector<int>>& matrix, int k) {
    int n = matrix.size();
    int low = matrix[0][0];
    int high = matrix[n - 1][n - 1];
    while (low < high) {
        int mid = low + (high - low) / 2;
        int count = 0;
        int c = n - 1;
        for (int r = 0; r < n; r++) {
            while (c >= 0 && matrix[r][c] > mid) c--;
            count += c + 1;
        }
        if (count >= k) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    },
  },
  188: {
    code: {
      python: `def search_unknown(reader, target):
    high = 1
    while reader.get(high) < target:
        high *= 2
    low = high // 2
    while low <= high:
        mid = (low + high) // 2
        v = reader.get(mid)
        if v == target:
            return mid
        if v < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      javascript: `function searchUnknown(reader, target) {
  let high = 1;
  while (reader.get(high) < target) high *= 2;
  let low = Math.floor(high / 2);
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const v = reader.get(mid);
    if (v === target) return mid;
    if (v < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
      java: `static int searchUnknown(Reader reader, int target) {
    int high = 1;
    while (reader.get(high) < target) high *= 2;
    int low = high / 2;
    while (low <= high) {
        int mid = (low + high) / 2;
        int v = reader.get(mid);
        if (v == target) return mid;
        if (v < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
      cpp: `int searchUnknown(Reader reader, int target) {
    int high = 1;
    while (reader.get(high) < target) high *= 2;
    int low = high / 2;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        int v = reader.get(mid);
        if (v == target) return mid;
        if (v < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
    },
  },
  189: {
    code: {
      python: `def split_array(nums, k):
    def runs_needed(limit):
        runs, total = 1, 0
        for x in nums:
            if total + x > limit:
                runs += 1
                total = 0
            total += x
        return runs
    low, high = max(nums), sum(nums)
    while low < high:
        mid = (low + high) // 2
        if runs_needed(mid) <= k:
            high = mid
        else:
            low = mid + 1
    return low`,
      javascript: `function splitArray(nums, k) {
  const runsNeeded = (limit) => {
    let runs = 1;
    let total = 0;
    for (const x of nums) {
      if (total + x > limit) {
        runs++;
        total = 0;
      }
      total += x;
    }
    return runs;
  };
  let low = Math.max(...nums);
  let high = nums.reduce((a, b) => a + b, 0);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (runsNeeded(mid) <= k) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
      java: `static int runsNeeded(int[] nums, int limit) {
    int runs = 1;
    int total = 0;
    for (int x : nums) {
        if (total + x > limit) {
            runs++;
            total = 0;
        }
        total += x;
    }
    return runs;
}

static int splitArray(int[] nums, int k) {
    int low = 0;
    int high = 0;
    for (int x : nums) {
        low = Math.max(low, x);
        high += x;
    }
    while (low < high) {
        int mid = (low + high) / 2;
        if (runsNeeded(nums, mid) <= k) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
      cpp: `int splitArray(vector<int>& nums, int k) {
    int low = 0;
    int high = 0;
    for (int x : nums) {
        low = max(low, x);
        high += x;
    }
    while (low < high) {
        int mid = low + (high - low) / 2;
        int parts = 1;
        int total = 0;
        for (int x : nums) {
            if (total + x > mid) {
                parts++;
                total = 0;
            }
            total += x;
        }
        if (parts <= k) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
      c: `int splitArray(int nums[], int n, int k) {
    int low = 0;
    int high = 0;
    for (int i = 0; i < n; i++) {
        if (nums[i] > low) low = nums[i];
        high += nums[i];
    }
    while (low < high) {
        int mid = low + (high - low) / 2;
        int parts = 1;
        int total = 0;
        for (int i = 0; i < n; i++) {
            if (total + nums[i] > mid) {
                parts++;
                total = 0;
            }
            total += nums[i];
        }
        if (parts <= k) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  190: {
    code: {
      python: `def median_sorted(a, b):
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    half = (m + n + 1) // 2
    low, high = 0, m
    inf = float("inf")
    while low <= high:
        i = (low + high) // 2
        j = half - i
        a_left = a[i - 1] if i > 0 else -inf
        a_right = a[i] if i < m else inf
        b_left = b[j - 1] if j > 0 else -inf
        b_right = b[j] if j < n else inf
        if a_left <= b_right and b_left <= a_right:
            if (m + n) % 2 == 1:
                return float(max(a_left, b_left))
            return (max(a_left, b_left) + min(a_right, b_right)) / 2
        if a_left > b_right:
            high = i - 1
        else:
            low = i + 1`,
      javascript: `function medianSorted(a, b) {
  if (a.length > b.length) [a, b] = [b, a];
  const m = a.length;
  const n = b.length;
  const half = Math.floor((m + n + 1) / 2);
  let low = 0;
  let high = m;
  while (low <= high) {
    const i = Math.floor((low + high) / 2);
    const j = half - i;
    const aLeft = i > 0 ? a[i - 1] : -Infinity;
    const aRight = i < m ? a[i] : Infinity;
    const bLeft = j > 0 ? b[j - 1] : -Infinity;
    const bRight = j < n ? b[j] : Infinity;
    if (aLeft <= bRight && bLeft <= aRight) {
      if ((m + n) % 2 === 1) return Math.max(aLeft, bLeft);
      return (Math.max(aLeft, bLeft) + Math.min(aRight, bRight)) / 2;
    }
    if (aLeft > bRight) high = i - 1;
    else low = i + 1;
  }
}`,
      java: `static double medianSorted(int[] a, int[] b) {
    if (a.length > b.length) {
        int[] t = a;
        a = b;
        b = t;
    }
    int m = a.length;
    int n = b.length;
    int half = (m + n + 1) / 2;
    int low = 0;
    int high = m;
    while (low <= high) {
        int i = (low + high) / 2;
        int j = half - i;
        int aLeft = i > 0 ? a[i - 1] : Integer.MIN_VALUE;
        int aRight = i < m ? a[i] : Integer.MAX_VALUE;
        int bLeft = j > 0 ? b[j - 1] : Integer.MIN_VALUE;
        int bRight = j < n ? b[j] : Integer.MAX_VALUE;
        if (aLeft <= bRight && bLeft <= aRight) {
            if ((m + n) % 2 == 1) return Math.max(aLeft, bLeft);
            return (Math.max(aLeft, bLeft) + Math.min(aRight, bRight)) / 2.0;
        }
        if (aLeft > bRight) high = i - 1;
        else low = i + 1;
    }
    return 0;
}`,
      cpp: `double medianSorted(vector<int>& a, vector<int>& b) {
    if (a.size() > b.size()) return medianSorted(b, a);
    int m = a.size();
    int n = b.size();
    int low = 0;
    int high = m;
    while (low <= high) {
        int i = (low + high) / 2;
        int j = (m + n + 1) / 2 - i;
        int aLeft = i == 0 ? INT_MIN : a[i - 1];
        int aRight = i == m ? INT_MAX : a[i];
        int bLeft = j == 0 ? INT_MIN : b[j - 1];
        int bRight = j == n ? INT_MAX : b[j];
        if (aLeft <= bRight && bLeft <= aRight) {
            if ((m + n) % 2 == 1) return max(aLeft, bLeft);
            return (max(aLeft, bLeft) + min(aRight, bRight)) / 2.0;
        }
        if (aLeft > bRight) high = i - 1;
        else low = i + 1;
    }
    return 0;
}`,
      c: `int biggerOf(int a, int b) {
    return a > b ? a : b;
}

int smallerOf(int a, int b) {
    return a < b ? a : b;
}

double medianSorted(int a[], int aSize, int b[], int bSize) {
    if (aSize > bSize) return medianSorted(b, bSize, a, aSize);
    int m = aSize;
    int n = bSize;
    int low = 0;
    int high = m;
    while (low <= high) {
        int i = (low + high) / 2;
        int j = (m + n + 1) / 2 - i;
        int aLeft = i == 0 ? INT_MIN : a[i - 1];
        int aRight = i == m ? INT_MAX : a[i];
        int bLeft = j == 0 ? INT_MIN : b[j - 1];
        int bRight = j == n ? INT_MAX : b[j];
        if (aLeft <= bRight && bLeft <= aRight) {
            if ((m + n) % 2 == 1) return biggerOf(aLeft, bLeft);
            return (biggerOf(aLeft, bLeft) + smallerOf(aRight, bRight)) / 2.0;
        }
        if (aLeft > bRight) high = i - 1;
        else low = i + 1;
    }
    return 0;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
};
