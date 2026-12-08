<template>
  <a-drawer
    :visible="visible"
    :title="isEdit ? '更新员工信息' : '创建员工'"
    placement="right"
    :width="640"
    :mask-closable="false"
    ok-text="保存"
    cancel-text="取消"
    :on-before-ok="handleOk"
    @cancel="handleCancel"
    @update:visible="handleVisibleChange"
  >
    <a-form :model="form" layout="vertical" class="drawer-form">
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="姓名" required>
            <a-input v-model="form.name" placeholder="请输入姓名" :max-length="64" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="性别" required>
            <a-radio-group v-model="form.gender">
              <a-radio value="男">男</a-radio>
              <a-radio value="女">女</a-radio>
            </a-radio-group>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="英文名">
            <a-input v-model="form.enName" placeholder="如：Ming Zhang" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="工号">
            <a-input
              v-model="form.employeeNo"
              :disabled="isEdit"
              :placeholder="isEdit ? '' : '留空则自动生成'"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="手机号" required>
            <a-input v-model="form.phone" placeholder="请输入手机号" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="企业邮箱">
            <a-input v-model="form.email" placeholder="name@example.com" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="所属部门（主部门）" required>
            <DepartmentTreeSelect
              v-model="form.department"
              v-model:popup-visible="selectPopup.department"
              value-type="name"
              placeholder="请选择部门"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="人员类型">
            <a-select
              v-model="form.employeeCategory"
              v-model:popup-visible="selectPopup.category"
              placeholder="请选择人员类型"
              allow-clear
            >
              <a-option v-for="c in employeeCategories" :key="c" :value="c">{{ c }}</a-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="职务">
            <a-input v-model="form.position" placeholder="如：前端工程师" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="职级">
            <a-input v-model="form.jobLevel" placeholder="如：P6" />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="直属上级">
            <a-select
              v-model="form.reportTo"
              v-model:popup-visible="selectPopup.leader"
              placeholder="未设置"
              allow-clear
            >
              <a-option v-for="e in leaderOptions" :key="e.id" :value="e.name">
                {{ e.name }}（{{ e.department }}）
              </a-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col v-if="!isEdit" :span="12">
          <a-form-item label="入职日期">
            <a-date-picker v-model="form.entryDate" style="width: 100%" placeholder="请选择入职日期" />
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
  </a-drawer>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { Message } from '@arco-design/web-vue'
import { employees, type Employee } from '@/views/employee-profile/data'
import DepartmentTreeSelect from '@/components/DepartmentTreeSelect.vue'
import { employeeStatusText } from '@/utils/format'
import {
  createEmployee,
  employeeCategories,
  today,
  updateEmployee,
  validateEmployeeInput,
  type EmployeeInput,
} from '../data'

const props = defineProps<{
  visible: boolean
  /** 传入员工则为「更新」，不传为「创建」 */
  employee?: Employee | null
  /** 创建时预选的部门 */
  defaultDepartment?: string
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'saved', record: Employee): void
}>()

const isEdit = computed(() => !!props.employee)

const emptyForm = (): EmployeeInput => ({
  name: '',
  enName: '',
  gender: '',
  phone: '',
  email: '',
  employeeNo: '',
  department: props.defaultDepartment || '',
  employeeCategory: '正式员工',
  position: '',
  jobLevel: '',
  reportTo: '',
  entryDate: today(),
})

const form = reactive<EmployeeInput>(emptyForm())

/** 直属上级候选：在职员工，不含本人 */
const leaderOptions = computed(() =>
  employees.filter(e => e.status !== 'resigned' && e.id !== props.employee?.id),
)

// 抽屉关闭时一并收起下拉面板（否则按 Esc 关闭抽屉后下拉会残留在页面上）
const selectPopup = reactive({ department: false, category: false, leader: false })

watch(
  () => props.visible,
  visible => {
    selectPopup.department = false
    selectPopup.category = false
    selectPopup.leader = false
    if (!visible) return
    Object.assign(form, emptyForm())
    const e = props.employee
    if (e) {
      form.name = e.name
      form.enName = e.enName || ''
      form.gender = e.gender
      form.phone = e.phone
      form.email = e.email
      form.employeeNo = e.employeeNo
      form.department = e.department
      form.employeeCategory = e.employeeCategory
      form.position = e.position
      form.jobLevel = e.jobLevel || ''
      form.reportTo = e.reportTo
      form.entryDate = e.entryDate
    }
  },
)

const handleCancel = () => {
  emit('update:visible', false)
}

/** Esc 等方式关闭抽屉时同步给父组件 */
const handleVisibleChange = (value: boolean) => {
  if (!value) emit('update:visible', false)
}

/**
 * 点「保存」：返回 true 关闭抽屉，返回 false 保持打开
 * （a-drawer 的 ok 按钮默认会直接关闭，用 before-ok 才能在校验失败时留住已填内容）
 */
const handleOk = () => {
  const error = validateEmployeeInput(form, props.employee?.id)
  if (error) {
    Message.warning(error)
    return false
  }

  if (props.employee) {
    const record = updateEmployee(props.employee.id, form)
    if (!record) {
      Message.warning('员工不存在')
      return false
    }
    Message.success(`已更新员工信息：${record.name}`)
    emit('saved', record)
  } else {
    const record = createEmployee(form)
    Message.success(
      `已创建员工：${record.name}（状态：${employeeStatusText(record.status, record.employeeCategory)}）`,
    )
    emit('saved', record)
  }
  return true
}
</script>

<style scoped lang="scss">
.drawer-form {
  padding: 0 $spacing-2;
}
</style>
