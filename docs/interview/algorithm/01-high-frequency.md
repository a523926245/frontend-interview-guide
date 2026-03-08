# 前端高频算法面试模拟

## 一、面试官可能的提问方式

> "来一道算法题吧，实现一个防抖函数"

> "如何判断链表有环？"

> "实现一个深拷贝函数，需要考虑循环引用"

> "用 JS 实现一个快速排序"

---

## 二、经典面试题

### 题目一：防抖与节流

> "实现一个防抖函数"

**✅ 参考答案：**

**防抖 (Debounce)：**

```javascript
// 基本版
function debounce(fn, delay) {
  let timer = null;
  return function(...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

// 立即执行版
function debounce(fn, delay, immediate = true) {
  let timer = null;
  return function(...args) {
    if (timer) clearTimeout(timer);
    
    if (immediate && !timer) {
      fn.apply(this, args);
    }
    
    timer = setTimeout(() => {
      if (!immediate) {
        fn.apply(this, args);
      }
      timer = null;
    }, delay);
  };
}

// 使用
const handleSearch = debounce((value) => {
  console.log('搜索:', value);
}, 300);

input.addEventListener('input', (e) => handleSearch(e.target.value));
```

**节流 (Throttle)：**

```javascript
// 时间戳版
function throttle(fn, delay) {
  let lastTime = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastTime >= delay) {
      fn.apply(this, args);
      lastTime = now;
    }
  };
}

// 定时器版
function throttle(fn, delay) {
  let timer = null;
  return function(...args) {
    if (!timer) {
      timer = setTimeout(() => {
        fn.apply(this, args);
        timer = null;
      }, delay);
    }
  };
}

// 使用
const handleScroll = throttle(() => {
  console.log('滚动位置:', window.scrollY);
}, 100);

window.addEventListener('scroll', handleScroll);
```

**防抖 vs 节流对比：**

```
防抖：连续触发不执行，只有停止后才执行一次
      适用：搜索框输入、窗口Resize

节流：固定时间内只执行一次
      适用：滚动监听、点击事件
```

---

### 题目二：链表环检测

> "如何判断链表是否有环？"

**✅ 参考答案：**

**快慢指针法：**

```javascript
// 链表节点
class ListNode {
  constructor(val) {
    this.val = val;
    this.next = null;
  }
}

// 判断是否有环
function hasCycle(head) {
  if (!head || !head.next) return false;
  
  let slow = head;
  let fast = head;
  
  while (fast && fast.next) {
    slow = slow.next;        // 慢指针走一步
    fast = fast.next.next;   // 快指针走两步
    
    if (slow === fast) {     // 相遇，说明有环
      return true;
    }
  }
  
  return false;
}

// 返回环的入口节点
function detectCycle(head) {
  if (!head || !head.next) return null;
  
  let slow = head;
  let fast = head;
  
  // 第一步：判断是否有环
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) break;
  }
  
  if (!fast || !fast.next) return null;
  
  // 第二步：找环入口
  // 数学推导：a = (n-1) * b
  slow = head;
  while (slow !== fast) {
    slow = slow.next;
    fast = fast.next;
  }
  
  return slow;
}
```

**复杂度分析：**

```
时间复杂度：O(n)
空间复杂度：O(1)
```

---

### 题目三：深拷贝

> "实现一个深拷贝函数，需要考虑循环引用"

**✅ 参考答案：**

**基础版：**

```javascript
function deepClone(target, map = new Map()) {
  // 基础类型直接返回
  if (target === null || typeof target !== 'object') {
    return target;
  }
  
  // 数组
  if (Array.isArray(target)) {
    const cloneArr = [];
    for (const item of target) {
      cloneArr.push(deepClone(item, map));
    }
    return cloneArr;
  }
  
  // 对象
  const cloneObj = {};
  for (const key in target) {
    if (target.hasOwnProperty(key)) {
      cloneObj[key] = deepClone(target[key], map);
    }
  }
  return cloneObj;
}
```

**循环引用版：**

