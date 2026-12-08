<template>
  <a-tree-select
    :model-value="modelValue"
    :popup-visible="popupVisible"
    :data="treeData"
    :placeholder="placeholder"
    :tree-props="{ defaultExpandAll: true }"
    allow-clear
    style="width: 100%"
    @update:model-value="handleChange"
    @update:popup-visible="emit('update:popupVisible', $event)"
  >
    <!-- 选中后显示完整层级路径，避免同名部门分不清归属 -->
    <template #label>
      <span class="dept-select-label">{{ selectedPath }}</span>
    </template>
  </a-tree-select>
</template>

<script setup lang="ts">
/**
 * DepartmentTreeSelect - 按组织架构层级选择部门的下拉
 *
 * - 选中后输入框里显示层级路径（如「北京分公司 / 技术部」）
 * - valueType="id"（默认）值为部门 ID，用于筛选；
 *   valueType="name" 值为部门名称，用于表单（员工按部门名称关联）
 * - excludeIds：禁选的部门（更新部门时排除自身及下级）
 */
import { computed } from 'vue'
import { buildDeptTree, type DeptTreeNode } from '@/views/organization/data'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    placeholder?: string
    valueType?: 'id' | 'name'
    excludeIds?: string[]
    popupVisible?: boolean
  }>(),
  {
    placeholder: '部门',
    valueType: 'id',
    // 显式给 undefined 默认值：不传时保持「非受控」，
    // 否则布尔类型 prop 缺省会被 Vue 转成 false，下拉就永远打不开
    popupVisible: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | undefined): void
  (e: 'update:popupVisible', value: boolean): void
}>()

/** 名称模式下把节点的 key 换成部门名称 */
const toNode = (node: DeptTreeNode): DeptTreeNode => ({
  ...node,
  key: props.valueType === 'name' ? node.title : node.key,
  children: node.children?.map(toNode),
})

const treeData = computed(() => buildDeptTree('', props.excludeIds).map(toNode))

/** 节点 key → 层级路径 */
const pathByKey = computed(() => {
  const map = new Map<string, string>()
  const walk = (nodes: DeptTreeNode[]) => {
    nodes.forEach(node => {
      map.set(node.key, node.path)
      if (node.children) walk(node.children)
    })
  }
  walk(treeData.value)
  return map
})

const selectedPath = computed(() =>
  props.modelValue ? pathByKey.value.get(props.modelValue) ?? '' : '',
)

const handleChange = (value: unknown) => {
  emit('update:modelValue', value === undefined || value === '' ? undefined : String(value))
}
</script>

<style scoped lang="scss">
.dept-select-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
