<template>
  <div class="organization-page">
    <div class="org-layout">
      <!-- ========== 部门树 ========== -->
      <a-card class="dept-panel" :bordered="false">
        <a-input v-model="treeKeyword" placeholder="搜索部门名称" allow-clear>
          <template #prefix><icon-search /></template>
        </a-input>

        <div class="tree-wrap">
          <a-tree
            v-if="treeData.length"
            v-model:selected-keys="selectedKeys"
            v-model:expanded-keys="expandedKeys"
            :data="treeData"
            block-node
          >
            <template #title="node">
              <span class="tree-node-title">
                <span class="tree-node-name">{{ node.title }}</span>
                <span v-if="node.count" class="tree-node-count">{{ node.count }}</span>
              </span>
            </template>
          </a-tree>
          <a-empty v-else description="未匹配到部门" />
        </div>

        <div class="tree-foot">
          共 <b>{{ departments.length }}</b> 个部门（含根部门）
        </div>
      </a-card>

      <div class="org-main">
        <!-- ========== 部门详情 ========== -->
        <a-card class="dept-card" :bordered="false">
          <div class="dept-hero">
            <div class="dept-hero-info">
              <div class="dept-hero-title">
                <h2>{{ dept.name }}</h2>
                <a-tag v-if="isRoot" color="arcoblue" size="small">根部门</a-tag>
                <a-tag v-else :color="dept.enabled ? 'green' : 'gray'" size="small">
                  {{ dept.enabled ? '启用' : '停用' }}
                </a-tag>
              </div>
            </div>
            <div class="dept-hero-actions">
              <a-button size="small" @click="openDeptDrawer('edit')">
                <template #icon><icon-edit /></template>
                更新部门
              </a-button>
              <a-button v-if="!isRoot" size="small" status="danger" @click="handleDeleteDept">
                <template #icon><icon-delete /></template>
                删除部门
              </a-button>
            </div>
          </div>

          <a-descriptions :column="3" bordered size="small">
            <a-descriptions-item label="部门 ID">{{ dept.id }}</a-descriptions-item>
            <a-descriptions-item label="父部门">
              {{ isRoot ? '— （根部门）' : parentDept?.name || '—' }}
            </a-descriptions-item>
            <a-descriptions-item label="排序权重">{{ dept.order }}</a-descriptions-item>
            <a-descriptions-item label="直属成员">
              {{ directCount }} 人（含子部门 {{ totalCount }} 人）
            </a-descriptions-item>
            <a-descriptions-item label="直属子部门">{{ childDepts.length }} 个</a-descriptions-item>
            <a-descriptions-item label="部门负责人">{{ dept.leader || '未设置' }}</a-descriptions-item>
            <a-descriptions-item label="部门 HRBP">{{ dept.hrbp || '未设置' }}</a-descriptions-item>
            <a-descriptions-item label="部门群">
              {{ dept.hasGroup ? '已创建并关联' : '未创建' }}
            </a-descriptions-item>
            <a-descriptions-item label="启用状态">
              {{ isRoot ? '—' : dept.enabled ? '已启用' : '已停用' }}
            </a-descriptions-item>
          </a-descriptions>
        </a-card>

        <!-- ========== 部门成员 ========== -->
        <a-card :bordered="false">
          <template #title>
            <div class="card-title">
              <span>部门成员</span>
              <span class="card-sub">共 {{ directMembers.length }} 人（含已离职）</span>
            </div>
          </template>
          <template #extra>
            <a-button type="primary" size="small" @click="empFormVisible = true">
              <template #icon><icon-plus /></template>
              添加员工
            </a-button>
          </template>

          <a-table
            :data="directMembers"
            :pagination="{ pageSize: 10, showTotal: true }"
            row-key="id"
            :columns="memberColumns"
          >
            <template #name="{ record }">
              <div class="table-name-cell">
                <a-avatar :size="32" class="employee-avatar">
                  <img :src="record.avatar" :alt="record.name" />
                </a-avatar>
                <span class="table-name">{{ record.name }}</span>
              </div>
            </template>
            <template #status="{ record }">
              <a-tag :color="statusColor(record.status)" size="small">
                {{ employeeStatusText(record.status, record.employeeCategory) }}
              </a-tag>
            </template>
            <template #actions="{ record }">
              <a-button type="text" size="small" @click="viewProfile(record)">
                <template #icon><icon-eye /></template>
                详情
              </a-button>
            </template>
          </a-table>
        </a-card>

        <!-- ========== 子部门 ========== -->
        <a-card :bordered="false">
          <template #title>
            <div class="card-title">
              <span>子部门</span>
              <span class="card-sub">
                {{ childDepts.length ? `共 ${childDepts.length} 个直属子部门` : '末级部门' }}
              </span>
            </div>
          </template>
          <template #extra>
            <a-button type="primary" size="small" @click="openDeptDrawer('create')">
              <template #icon><icon-plus /></template>
              新建子部门
            </a-button>
          </template>

          <a-table
            :data="childRows"
            :pagination="false"
            row-key="id"
            :columns="childColumns"
          >
            <template #name="{ record }">
              <span class="table-name">{{ record.name }}</span>
            </template>
            <template #actions="{ record }">
              <a-button type="text" size="small" @click="selectDept(record.id)">进入部门</a-button>
            </template>
          </a-table>
        </a-card>
      </div>
    </div>

    <!-- ========== 创建 / 更新部门 ========== -->
    <a-drawer
      v-model:visible="deptDrawerVisible"
      :title="deptDrawerMode === 'edit' ? '更新部门' : '创建部门'"
      placement="right"
      :width="560"
      :mask-closable="false"
      ok-text="保存"
      cancel-text="取消"
      :on-before-ok="handleDeptSubmit"
    >
      <a-form :model="deptForm" layout="vertical" class="drawer-form">
        <a-form-item v-if="deptDrawerMode === 'edit'" label="目标部门">
          <a-input :model-value="`${dept.name}（${dept.id}）`" disabled />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="部门名称" required>
              <a-input v-model="deptForm.name" placeholder="例如：智能硬件部" :max-length="64" />
            </a-form-item>
          </a-col>
          <a-col v-if="!(deptDrawerMode === 'edit' && isRoot)" :span="12">
            <a-form-item label="父部门" required>
              <DepartmentTreeSelect
                v-model="deptForm.parentId"
                v-model:popup-visible="selectPopup.parent"
                :exclude-ids="parentExcludeIds"
                placeholder="请选择父部门"
              />
            </a-form-item>
          </a-col>
          <a-col v-if="deptDrawerMode === 'create'" :span="12">
            <a-form-item label="自定义部门 ID">
              <a-input v-model="deptForm.customId" placeholder="dept_hardware" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="排序权重">
              <a-input-number
                v-model="deptForm.order"
                :min="0"
                :max="100000"
                :step="10"
                style="width: 100%"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="部门负责人">
              <a-select
                v-model="deptForm.leader"
                v-model:popup-visible="selectPopup.leader"
                placeholder="未设置"
                allow-clear
              >
                <a-option v-for="name in leaderOptions" :key="name" :value="name">{{ name }}</a-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="启用状态">
              <a-switch v-model="deptForm.enabled" />
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-drawer>

    <!-- ========== 添加员工（复用员工档案的添加抽屉） ========== -->
    <EmployeeProfileFormDrawer
      v-model:visible="empFormVisible"
      :default-department="isRoot ? '' : dept.name"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Message, Modal } from '@arco-design/web-vue'