```javascript
function deepClone(target, map = new Map()) {
  // 基础类型
  if (target === null || typeof target !== 'object') {
    return target;
  }
  
  // 数组
  if (Array.isArray(target)) {
    // 检查循环引用
    if (map.has(target)) {
      return map.get(target);
    }
    const cloneArr = [];
    map.set(target, cloneArr);
    
    for (const item of target) {
      cloneArr.push(deepClone(item, map));
    }
    return cloneArr;
  }
  
  // 对象
  if (map.has(target)) {
    return map.get(target);
  }
  const cloneObj = {};
  map.set(target, cloneObj);
  
  for (const key in target) {
    if (target.hasOwnProperty(key)) {
      cloneObj[key] = deepClone(target[key], map);
    }
  }
  return cloneObj;
}

// 使用
const obj = { a: 1 };
obj.self = obj;  // 循环引用

const cloned = deepClone(obj);
console.log(cloned.self === obj);  // false
console.log(cloned.self === cloned); // true
```

**完整版（更多类型）：**

```javascript
function deepClone(target, map = new Map()) {
  // 基础类型
  if (target === null || typeof target !== 'object') {
    return target;
  }
  
  // 日期
  if (target instanceof Date) {
    return new Date(target);
  }
  
  // 正则
  if (target instanceof RegExp) {
    return new RegExp(target.source, target.flags);
  }
  
  // 函数
  if (typeof target === 'function') {
    return target;
  }
  
  // 数组/对象
  const cloneTarget = Array.isArray(target) ? [] : {};
  
  // 循环引用
  if (map.has(target)) {
    return map.get(target);
  }
  map.set(target, cloneTarget);
  
  for (const key in target) {
    if (target.hasOwnProperty(key)) {
      cloneTarget[key] = deepClone(target[key], map);
    }
  }
  
  return cloneTarget;
}
```

---

### 题目四：快速排序

> "用 JS 实现快速排序"

**✅ 参考答案：**

**基础实现：**

```javascript
function quickSort(arr, left = 0, right = arr.length - 1) {
  if (left >= right) return arr;
  
  const pivotIndex = partition(arr, left, right);
  quickSort(arr, left, pivotIndex - 1);
  quickSort(arr, pivotIndex + 1, right);
  
  return arr;
}

function partition(arr, left, right) {
  const pivot = arr[right];  // 选择最右边的元素作为基准
  let i = left - 1;
  
  for (let j = left; j < right; j++) {
    if (arr[j] < pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  
  [arr[i + 1], arr[right]] = [arr[right], arr[i + 1]];
  return i + 1;
}

// 使用
const arr = [64, 34, 25, 12, 22, 11, 90];
quickSort(arr);
console.log(arr); // [11, 12, 22, 25, 34, 64, 90]
```

**优化版（三数取中）：**

```javascript
function quickSort(arr, left = 0, right = arr.length - 1) {
  if (left >= right) return;
  
  // 三数取中法选择基准
  const mid = Math.floor((left + right) / 2);
  if (arr[left] > arr[right]) [arr[left], arr[right]] = [arr[right], arr[left]];
  if (arr[left] > arr[mid]) [arr[left], arr[mid]] = [arr[mid], arr[left]];
  if (arr[mid] > arr[right]) [arr[mid], arr[right]] = [arr[right], arr[mid]];
  
  const pivotIndex = partition(arr, left, right);
  quickSort(arr, left, pivotIndex - 1);
  quickSort(arr, pivotIndex + 1, right);
  
  return arr;
}
```

**复杂度分析：**

```
平均时间复杂度：O(n log n)
最坏时间复杂度：O(n²)  // 数组已经有序
空间复杂度：O(log n)  // 递归栈
```

---

### 题目五：二叉树遍历

> "实现二叉树的前序、中序、后序遍历"

**✅ 参考答案：**

**树节点定义：**

```javascript
class TreeNode {
  constructor(val) {
    this.val = val;
    this.left = null;
    this.right = null;
  }
}
```

**递归实现：**

