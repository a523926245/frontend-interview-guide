# CSS 盒模型

## 盒模型组成

```
┌─────────────────────────┐
│      margin (外边距)    │
│  ┌───────────────────┐  │
│  │   border (边框)   │  │
│  │  ┌─────────────┐  │  │
│  │  │   padding   │  │  │
│  │  │  ┌────────┐ │  │  │
│  │  │  │ content │ │  │  │
│  │  │  └────────┘ │  │  │
│  │  └─────────────┘  │  │
│  └───────────────────┘  │
└─────────────────────────┘
```

## box-sizing

```css
/* content-box: width/height 只包含内容 */
.box1 {
  box-sizing: content-box;
  width: 200px;
  padding: 20px;
  border: 10px solid #000;
  /* 实际宽度: 200 + 40 + 20 = 260px */
}

/* border-box: width/height 包含内容+padding+border */
.box2 {
  box-sizing: border-box;
  width: 200px;
  padding: 20px;
  border: 10px solid #000;
  /* 实际宽度: 200px */
}
```

## BFC (块级格式化上下文)

### 触发条件

```css
/* 1. 根元素 */
body { }

/* 2. float */
.float { float: left; }

/* 3. position */
.absolute { position: absolute; }
.fixed { position: fixed; }

/* 4. overflow */
.overflow { overflow: auto; }

/* 5. display */
.inline-block { display: inline-block; }
.flex { display: flex; }

/* 6. 多列容器 */
.columns { column-count: 2; }
```

### 应用场景

```css
/* 1. 清除浮动 */
.clearfix::after {
  content: '';
  display: block;
  clear: both;
}

/* 2. 防止外边距合并 */
.parent {
  overflow: hidden;
}
.child {
  margin-top: 20px;
}

/* 3. 布局 */
.container {
  display: flex;
}
```
