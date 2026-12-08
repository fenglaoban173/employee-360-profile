<template>
  <div class="employee-management-page">
    <!-- ========== 总览指标 ========== -->
    <a-row :gutter="16" class="stats-row">
      <a-col :flex="1">
        <StatCard icon="user-group" theme="primary" label="在职员工" :value="stats.onDuty" unit="人" />
      </a-col>
      <a-col :flex="1">
        <StatCard icon="clock-circle" theme="warning" label="试用期 / 实习期" :value="stats.probation" unit="人" />
      </a-col>
      <a-col :flex="1">
        <StatCard icon="history" theme="error" label="已离职" :value="stats.resigned" unit="人" />
      </a-col>
      <a-col :flex="1">
        <StatCard icon="storage" theme="purple" label="有成员的部门" :value="stats.deptWithMembers" unit="个" />
      </a-col>
    </a-row>

    <!-- ========== 筛选 ========== -->
    <a-card class="filter-card" :bordered="false">
      <a-row :gutter="16" align="center">
        <a-col :span="7">
          <a-input v-model="filters.keyword" placeholder="搜索姓名 / 工号 / 手机号 / 邮箱" allow-clear>
            <template #prefix><icon-search /></template>
          </a-input>
        </a-col>
        <a-col :span="5">
          <DepartmentTreeSelect v-model="filters.department" placeholder="全部部门" />
        </a-col>
        <a-col :span="5">
          <a-select v-model="filters.category" placeholder="全部人员类型" allow-clear>
            <a-option v-for="c in employeeCategories" :key="c" :value="c">{{ c }}</a-option>
          </a-select>
        </a-col>
        <a-col :span="5">
          <a-select v-model="filters.status" placeholder="全部状态" allow-clear>
            <a-option v-for="s in statusOptions" :key="s.value" :value="s.value">{{ s.label }}</a-option>
          </a-select>
        </a-col>
        <a-col :span="2" class="filter-actions">
          <a-button @click="handleReset">重置</a-button>
        </a-col>
      </a-row>
    </a-card>

    <!-- ========== 列表 ========== -->
    <a-card class="list-card" :bordered="false">
      <template #title>
        <div class="list-card-title">
          <span>员工列表</span>
          <span class="list-count">{{ filteredList.length }} 人</span>
        </div>
      </template>
      <template #extra>
        <a-button type="primary" @click="openCreate">
          <template #icon><icon-plus /></template>
          创建员工
        </a-button>
      </template>

      <a-table
        :data="filteredList"
        :pagination="{ pageSize: 10, showTotal: true }"
        row-key="id"
        :columns="columns"
      >
        <template #name="{ record }">
          <div class="table-name-cell">
            <a-avatar :size="32" class="employee-avatar">
              <img :src="record.avatar" :alt="record.name" />
            </a-avatar>
            <span class="table-name-text">
              <span class="table-name">{{ record.name }}</span>
              <span v-if="record.enName" class="table-name-en">{{ record.enName }}</span>
            </span>
          </div>
        </template>
        <template #phone="{ record, rowIndex }">
          <span
            class="phone-revealable"
            @mouseenter="revealedPhoneIndex = rowIndex"
            @mouseleave="revealedPhoneIndex = null"
          >
            <icon-eye class="reveal-icon" />
            <span class="reveal-text">
              {{ revealedPhoneIndex === rowIndex ? record.phone : maskPhone(record.phone) }}
            </span>
          </span>
        </template>
        <template #position="{ record }">
          <span>{{ record.position }}</span>
          <a-tag v-if="record.jobLevel" size="small" class="level-tag">{{ record.jobLevel }}</a-tag>
        </template>
        <template #status="{ record }">
          <a-tag :color="statusColor(record.status)" size="small">
            {{ employeeStatusText(record.status, record.employeeCategory) }}
          </a-tag>
        </template>
        <template #actions="{ record }">
          <span class="row-actions">
            <a-button type="text" size="small" @click="viewProfile(record)">
              <template #icon><icon-eye /></template>
              详情
            </a-button>
            <a-button type="text" size="small" @click="openEdit(record)">
              <template #icon><icon-edit /></template>
              更新
            </a-button>
            <a-button
              v-if="record.status !== 'resigned'"
              type="text"
              status="danger"
              size="small"
              @click="openResignConfirm(record)"
            >
              离职
            </a-button>
            <a-button v-else type="text" size="small" @click="openRestore(record)">
              恢复
            </a-button>
          </span>
        </template>
      </a-table>
    </a-card>

    <!-- ========== 创建 / 更新员工 ========== -->
    <EmployeeFormDrawer
      v-model:visible="formVisible"
      :employee="editingEmployee"
      @saved="handleSaved"
    />

    <!-- ========== 离职确认（页面正中居中） ========== -->
    <a-modal
      v-model:visible="resignConfirmVisible"
      title="员工离职"
      :ok-text="'确认离职'"
      :cancel-text="'取消'"
      :ok-button-props="{ status: 'danger' }"
      :mask-closable="false"
      @ok="handleResignOk"
    >
      <div class="delete-confirm-body">
        <icon-exclamation-circle class="delete-confirm-icon" />
        <span class="delete-confirm-text">{{ resignConfirmContent }}</span>
      </div>
    </a-modal>

    <!-- ========== 恢复离职员工 ========== -->
    <RestoreEmployeeDrawer
      v-model:visible="restoreVisible"
      :employee="restoreTarget"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Message } from '@arco-design/web-vue'
