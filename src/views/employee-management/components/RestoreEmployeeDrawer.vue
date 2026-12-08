<template>
  <a-drawer
    :visible="visible"
    title="恢复离职员工"
    placement="right"
    :width="480"
    :mask-closable="false"
    ok-text="恢复"
    cancel-text="取消"
    :on-before-ok="handleOk"
    @cancel="handleCancel"
    @update:visible="handleVisibleChange"
  >
    <a-form :model="form" layout="vertical" class="drawer-form">
      <a-form-item label="目标员工">
        <a-input
          :model-value="employee ? `${employee.name}（${employee.employeeNo}）` : ''"
          disabled
        />
      </a-form-item>
      <a-form-item label="恢复到的部门" required>
        <DepartmentTreeSelect
          v-model="form.department"
          v-model:popup-visible="popupVisible"
          value-type="name"
          placeholder="请选择部门"
        />
      </a-form-item>
    </a-form>
  </a-drawer>
</template>

<script setup lang="ts">
/**
 * RestoreEmployeeDrawer - 恢复离职员工（员工档案 / 员工管理共用）
 *
 * 打开时默认选中员工原部门，可改到其他部门；确认后状态改为已转正并清空离职日期。
 */
import { reactive, ref, watch } from 'vue'
import { Message } from '@arco-design/web-vue'
import type { Employee } from '@/views/employee-profile/data'
import DepartmentTreeSelect from '@/components/DepartmentTreeSelect.vue'
import { restoreEmployee } from '../data'

const props = defineProps<{
  visible: boolean
  employee?: Employee | null
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'restored', record: Employee): void
}>()

const form = reactive({ department: '' })
const popupVisible = ref(false)

watch(
  () => props.visible,
  visible => {
    // 抽屉关闭时一并收起下拉面板
    popupVisible.value = false
    if (visible) form.department = props.employee?.department || ''
  },
)

const handleCancel = () => {
  emit('update:visible', false)
}

/** Esc 等方式关闭抽屉时同步给父组件 */
const handleVisibleChange = (value: boolean) => {
  if (!value) emit('update:visible', false)
}

/** 返回 true 关闭抽屉，返回 false 保持打开 */
const handleOk = () => {
  const target = props.employee
  if (!target) return false
  if (!form.department) {
    Message.warning('请选择恢复到的部门')
    return false
  }
  const record = restoreEmployee(target.id, form.department)
  if (!record) {
    Message.warning('员工不存在')
    return false
  }
  Message.success(`已恢复「${record.name}」为在职`)
  emit('restored', record)
  emit('update:visible', false)
  return true
}
</script>

<style scoped lang="scss">
.drawer-form {
  padding: 0 $spacing-2;
}
</style>