import {
  IconSearch,
  IconPlus,
  IconEdit,
  IconDelete,
  IconEye,
} from '@arco-design/web-vue/es/icon'
import type { Employee, EmployeeStatus } from '@/views/employee-profile/data'
import { employeeStatusText } from '@/utils/format'
import EmployeeProfileFormDrawer from '@/views/employee-profile/components/EmployeeProfileFormDrawer.vue'
import DepartmentTreeSelect from '@/components/DepartmentTreeSelect.vue'
import {
  ROOT_DEPT_ID,
  departments,
  deptById,
  deptChildren,
  deptDirectMembers,
  deptMemberCount,
  deptTotalMemberCount,
  deptSubtreeIds,
  leaderOptions,
  buildDeptTree,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  type Department,
  type DepartmentInput,
  type DeptTreeNode,
} from './data'

const router = useRouter()

/* ========== 部门树 ========== */
const treeKeyword = ref('')
const treeData = computed(() => buildDeptTree(treeKeyword.value))
const selectedKeys = ref<string[]>([ROOT_DEPT_ID])
const expandedKeys = ref<string[]>([])

const collectKeys = (nodes: DeptTreeNode[]): string[] =>
  nodes.flatMap(node => [node.key, ...collectKeys(node.children || [])])

// 数据变化后保持全部展开
watch(
  treeData,
  nodes => {
    expandedKeys.value = collectKeys(nodes)
  },
  { immediate: true },
)

