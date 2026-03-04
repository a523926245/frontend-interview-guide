# 加载优化

## 懒加载

```javascript
// 路由懒加载
const Home = () => import('./Home.vue');
const About = () => import('./About.vue');

// 图片懒加载
<img src="placeholder.jpg" data-src="real.jpg" class="lazy" />

// Intersection Observer
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.src = entry.target.dataset.src;
      observer.unobserve(entry.target);
    }
  });
});
```

## CDN

```javascript
// 使用 CDN 加载静态资源
// 减轻服务器压力
// 加快访问速度
```