```javascript
// 前序遍历：根 → 左 → 右
function preorderTraversal(root) {
  const result = [];
  
  function traverse(node) {
    if (!node) return;
    result.push(node.val);     // 根
    traverse(node.left);       // 左
    traverse(node.right);      // 右
  }
  
  traverse(root);
  return result;
}

// 中序遍历：左 → 根 → 右
function inorderTraversal(root) {
  const result = [];
  
  function traverse(node) {
    if (!node) return;
    traverse(node.left);       // 左
    result.push(node.val);     // 根
    traverse(node.right);      // 右
  }
  
  traverse(root);
  return result;
}

// 后序遍历：左 → 右 → 根
function postorderTraversal(root) {
  const result = [];
  
  function traverse(node) {
    if (!node) return;
    traverse(node.left);       // 左
    traverse(node.right);      // 右
    result.push(node.val);     // 根
  }
  
  traverse(root);
  return result;
}
```

**迭代实现：**

```javascript
// 前序遍历（栈）
function preorderIterative(root) {
  if (!root) return [];
  
  const result = [];
  const stack = [root];
  
  while (stack.length) {
    const node = stack.pop();
    result.push(node.val);
    
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
  
  return result;
}

// 中序遍历（栈）
function inorderIterative(root) {
  const result = [];
  const stack = [];
  let current = root;
  
  while (current || stack.length) {
    while (current) {
      stack.push(current);
      current = current.left;
    }
    
    current = stack.pop();
    result.push(current.val);
    current = current.right;
  }
  
  return result;
}

// 层序遍历（队列）
function levelOrder(root) {
  if (!root) return [];
  
  const result = [];
  const queue = [root];
  
  while (queue.length) {
    const level = [];
    const levelSize = queue.length;
    
    for (let i = 0; i < levelSize; i++) {
      const node = queue.shift();
      level.push(node.val);
      
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    
    result.push(level);
  }
  
  return result;
}
```

---

### 题目六：两数之和

> "给定一个数组和目标值，找出两个数的下标"

**✅ 参考答案：**

**方法一：暴力枚举 O(n²)**

```javascript
function twoSum(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        return [i, j];
      }
    }
  }
  return [];
}
```

**方法二：哈希表 O(n)**

```javascript
function twoSum(nums, target) {
  const map = new Map();
  
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    
    map.set(nums[i], i);
  }
  
  return [];
}
```

---

### 题目七：翻转链表

> "实现翻转链表"

**✅ 参考答案：**

**迭代实现：**

```javascript
function reverseList(head) {
  let prev = null;
  let current = head;
  
  while (current) {
    const next = current.next;  // 保存下一个节点
    current.next = prev;          // 翻转指针
    prev = current;              // prev 前进
    current = next;              // current 前进
  }
  
  return prev;
}
```

**递归实现：**

```javascript
function reverseList(head) {
  if (!head || !head.next) return head;
  
  const newHead = reverseList(head.next);
  head.next.next = head;
  head.next = null;
  
  return newHead;
}
```

**翻转部分链表：**

```javascript
function reverseBetween(head, left, right) {
  const dummy = new ListNode(0);
  dummy.next = head;
  
  let prev = dummy;
  for (let i = 0; i < left - 1; i++) {
    prev = prev.next;
  }
  
  let current = prev.next;
  for (let i = 0; i < right - left; i++) {
    const next = current.next;
    current.next = next.next;
    next.next = prev.next;
    prev.next = next;
  }
  
  return dummy.next;
}
```

---

## 三、面试技巧总结

### 算法题解题步骤

```
1. 理解题目
   - 确认输入输出
   - 确认边界条件
   - 确认时间空间要求

2. 暴力解法
   - 先想最简单的解法
   - 不用马上优化

3. 优化
   - 时间复杂度
   - 空间复杂度

4. 代码实现
   - 写清楚注释
   - 考虑边界情况

5. 测试
   - 手动模拟
   - 边界测试
```

### 常见数据结构和算法对应关系

| 场景 | 推荐数据结构 |
|------|-------------|
| 查找 | 哈希表 |
| 有序查找 | 二分搜索 |
| 栈/队列 | 数组/链表 |
| 树遍历 | 递归/迭代 |
| 图遍历 | BFS/DFS |
| 排序 | 快排/归并/堆排 |
| Top K | 堆/快速选择 |

---

## 四、自检清单

- [ ] 能手写防抖和节流
- [ ] 能实现链表环检测
- [ ] 能实现深拷贝（考虑循环引用）
- [ ] 能实现快速排序
- [ ] 能实现二叉树遍历（前中后层序）
- [ ] 能实现两数之和（哈希表）
- [ ] 能实现翻转链表