const selectDept = (id: string) => {
  selectedKeys.value = [id]
}

/* ========== 当前部门 ========== */
const dept = computed<Department>(
  () => deptById(selectedKeys.value[0] ?? ROOT_DEPT_ID) ?? deptById(ROOT_DEPT_ID)!,
)
const isRoot = computed(() => dept.value.id === ROOT_DEPT_ID)
const parentDept = computed(() =>
  dept.value.parentId ? deptById(dept.value.parentId) : undefined,
)
const childDepts = computed(() => deptChildren(dept.value.id))
const directMembers = computed(() => deptDirectMembers(dept.value))
const directCount = computed(() => deptMemberCount(dept.value))
const totalCount = computed(() => deptTotalMemberCount(dept.value))

const childRows = computed(() =>
  childDepts.value.map(child => ({
    ...child,
    totalCount: deptTotalMemberCount(child),
  })),
)

/* ========== 表格列 ========== */
const memberColumns = [
  { title: '姓名', dataIndex: 'name', slotName: 'name', width: 140 },
  { title: '工号', dataIndex: 'employeeNo', width: 90 },
  { title: '角色', dataIndex: 'position' },
  { title: '人员类型', dataIndex: 'employeeCategory', width: 130 },
  { title: '状态', dataIndex: 'status', slotName: 'status', width: 90 },
  { title: '入职日期', dataIndex: 'entryDate', width: 110 },
  { title: '操作', slotName: 'actions', width: 90 },
]

const childColumns = [
  { title: '部门名称', dataIndex: 'name', slotName: 'name' },
  { title: '部门 ID', dataIndex: 'id', width: 130 },
  { title: '负责人', dataIndex: 'leader', width: 100 },
  { title: '成员（含子部门）', dataIndex: 'totalCount', width: 140 },
  { title: '排序权重', dataIndex: 'order', width: 90 },
  { title: '操作', slotName: 'actions', width: 100 },
]

const statusColor = (s: EmployeeStatus) =>
  ({ active: 'green', probation: 'orange', leave: 'gray', resigned: 'red' })[s]

/** 详情：跳到员工档案详情页 */
const viewProfile = (record: Employee) => {
  router.push(`/employee-profile/${record.id}`)
}

/* ========== 创建 / 更新部门 ========== */
type DeptDrawerMode = 'create' | 'edit'

const deptDrawerVisible = ref(false)
const deptDrawerMode = ref<DeptDrawerMode>('create')
const deptForm = reactive<DepartmentInput>({
  name: '',
  customId: '',
  parentId: ROOT_DEPT_ID,
  order: 100,
  leader: '',
  enabled: true,
})

// 更新时不能把父部门选成自己或自己的下级
const parentExcludeIds = computed(() =>
  deptDrawerMode.value === 'edit' ? deptSubtreeIds(dept.value.id) : [],
)

// 抽屉关闭时一并收起下拉面板（否则按 Esc 关闭抽屉后下拉会残留在页面上）
const selectPopup = reactive({ parent: false, leader: false })
watch(deptDrawerVisible, visible => {
  if (!visible) {
    selectPopup.parent = false
    selectPopup.leader = false
  }
})

const openDeptDrawer = (mode: DeptDrawerMode) => {
  deptDrawerMode.value = mode
  if (mode === 'edit') {
    const d = dept.value
    Object.assign(deptForm, {
      name: d.name,
      customId: d.customId,
      parentId: d.parentId ?? ROOT_DEPT_ID,
      order: d.order,
      leader: d.leader,
      enabled: d.enabled,
    })
  } else {
    Object.assign(deptForm, {
      name: '',
      customId: '',
      parentId: dept.value.id,
      order: 100,
      leader: '',
      enabled: true,
    })
  }
  deptDrawerVisible.value = true
}