import StatCard from '@/components/StatCard.vue'
import {
  IconSearch,
  IconEye,
  IconPlus,
  IconEdit,
  IconExclamationCircle,
} from '@arco-design/web-vue/es/icon'
import { employees, type Employee, type EmployeeStatus } from '@/views/employee-profile/data'
import { deptFilterNames } from '@/views/organization/data'
import DepartmentTreeSelect from '@/components/DepartmentTreeSelect.vue'
import { employeeStatusText, maskPhone } from '@/utils/format'
import EmployeeFormDrawer from './components/EmployeeFormDrawer.vue'
import RestoreEmployeeDrawer from './components/RestoreEmployeeDrawer.vue'
import {
  employeeCategories,
  resignEmployee,
  statusOptions,
} from './data'

const router = useRouter()

const stats = computed(() => {
  const onDuty = employees.filter(e => e.status !== 'resigned').length
  const probation = employees.filter(e => e.status === 'probation').length
  const resigned = employees.filter(e => e.status === 'resigned').length
  const deptWithMembers = new Set(
    employees.filter(e => e.status !== 'resigned').map(e => e.department),
  ).size
  return { onDuty, probation, resigned, deptWithMembers }
})

const filters = reactive({
  keyword: '',
  department: undefined as string | undefined,
  category: undefined as string | undefined,
  status: undefined as EmployeeStatus | undefined,
})

const filteredList = computed(() => {
  const kw = filters.keyword.trim().toLowerCase()
  const kwDigits = kw.replace(/\D/g, '')
  // 部门筛选：选中部门及其下级部门的成员都算
  const deptNames = filters.department ? deptFilterNames(filters.department) : null
  return employees.filter(e => {
    if (deptNames && !deptNames.includes(e.department)) return false
    if (filters.category && e.employeeCategory !== filters.category) return false
    if (filters.status && e.status !== filters.status) return false
    if (!kw) return true
    return (
      e.name.toLowerCase().includes(kw) ||
      e.employeeNo.toLowerCase().includes(kw) ||
      e.email.toLowerCase().includes(kw) ||
      (kwDigits.length > 0 && e.phone.replace(/\D/g, '').includes(kwDigits))
    )
  })
})

const handleReset = () => {
  filters.keyword = ''
  filters.department = undefined
  filters.category = undefined
  filters.status = undefined
}

const columns = [
  { title: '姓名', dataIndex: 'name', slotName: 'name', width: 150 },
  { title: '工号', dataIndex: 'employeeNo', width: 90 },
  { title: '手机号', dataIndex: 'phone', slotName: 'phone', width: 150 },
  { title: '企业邮箱', dataIndex: 'email', width: 210 },
  { title: '部门', dataIndex: 'department', width: 100 },
  { title: '职务 / 职级', dataIndex: 'position', slotName: 'position', width: 180 },
  { title: '人员类型', dataIndex: 'employeeCategory', width: 130 },
  { title: '状态', dataIndex: 'status', slotName: 'status', width: 90 },
  { title: '操作', slotName: 'actions', width: 200, fixed: 'right' as const },
]

