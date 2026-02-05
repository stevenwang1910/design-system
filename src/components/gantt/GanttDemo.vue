<template>
  <div class="gantt-demo">
    <!-- 演示区域 -->
    <div class="component-demo">
      <GanttChart
        :tasks="tasks"
        :view-range="viewRange"
        :time-scale="timeScale"
        :height="400"
        :table-width="320"
        :magnetic="{ enabled: true, snapTo: 'day' }"
        @update:tasks="onTasksUpdate"
      />
    </div>

    <!-- 代码示例 -->
    <div class="code-example">
      <pre><code>&lt;GanttChart
  :tasks="tasks"
  :view-range="viewRange"
  :time-scale="{ unit: 'day', columnWidth: 60 }"
  :height="400"
  @update:tasks="onTasksUpdate"
/&gt;</code></pre>
    </div>

    <!-- 交互提示 -->
    <div class="demo-info">
      <p>💡 提示：拖拽任务条可调整时间，拖拽左右边缘可调整持续时间</p>
    </div>

    <!-- 使用文档 -->
    <div class="docs-section">
      <h3>📖 组件使用文档</h3>
      
      <div class="doc-block">
        <h4>基础用法</h4>
        <pre class="code-block"><code>&lt;template&gt;
  &lt;GanttChart
    :tasks="tasks"
    :view-range="viewRange"
    :height="500"
    @update:tasks="onTasksUpdate"
  /&gt;
&lt;/template&gt;

&lt;script setup&gt;
import { GanttChart } from './components/gantt'
import { ref, reactive } from 'vue'

const tasks = ref([
  {
    id: '1',
    name: '任务名称',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-01-05'),
    progress: 50,
    color: '#3b82f6'
  }
])

const viewRange = reactive({
  start: new Date('2024-01-01'),
  end: new Date('2024-03-01')
})

function onTasksUpdate(updatedTasks) {
  tasks.value = updatedTasks
}
&lt;/script&gt;</code></pre>
      </div>

      <div class="doc-block">
        <h4>Props 参数</h4>
        <table class="props-table">
          <thead>
            <tr>
              <th>参数</th>
              <th>类型</th>
              <th>默认值</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>tasks</td>
              <td>GanttTask[]</td>
              <td>必填</td>
              <td>任务列表数据</td>
            </tr>
            <tr>
              <td>viewRange</td>
              <td>ViewRange</td>
              <td>必填</td>
              <td>时间轴显示范围 { start, end }</td>
            </tr>
            <tr>
              <td>columns</td>
              <td>GanttColumn[]</td>
              <td>默认列</td>
              <td>左侧表格列配置</td>
            </tr>
            <tr>
              <td>height</td>
              <td>number</td>
              <td>600</td>
              <td>组件高度（像素）</td>
            </tr>
            <tr>
              <td>tableWidth</td>
              <td>number</td>
              <td>300</td>
              <td>左侧表格宽度（像素）</td>
            </tr>
            <tr>
              <td>timeScale</td>
              <td>object</td>
              <td>{ unit: 'day' }</td>
              <td>时间刻度配置</td>
            </tr>
            <tr>
              <td>magnetic</td>
              <td>object</td>
              <td>{ enabled: true }</td>
              <td>磁吸效果配置</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="doc-block">
        <h4>时间刻度配置 (timeScale)</h4>
        <pre class="code-block"><code>{
  unit: 'day' | 'week' | 'month' | 'quarter' | 'year',  // 时间单位
  columnWidth: 50,     // 每列宽度（像素）
  headerHeight: 40,    // 表头高度（像素）
  rowHeight: 40        // 行高（像素）
}</code></pre>
      </div>

      <div class="doc-block">
        <h4>磁吸配置 (magnetic)</h4>
        <pre class="code-block"><code>{
  enabled: true,              // 是否启用磁吸
  threshold: 10,              // 磁吸阈值（像素）
  snapTo: 'day' | 'hour' | 'half-day'  // 对齐精度
}</code></pre>
      </div>

      <div class="doc-block">
        <h4>任务数据结构 (GanttTask)</h4>
        <pre class="code-block"><code>{
  id: string,           // 唯一标识
  name: string,         // 任务名称
  startDate: Date,      // 开始时间
  endDate: Date,        // 结束时间
  progress?: number,    // 进度 0-100
  color?: string,       // 任务条颜色
  parentId?: string,    // 父任务ID（用于层级）
  children?: GanttTask[], // 子任务
  collapsed?: boolean   // 是否折叠
}</code></pre>
      </div>

      <div class="doc-block">
        <h4>交互功能</h4>
        <ul class="feature-list">
          <li><strong>拖拽移动</strong>：拖拽任务条可调整任务时间</li>
          <li><strong>调整持续时间</strong>：拖拽任务条左右边缘可调整开始/结束时间</li>
          <li><strong>磁吸对齐</strong>：拖拽释放后自动对齐到最近的日期</li>
          <li><strong>虚拟滚动</strong>：大量任务时自动启用虚拟滚动，保证性能</li>
          <li><strong>双向同步</strong>：左侧表格和右侧时间轴垂直滚动同步</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { GanttChart } from './index';
