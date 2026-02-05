<script setup lang="ts">
import { ref } from 'vue'
import { GanttChart } from '../components/GanttChart'
import type { GanttTask, GanttOptions } from '../components/GanttChart'

const today = new Date()
const addDays = (date: Date, days: number) => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

const ganttTasks = ref<GanttTask[]>([
  {
    id: 1,
    name: '需求分析与规划',
    startDate: today,
    endDate: addDays(today, 5),
    progress: 1,
    color: '#3b82f6'
  },
  {
    id: 2,
    name: 'UI/UX设计',
    startDate: addDays(today, 3),
    endDate: addDays(today, 12),
    progress: 0.7,
    color: '#10b981'
  },
  {
    id: 3,
    name: '前端开发',
    startDate: addDays(today, 8),
    endDate: addDays(today, 20),
    progress: 0.4,
    color: '#f59e0b'
  },
  {
    id: 4,
    name: '后端API开发',
    startDate: addDays(today, 6),
    endDate: addDays(today, 18),
    progress: 0.5,
    color: '#8b5cf6'
  },
  {
    id: 5,
    name: '集成测试',
    startDate: addDays(today, 15),
    endDate: addDays(today, 25),
    progress: 0.1,
    color: '#ef4444'
  },
  {
    id: 6,
    name: '文档编写',
    startDate: addDays(today, 18),
    endDate: addDays(today, 28),
    progress: 0,
    color: '#06b6d4'
  },
  {
    id: 7,
    name: '用户验收测试',
    startDate: addDays(today, 22),
    endDate: addDays(today, 30),
    progress: 0,
    color: '#ec4899'
  },
  {
    id: 8,
    name: '部署上线',
    startDate: addDays(today, 28),
    endDate: addDays(today, 32),
    progress: 0,
    color: '#84cc16'
  }
])

const ganttOptions: Partial<GanttOptions> = {
  rowHeight: 48,
  headerHeight: 48,
  taskBarHeight: 32,
  columnWidth: 50,
  snapInterval: 1440,
  showProgress: true
}

const handleTaskUpdate = (task: GanttTask) => {
  const index = ganttTasks.value.findIndex(t => t.id === task.id)
  if (index !== -1) {
    ganttTasks.value[index] = { ...ganttTasks.value[index], ...task }
  }
}
</script>

<template>
  <div class="components-page">
    <div class="container">
      <div class="page-header">
        <h1>组件库文档</h1>
        <p>完整的设计系统组件库和使用指南</p>
      </div>

      <!-- 甘特图组件 -->
      <section class="component-section">
        <h2>甘特图 GanttChart</h2>
        <p class="component-description">基于 Vue 3 + TypeScript 实现的轻量化甘特图组件，支持虚拟滚动、时间刻度计算和任务拖拽吸附。</p>
        <div class="gantt-demo">
          <GanttChart
            :tasks="ganttTasks"
            :options="ganttOptions"
            :leftPanelWidth="350"
            @taskUpdate="handleTaskUpdate"
          />
        </div>
        <div class="code-example">
          <pre><code>&lt;template&gt;
  &lt;GanttChart
    :tasks="tasks"
    :options="options"
    :leftPanelWidth="350"
    @taskUpdate="handleTaskUpdate"
  /&gt;
&lt;/template&gt;

&lt;script setup lang="ts"&gt;
import { ref } from 'vue'
import { GanttChart } from '@/components/GanttChart'
import type { GanttTask, GanttOptions } from '@/components/GanttChart'

const tasks = ref&lt;GanttTask[]&gt;([
  {
    id: 1,
    name: '需求分析',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-01-07'),
    progress: 1,
    color: '#3b82f6'
  },
  {
    id: 2,
    name: 'UI设计',
    startDate: new Date('2024-01-08'),
    endDate: new Date('2024-01-20'),
    progress: 0.6,
    color: '#10b981'
  }
])

const options: GanttOptions = {
  rowHeight: 48,
  headerHeight: 48,
  taskBarHeight: 32,
  columnWidth: 40,
  snapInterval: 1440, // 1天 = 1440分钟
  showProgress: true
}

const handleTaskUpdate = (task: GanttTask) =&gt; {
  console.log('任务更新:', task)
}
&lt;/script&gt;</code></pre>
        </div>
      </section>

      <!-- 按钮组件 -->
      <section class="component-section">
        <h2>按钮 Buttons</h2>
        <div class="component-demo">
          <div class="demo-group">
            <button class="btn btn-primary">主要按钮</button>
            <button class="btn btn-secondary">次要按钮</button>
            <button class="btn btn-outline">边框按钮</button>
          </div>
          <div class="demo-group">
            <button class="btn btn-primary btn-sm">小按钮</button>
            <button class="btn btn-primary">默认按钮</button>
            <button class="btn btn-primary btn-lg">大按钮</button>
          </div>
        </div>
        <div class="code-example">
          <pre><code>&lt;button class="btn btn-primary"&gt;主要按钮&lt;/button&gt;
&lt;button class="btn btn-secondary"&gt;次要按钮&lt;/button&gt;
&lt;button class="btn btn-outline"&gt;边框按钮&lt;/button&gt;</code></pre>
        </div>
      </section>

      <!-- 卡片组件 -->
      <section class="component-section">
        <h2>卡片 Cards</h2>
        <div class="grid grid-3">
          <div class="card">
            <h3>基础卡片</h3>
            <p>这是一个基础卡片组件，包含标题和内容。</p>
          </div>
          <div class="card">
            <div class="card-icon">📊</div>
            <h3>图标卡片</h3>
            <p>带有图标的卡片组件。</p>
          </div>
          <div class="card">
            <h3>交互卡片</h3>
            <p>悬停时有动画效果的卡片。</p>
            <button class="btn btn-primary btn-sm">了解更多</button>
          </div>
        </div>
        <div class="code-example">
          <pre><code>&lt;div class="card"&gt;
  &lt;h3&gt;卡片标题&lt;/h3&gt;
  &lt;p&gt;卡片内容&lt;/p&gt;