/**
 * 点「保存」：返回 true 关闭抽屉，返回 false 保持打开
 * （a-drawer 的 ok 按钮默认会直接关闭，用 before-ok 才能在校验失败时留住已填内容）
 */
const handleDeptSubmit = () => {
  const isEdit = deptDrawerMode.value === 'edit'
  const result = isEdit
    ? updateDepartment(dept.value.id, deptForm)
    : createDepartment(deptForm)
  if (!result.ok) {
    Message.warning(result.message)
    return false
  }
  Message.success(
    isEdit ? `已更新部门：${deptForm.name.trim()}` : `已创建部门：${deptForm.name.trim()}`,
  )
  deptDrawerVisible.value = false
  if (!isEdit) selectedKeys.value = [result.id]
  return true
}

const handleDeleteDept = () => {
  const target = dept.value
  if (isRoot.value) return
  Modal.confirm({
    title: '删除部门',
    content: `确定要删除部门「${target.name}」吗？部门下有成员或子部门时无法删除。`,
    okText: '删除',
    cancelText: '取消',
    okButtonProps: { status: 'danger' },
    onOk: () => {
      const result = deleteDepartment(target.id)
      if (!result.ok) {
        Message.warning(result.message)
        return
      }
      Message.success(`已删除部门：${target.name}`)
      selectedKeys.value = [target.parentId ?? ROOT_DEPT_ID]
    },
  })
}

/* ========== 添加员工 ========== */
const empFormVisible = ref(false)
</script>

<style scoped lang="scss">
.organization-page {
  padding: $spacing-5;
}

.drawer-form {
  padding: 0 $spacing-2;
}

.org-layout {
  display: grid;
  grid-template-columns: 288px minmax(0, 1fr);
  gap: $spacing-4;
  align-items: start;
}

.org-main {
  display: flex;
  flex-direction: column;
  gap: $spacing-4;
  min-width: 0;
}

/* ===== 部门树 ===== */
.tree-wrap {
  margin-top: $spacing-2;
  max-height: calc(100vh - 260px);
  overflow: auto;
}

.tree-node-title {
  display: flex;
  align-items: center;
  gap: $spacing-2;
  width: 100%;
  min-width: 0;
}

.tree-node-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tree-node-count {
  margin-left: auto;
  font-size: $font-size-caption;
  color: $color-neutral-7;
}

.tree-foot {
  margin-top: $spacing-2;
  padding-top: $spacing-3;
  border-top: 1px dashed $color-neutral-4;
  font-size: $font-size-caption;
  color: $color-neutral-7;
  line-height: 1.7;
}

/* ===== 部门详情 ===== */
.dept-hero {
  display: flex;
  align-items: flex-start;
  gap: $spacing-4;
  flex-wrap: wrap;
  margin-bottom: $spacing-4;
}

.dept-hero-info {
  min-width: 0;
}

.dept-hero-title {
  display: flex;
  align-items: center;
  gap: $spacing-2;
  flex-wrap: wrap;

  h2 {
    margin: 0;
    font-size: $font-size-title;
    font-weight: $font-weight-medium;
    color: $color-neutral-10;
  }
}

.dept-hero-actions {
  margin-left: auto;
  display: flex;
  gap: $spacing-2;
}

/* ===== 卡片标题 ===== */
.card-title {
  display: flex;
  align-items: center;
  gap: $spacing-2;
  font-weight: $font-weight-medium;
  color: $color-neutral-10;

  .card-sub {
    font-size: $font-size-caption;
    font-weight: $font-weight-regular;
    color: $color-neutral-7;
  }
}

/* ===== 表格 ===== */
.table-name-cell {
  display: inline-flex;
  align-items: center;
  gap: $spacing-2;
}

.table-name {
  font-weight: $font-weight-medium;
  color: $color-neutral-10;
}

.employee-avatar {
  background: $color-primary-1;
  flex-shrink: 0;
}

@media (max-width: 1100px) {
  .org-layout {
    grid-template-columns: 1fr;
  }

  .tree-wrap {
    max-height: 320px;
  }
}
</style>