const statusColor = (s: EmployeeStatus) =>
  ({ active: 'green', probation: 'orange', leave: 'gray', resigned: 'red' })[s]

/* ========== 手机号脱敏：悬浮显示明文 ========== */
const revealedPhoneIndex = ref<number | null>(null)

/* ========== 创建 / 更新 ========== */
const formVisible = ref(false)
const editingEmployee = ref<Employee | null>(null)

const openCreate = () => {
  editingEmployee.value = null
  formVisible.value = true
}

const openEdit = (record: Employee) => {
  editingEmployee.value = record
  formVisible.value = true
}

const handleSaved = () => {
  // 列表直接读共享数据，无需手动刷新
}

/** 详情：跳到员工档案详情页 */
const viewProfile = (record: Employee) => {
  router.push(`/employee-profile/${record.id}`)
}

/* ========== 离职 / 恢复 ========== */
const resignConfirmVisible = ref(false)
const resignTarget = ref<Employee | null>(null)
const resignConfirmContent = computed(() =>
  resignTarget.value
    ? `确定要将「${resignTarget.value.name}」设为离职吗？离职后可在员工管理中恢复。`
    : '',
)

const openResignConfirm = (record: Employee) => {
  resignTarget.value = record
  resignConfirmVisible.value = true
}

const handleResignOk = () => {
  const target = resignTarget.value
  if (!target) return
  resignEmployee(target.id)
  Message.success(`已将「${target.name}」设为离职，可在列表中恢复`)
  resignConfirmVisible.value = false
}

const restoreVisible = ref(false)
const restoreTarget = ref<Employee | null>(null)

const openRestore = (record: Employee) => {
  restoreTarget.value = record
  restoreVisible.value = true
}
</script>

<style scoped lang="scss">
.employee-management-page {
  padding: $spacing-5;
}

.stats-row {
  margin-bottom: $spacing-5;
}

.filter-card {
  margin-bottom: $spacing-5;
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
}

.list-card-title {
  display: flex;
  align-items: center;
  gap: $spacing-2;
  font-weight: $font-weight-medium;
  color: $color-neutral-10;

  .list-count {
    font-size: $font-size-caption;
    font-weight: $font-weight-regular;
    color: $color-neutral-7;
  }
}

.table-name-cell {
  display: inline-flex;
  align-items: center;
  gap: $spacing-2;
}

.table-name-text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.table-name {
  font-weight: $font-weight-medium;
  color: $color-neutral-10;
}

.table-name-en {
  font-size: $font-size-caption;
  color: $color-neutral-7;
}

.employee-avatar {
  background: $color-primary-1;
  flex-shrink: 0;
}

.level-tag {
  margin-left: $spacing-1;
}

.phone-revealable {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 4px;
  border-radius: $border-radius-sm;
  cursor: pointer;
  transition: background-color $transition-fast;

  &:hover {
    background: $color-primary-1;
  }

  .reveal-icon {
    color: $color-neutral-5;
    transition: color $transition-fast;
  }

  &:hover .reveal-icon {
    color: $color-primary-6;
  }

  .reveal-text {
    font-feature-settings: 'tnum';
  }
}

/* ===== 二次确认弹窗（与员工档案的删除确认一致） ===== */
.delete-confirm-body {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 4px 0;

  .delete-confirm-icon {
    color: $color-error-6;
    font-size: 22px;
    flex-shrink: 0;
    margin-top: 1px;
  }

  .delete-confirm-text {
    color: $color-neutral-8;
    font-size: $font-size-body;
    line-height: 1.6;
  }
}

.row-actions {
  display: inline-flex;
  align-items: center;
  gap: 0;
  white-space: nowrap;
  flex-wrap: nowrap;

  :deep(.arco-btn) {
    padding-left: 4px;
    padding-right: 4px;
  }
}
</style>
