# 包替换映射表

React 项目中的包需要替换为 Rax 对应的包。

## 核心映射

| React 包 | Rax 包 | 说明 |
|---------|--------|------|
| `react` | `rax` | 核心框架 |
| `@ali/v-viewport` | `@ali/v-viewport-rax` | 视口工具 |
| `@ali/v-picture` | `@ali/v-picture-rax` | 图片组件 |
| `@ali/v-hooks` | `@ali/vip-hooks` | Hooks 工具集 |
| `@ali/picture` | `@ali/rax-picture` | 图片组件（别名） |
| `@ali/v-link` | `@ali/pcom-vip-link` | 链接组件 |
| `@ali/v-std-pop` | `@ali/vip-std-pop` | 弹窗组件 |

## 使用说明

### 替换规则

1. **import 语句替换**
   ```typescript
   // Before
   import { useXxx } from '@ali/v-hooks';
   
   // After
   import { useXxx } from '@ali/vip-hooks';
   ```

2. **import type 语句同样替换**
   ```typescript
   // Before
   import type { SomeType } from '@ali/v-hooks';
   
   // After
   import type { SomeType } from '@ali/vip-hooks';
   ```

3. **动态 import 替换**
   ```typescript
   // Before
   const module = await import('@ali/v-hooks');
   
   // After
   const module = await import('@ali/vip-hooks');
   ```

### 特殊情况

#### VipPicture → Picture

除了包名替换，还需要调整组件名和属性：

```tsx
// Before
import VipPicture from '@ali/v-picture';
<VipPicture source={imgUrl} />

// After
import Picture from '@ali/rax-picture';
<Picture source={{ uri: imgUrl }} />
```

#### react 导入特殊处理

react 替换为 rax 时，确保导入 `createElement`：

```typescript
// Before
import React, { useState } from 'react';

// After
import { createElement, useState } from 'rax';
```

## 扩展映射

如项目中使用了其他需要替换的包，可在迁移配置中添加自定义映射。