&lt;/div&gt;</code></pre>
        </div>
      </section>

      <!-- 表单组件 -->
      <section class="component-section">
        <h2>表单 Forms</h2>
        <div class="component-demo">
          <div class="form-group">
            <label>文本输入框</label>
            <input type="text" class="input" placeholder="请输入内容">
          </div>
          <div class="form-group">
            <label>邮箱输入框</label>
            <input type="email" class="input" placeholder="your@email.com">
          </div>
          <div class="form-group">
            <label>文本域</label>
            <textarea class="input" rows="3" placeholder="请输入详细内容"></textarea>
          </div>
        </div>
        <div class="code-example">
          <pre><code>&lt;input type="text" class="input" placeholder="请输入内容"&gt;</code></pre>
        </div>
      </section>

      <!-- 标签组件 -->
      <section class="component-section">
        <h2>标签 Badges</h2>
        <div class="component-demo">
          <span class="badge">默认标签</span>
          <span class="badge badge-primary">主要标签</span>
          <span class="badge badge-success">成功标签</span>
        </div>
        <div class="code-example">
          <pre><code>&lt;span class="badge"&gt;默认标签&lt;/span&gt;
&lt;span class="badge badge-primary"&gt;主要标签&lt;/span&gt;</code></pre>
        </div>
      </section>

      <!-- 网格系统 -->
      <section class="component-section">
        <h2>网格系统 Grid</h2>
        <div class="grid grid-3">
          <div class="grid-demo-item">列 1</div>
          <div class="grid-demo-item">列 2</div>
          <div class="grid-demo-item">列 3</div>
        </div>
        <div class="code-example">
          <pre><code>&lt;div class="grid grid-3"&gt;
  &lt;div&gt;列 1&lt;/div&gt;
  &lt;div&gt;列 2&lt;/div&gt;
  &lt;div&gt;列 3&lt;/div&gt;
&lt;/div&gt;</code></pre>
        </div>
      </section>

      <!-- 设计令牌 -->
      <section class="component-section">
        <h2>设计令牌 Design Tokens</h2>
        <h3>配色方案</h3>
        <div class="color-palette">
          <div class="color-item">
            <div class="color-swatch" style="background: var(--primary)"></div>
            <div class="color-name">Primary</div>
            <div class="color-value">#2563eb</div>
          </div>
          <div class="color-item">
            <div class="color-swatch" style="background: var(--secondary)"></div>
            <div class="color-name">Secondary</div>
            <div class="color-value">#10b981</div>
          </div>
          <div class="color-item">
            <div class="color-swatch" style="background: var(--accent)"></div>
            <div class="color-name">Accent</div>
            <div class="color-value">#f59e0b</div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.components-page {
  padding: var(--space-3xl) 0;
}

.page-header {
  text-align: center;
  margin-bottom: var(--space-3xl);
}

.page-header h1 {
  font-size: var(--text-4xl);
  font-weight: 700;
  margin-bottom: var(--space-md);
  color: var(--gray-900);
}

.page-header p {
  font-size: var(--text-xl);
  color: var(--gray-600);
}

.component-section {
  margin-bottom: var(--space-3xl);
  padding: var(--space-2xl);
  background: white;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.component-section h2 {
  font-size: var(--text-2xl);
  margin-bottom: var(--space-xl);
  color: var(--gray-900);
  padding-bottom: var(--space-md);
  border-bottom: 2px solid var(--gray-200);
}

.component-section h3 {
  font-size: var(--text-xl);
  margin: var(--space-xl) 0 var(--space-md);
  color: var(--gray-800);
}

.component-demo {
  margin-bottom: var(--space-xl);
}

.demo-group {
  display: flex;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
  flex-wrap: wrap;
}

.form-group {
  margin-bottom: var(--space-lg);
}

.form-group label {
  display: block;
  margin-bottom: var(--space-sm);
  font-weight: 500;
  color: var(--gray-700);
}

.code-example {
  background: var(--gray-50);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  border: 1px solid var(--gray-200);
}

.code-example pre {
  margin: 0;
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--gray-700);
  overflow-x: auto;
}

.code-example code {
  font-family: var(--font-mono);
}

.grid-demo-item {
  background: var(--primary);
  color: white;
  padding: var(--space-xl);
  border-radius: var(--radius-md);
  text-align: center;
  font-weight: 500;
}

.color-palette {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: var(--space-lg);
  margin-top: var(--space-lg);
}

.color-item {
  text-align: center;
}

.color-swatch {
  width: 100%;
  height: 100px;
  border-radius: var(--radius-md);
  margin-bottom: var(--space-md);
  box-shadow: var(--shadow);
}

.color-name {
  font-weight: 600;
  margin-bottom: var(--space-xs);
  color: var(--gray-900);
}

.color-value {
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  color: var(--gray-600);
}

.card-icon {
  font-size: 2.5rem;
  margin-bottom: var(--space-md);
}

@media (max-width: 768px) {
  .demo-group {
    flex-direction: column;
  }
}

.gantt-demo {
  height: 400px;
  margin-bottom: var(--space-xl);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.component-description {
  color: var(--gray-600);
  margin-bottom: var(--space-lg);
  font-size: var(--text-base);
}
</style>
