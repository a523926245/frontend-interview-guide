# Webpack 基础

## 核心概念

| 概念 | 说明 |
|------|------|
| Entry | 入口文件 |
| Output | 输出配置 |
| Loader | 处理非 JS 文件 |
| Plugin | 处理各种任务 |
| Mode | 环境模式 |

## 基本配置

```javascript
module.exports = {
  // 入口
  entry: './src/index.js',
  
  // 输出
  output: {
    filename: 'bundle.js',
    path: __dirname + '/dist',
    clean: true
  },
  
  // Loader
  module: {
    rules: [
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader']
      },
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: 'babel-loader'
      }
    ]
  },
  
  // Plugin
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/index.html'
    })
  ],
  
  // 开发模式
  mode: 'development'
};
```

## 代码分割

```javascript
// splitChunks 配置
module.exports = {
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all'
        },
        common: {
          minChunks: 2,
          priority: -10,
          reuseExistingChunk: true
        }
      }
    }
  }
};
```

## Tree Shaking

```javascript
// package.json
{
  "sideEffects": [
    "*.css",
    "*.less"
  ]
}

// 配置
module.exports = {
  mode: 'production',
  optimization: {
    usedExports: true
  }
};
```

## 面试常考点

### 1. Loader vs Plugin

```javascript
/*
Loader:
- 处理单个文件
- 链式调用（从右到左，从下到上）
- 例子：babel-loader, css-loader

Plugin:
- 处理更复杂的任务
- 在构建过程中注入逻辑
- 例子：HtmlWebpackPlugin, MiniCssExtractPlugin
*/
```

### 2. Webpack 优化

```javascript
// 1. 减少查找
resolve: {
时间  extensions: ['.js', '.jsx'],
  alias: {
    '@': path.resolve(__dirname, 'src')
  }
}

// 2. 使用缓存
module.exports = {
  cache: {
    type: 'filesystem'
  }
};

// 3. 并行处理
use: {
  loader: 'thread-loader',
  options: {
    workers: 3
  }
};
```