import type { GanttTask, ViewRange, TimeScaleConfig } from './index';

// 生成示例任务
function generateTasks(): GanttTask[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tasks: GanttTask[] = [
    {
      id: '1',
      name: '项目启动',
      startDate: new Date(today.getTime()),
      endDate: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000),
      progress: 100,
      color: '#10b981'
    },
    {
      id: '2',
      name: '需求分析',
      startDate: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000),
      endDate: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000),
      progress: 80,
      color: '#3b82f6'
    },
    {
      id: '3',
      name: '系统设计',
      startDate: new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000),
      endDate: new Date(today.getTime() + 12 * 24 * 60 * 60 * 1000),
      progress: 60,
      color: '#8b5cf6'
    },
    {
      id: '4',
      name: '前端开发',
      startDate: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000),
      endDate: new Date(today.getTime() + 25 * 24 * 60 * 60 * 1000),
      progress: 30,
      color: '#f59e0b'
    },
    {
      id: '5',
      name: '后端开发',
      startDate: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000),
      endDate: new Date(today.getTime() + 28 * 24 * 60 * 60 * 1000),
      progress: 25,
      color: '#ef4444'
    },
    {
      id: '6',
      name: '接口联调',
      startDate: new Date(today.getTime() + 26 * 24 * 60 * 60 * 1000),
      endDate: new Date(today.getTime() + 32 * 24 * 60 * 60 * 1000),
      progress: 0,
      color: '#06b6d4'
    },
    {
      id: '7',
      name: '测试阶段',
      startDate: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000),
      endDate: new Date(today.getTime() + 40 * 24 * 60 * 60 * 1000),
      progress: 0,
      color: '#ec4899'
    },
    {
      id: '8',
      name: '部署上线',
      startDate: new Date(today.getTime() + 38 * 24 * 60 * 60 * 1000),
      endDate: new Date(today.getTime() + 42 * 24 * 60 * 60 * 1000),
      progress: 0,
      color: '#84cc16'
    }
  ];

  return tasks;
}

// 状态
const tasks = ref<GanttTask[]>(generateTasks());

const viewRange = reactive<ViewRange>({
  start: new Date(new Date().setHours(0, 0, 0, 0)),
  end: new Date(new Date().getTime() + 60 * 24 * 60 * 60 * 1000)
});

const timeScale = reactive<Partial<TimeScaleConfig>>({
  unit: 'day',
  columnWidth: 60,
  headerHeight: 40,
  rowHeight: 40
});

// 方法
function onTasksUpdate(updatedTasks: GanttTask[]) {
  tasks.value = updatedTasks;
}
</script>

<style scoped>
.gantt-demo {
  width: 100%;
}

.component-demo {
  margin-bottom: var(--space-lg);
}

.demo-info {
  margin: var(--space-lg) 0;
  padding: 12px 16px;
  background: #eff6ff;
  border-radius: 6px;
  border-left: 4px solid #3b82f6;
}

.demo-info p {
  margin: 0;
  color: #1e40af;
  font-size: 14px;
}

/* 代码示例样式 - 与其他组件保持一致 */
.code-example {
  background: var(--gray-50);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  border: 1px solid var(--gray-200);
  margin-bottom: var(--space-lg);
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

/* 文档样式 */
.docs-section {
  margin-top: var(--space-2xl);
  padding-top: var(--space-xl);
  border-top: 2px solid var(--gray-200);
}

.docs-section h3 {
  margin-bottom: var(--space-lg);
  color: var(--gray-900);
  font-size: var(--text-xl);
}

.doc-block {
  margin-bottom: var(--space-xl);
}

.doc-block h4 {
  margin-bottom: var(--space-md);
  color: var(--gray-800);
  font-size: var(--text-base);
  font-weight: 600;
}

.code-block {
  background: #1f2937;
  color: #e5e7eb;
  padding: 16px;
  border-radius: 8px;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.6;
}

.code-block code {
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
}

.props-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  margin-top: 12px;
}

.props-table th,
.props-table td {
  padding: 12px;
  text-align: left;
  border: 1px solid var(--gray-200);
}

.props-table th {
  background: var(--gray-100);
  font-weight: 600;
  color: var(--gray-800);
}

.props-table td {
  color: var(--gray-600);
}

.props-table code {
  background: var(--gray-100);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  color: var(--primary);
}

.feature-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.feature-list li {
  padding: 8px 0;
  padding-left: 24px;
  position: relative;
  color: var(--gray-600);
}

.feature-list li::before {
  content: '✓';
  position: absolute;
  left: 0;
  color: var(--secondary);
  font-weight: bold;
}

.feature-list strong {
  color: var(--gray-800);
}
</style>
