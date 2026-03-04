# Flex 布局

## 容器属性

```css
.container {
  /* 主轴方向 */
  flex-direction: row | row-reverse | column | column-reverse;
  
  /* 换行 */
  flex-wrap: nowrap | wrap | wrap-reverse;
  
  /* 主轴对齐 */
  justify-content: flex-start | flex-end | center | space-between | space-around;
  
  /* 交叉轴对齐 */
  align-items: flex-start | flex-end | center | baseline | stretch;
  
  /* 多行对齐 */
  align-content: flex-start | flex-end | center | space-between | space-around | stretch;
}
```

## 项目属性

```css
.item {
  /* 放大比例 */
  flex-grow: 1;
  
  /* 缩小比例 */
  flex-shrink: 0;
  
  /* 基准值 */
  flex-basis: 100px;
  
  /* 简写 */
  flex: 0 1 auto;
  
  /* 单个项目对齐 */
  align-self: auto | flex-start | flex-end | center | baseline | stretch;
  
  /* 排序 */
  order: 0;
}
```

## 居中布局

```css
/* 水平垂直居中 */
.center {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 经典圣杯布局 */
.container {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
}

.header, .footer {
  flex: 0 0 60px;
}

.main {
  flex: 1;
  display: flex;
}

.sidebar {
  flex: 0 0 200px;
}

.content {
  flex: 1;
}
```
