import { computed, reactive } from 'vue'
import { employees } from '@/views/employee-profile/data'

/** 根部门 ID（对应原型里的 "0"） */
export const ROOT_DEPT_ID = '0'

/** 部门层级上限 / 单个部门下的子部门上限 */
export const MAX_DEPT_DEPTH = 25
export const MAX_DEPT_CHILDREN = 1000

export interface Department {
  id: string
  name: string
  /** 自定义部门 ID（租户内唯一，选填） */
  customId: string
  /** 父部门 ID，根部门为 null */
  parentId: string | null
  /** 排序权重，越小越靠前 */
  order: number
  /** 部门负责人姓名，空串表示未设置 */
  leader: string
  /** 部门 HRBP 姓名，空串表示未设置 */
  hrbp: string
  /** 是否已创建并关联部门群 */
  hasGroup: boolean
  enabled: boolean
}

/** 部门树节点（a-tree / a-tree-select 的数据结构，带成员数） */
export interface DeptTreeNode {
  key: string
  title: string
  /** 部门层级路径（不含根部门），如「技术部 / 前端组」 */
  path: string
  /** 成员数（含子部门，不含已离职） */
  count: number
  disabled?: boolean
  children?: DeptTreeNode[]
}

export interface DepartmentInput {
  name: string
  customId: string
  parentId: string
  order: number
  leader: string
  enabled: boolean
}

export type DeptResult = { ok: true; id: string } | { ok: false; message: string }

const dept = (
  id: string,
  name: string,
  parentId: string | null,
  order: number,
  extra: Partial<Department> = {},
): Department => ({
  id,
  name,
  customId: '',
  parentId,
  order,
  leader: '',
  hrbp: '',
  hasGroup: false,
  enabled: true,
  ...extra,
})

export const departments: Department[] = reactive([
  dept(ROOT_DEPT_ID, '央广时代', null, 0),

  // 北京分公司：现有员工所在的 7 个部门
  dept('od-bj', '北京分公司', ROOT_DEPT_ID, 10, { leader: '陈欣宜', hasGroup: true }),
  dept('od-tech', '技术部', 'od-bj', 10, { leader: '张明远', hrbp: '陈欣宜', hasGroup: true }),
  dept('od-prod', '产品部', 'od-bj', 20, { leader: '李思雨', hrbp: '陈欣宜', hasGroup: true }),
  dept('od-design', '设计部', 'od-bj', 30, { hrbp: '陈欣宜' }),
  dept('od-ops', '运营部', 'od-bj', 40, { hrbp: '陈欣宜', hasGroup: true }),
  dept('od-hr', '人力资源部', 'od-bj', 50, { leader: '陈欣宜', hrbp: '陈欣宜', hasGroup: true }),
  dept('od-mkt', '市场部', 'od-bj', 60, { leader: '顾晓阳', hrbp: '陈欣宜' }),
  dept('od-fin', '财务部', 'od-bj', 70, { leader: '周敏', hrbp: '陈欣宜' }),

  // 上海分公司
  dept('od-sh', '上海分公司', ROOT_DEPT_ID, 20, { leader: '陆振东', hasGroup: true }),
  dept('od-sh-sales', '华东销售部', 'od-sh', 10, { leader: '陆振东', hasGroup: true }),
  dept('od-sh-brand', '品牌策划部', 'od-sh', 20, { leader: '沈墨白' }),
  dept('od-sh-cs', '客户成功部', 'od-sh', 30, { leader: '韩雪' }),

  // 深圳分公司
  dept('od-sz', '深圳分公司', ROOT_DEPT_ID, 30, { leader: '邱志远', hasGroup: true }),
  dept('od-sz-sales', '华南销售部', 'od-sz', 10, { leader: '邱志远', hasGroup: true }),
  dept('od-sz-hw', '硬件研发部', 'od-sz', 20, { leader: '林致远' }),
  dept('od-sz-scm', '供应链管理部', 'od-sz', 30, { leader: '高远' }),

  // 成都分公司
  dept('od-cd', '成都分公司', ROOT_DEPT_ID, 40, { leader: '谭若曦', hasGroup: true }),
  dept('od-cd-sales', '西南销售部', 'od-cd', 10, { leader: '谭若曦' }),
  dept('od-cd-media', '新媒体运营部', 'od-cd', 20, { leader: '冯乐', hasGroup: true }),
  dept('od-cd-service', '客服中心', 'od-cd', 30, { leader: '秦小满' }),
])

/* ========== 查询 ========== */

export const deptById = (id: string) => departments.find(d => d.id === id)

export const deptByName = (name: string) => departments.find(d => d.name === name)

/** 直属子部门，按排序权重升序 */
export const deptChildren = (id: string) =>
  departments.filter(d => d.parentId === id).sort((a, b) => a.order - b.order)

/** 部门及其所有下级部门的 ID */
export const deptSubtreeIds = (id: string): string[] => {
  const out = [id]
  deptChildren(id).forEach(c => out.push(...deptSubtreeIds(c.id)))
  return out
}

/** 部门层级：根部门为 0 */
export const deptDepth = (dept: Department): number => {
  let depth = 0
  let parentId = dept.parentId
  while (parentId) {
    depth++
    parentId = deptById(parentId)?.parentId ?? null
  }
  return depth
}

/** 部门层级路径（不含根部门），如「技术部 / 前端组」；根部门返回自身名称 */
export const deptPathLabel = (dept: Department): string => {
  const names = [dept.name]
  let parentId = dept.parentId
  while (parentId && parentId !== ROOT_DEPT_ID) {
    const parent = deptById(parentId)
    if (!parent) break
    names.unshift(parent.name)
    parentId = parent.parentId
  }
  return names.join(' / ')
}

/** 部门筛选用：选中部门及其所有下级部门的名称 */
export const deptFilterNames = (id: string): string[] =>
  deptSubtreeIds(id)
    .map(deptId => deptById(deptId)?.name)
    .filter((name): name is string => !!name)

/** 直属成员（含已离职） */
export const deptDirectMembers = (dept: Department) =>
  employees.filter(e => e.department === dept.name)

/** 直属成员数（不含已离职） */
export const deptMemberCount = (dept: Department) =>
  deptDirectMembers(dept).filter(e => e.status !== 'resigned').length

/** 成员数（含子部门，不含已离职） */
export const deptTotalMemberCount = (dept: Department) => {
  const names = deptSubtreeIds(dept.id).map(id => deptById(id)?.name)
  return employees.filter(e => names.includes(e.department) && e.status !== 'resigned').length
}

/** 所有非根部门名称，按树形顺序（员工档案 / 员工管理的部门下拉共用） */
export const departmentNames = computed(() => {
  const names: string[] = []
  const walk = (id: string) => {
    deptChildren(id).forEach(child => {
      names.push(child.name)
      walk(child.id)
    })
  }
  walk(ROOT_DEPT_ID)
  return names
})

/** 可选为部门负责人的员工（在职 / 试用期 / 实习期 / 休假） */
export const leaderOptions = computed(() =>
  employees.filter(e => e.status !== 'resigned').map(e => e.name),
)

/**
 * 生成部门树数据
 * @param keyword 按部门名称 / 英文名称过滤，保留命中节点及其上级
 * @param excludeIds 禁选的节点（更新部门时排除自身及下级）
 */
export const buildDeptTree = (keyword = '', excludeIds: string[] = []): DeptTreeNode[] => {
  const kw = keyword.trim().toLowerCase()
  const walk = (id: string): DeptTreeNode | null => {
    const dept = deptById(id)
    if (!dept) return null
    const children = deptChildren(id)
      .map(child => walk(child.id))
      .filter((node): node is DeptTreeNode => node !== null)
    const hit = !kw || dept.name.toLowerCase().includes(kw)
    if (!hit && !children.length) return null
    return {
      key: dept.id,
      title: dept.name,
      path: deptPathLabel(dept),
      count: deptTotalMemberCount(dept),
      disabled: excludeIds.includes(dept.id),
      children: children.length ? children : undefined,
    }
  }
  const root = walk(ROOT_DEPT_ID)
  return root ? [root] : []
}

/* ========== 增删改 ========== */

const fail = (message: string): DeptResult => ({ ok: false, message })

const genDeptId = () => {
  let id = ''
  do {
    id = `od-${Math.random().toString(36).slice(2, 10)}`
  } while (deptById(id))
  return id
}

const normalizeOrder = (order: number) => {
  const n = Math.round(Number(order))
  if (!Number.isFinite(n)) return 100
  return Math.min(100000, Math.max(0, n))
}

const checkName = (name: string, selfId?: string): DeptResult | null => {
  if (!name) return fail('请输入部门名称')
  if (name.length > 64) return fail('部门名称不能超过 64 个字符')
  if (name.includes('/')) return fail('部门名称不能包含 “/”')
  const dup = deptByName(name)
  if (dup && dup.id !== selfId) return fail(`部门名称「${name}」已存在`)
  return null
}

export const createDepartment = (input: DepartmentInput): DeptResult => {
  const name = input.name.trim()
  const nameErr = checkName(name)
  if (nameErr) return nameErr

  const parent = deptById(input.parentId)
  if (!parent) return fail('请选择父部门')
  if (deptDepth(parent) + 1 >= MAX_DEPT_DEPTH) return fail(`部门层级不能超过 ${MAX_DEPT_DEPTH} 层`)
  if (deptChildren(parent.id).length >= MAX_DEPT_CHILDREN)
    return fail(`同一部门下的子部门不能超过 ${MAX_DEPT_CHILDREN} 个`)

  const customId = input.customId.trim()
  if (customId && departments.some(d => d.customId === customId))
    return fail(`自定义部门 ID「${customId}」已存在`)

  const dept: Department = {
    id: genDeptId(),
    name,
    customId,
    parentId: parent.id,
    order: normalizeOrder(input.order),
    leader: input.leader,
    hrbp: '',
    hasGroup: false,
    enabled: input.enabled,
  }
  departments.push(dept)
  return { ok: true, id: dept.id }
}

export const updateDepartment = (id: string, input: DepartmentInput): DeptResult => {
  const dept = deptById(id)
  if (!dept) return fail('部门不存在')

  const name = input.name.trim()
  const nameErr = checkName(name, id)
  if (nameErr) return nameErr

  // 根部门没有父部门，其余部门不允许把父部门设成自己或自己的下级
  let parentId: string | null = null
  if (id !== ROOT_DEPT_ID) {
    const parent = deptById(input.parentId)
    if (!parent) return fail('请选择父部门')
    if (parent.id === id || deptSubtreeIds(id).includes(parent.id))
      return fail('父部门不能是当前部门或其下级部门')
    if (deptDepth(parent) + 1 >= MAX_DEPT_DEPTH)
      return fail(`部门层级不能超过 ${MAX_DEPT_DEPTH} 层`)
    parentId = parent.id
  }

  const customId = input.customId.trim()
  if (customId && departments.some(d => d.customId === customId && d.id !== id))
    return fail(`自定义部门 ID「${customId}」已存在`)

  // 员工档案按部门名称关联，改名时同步直属成员的部门
  if (name !== dept.name) {
    employees.forEach(e => {
      if (e.department === dept.name) e.department = name
    })
  }

  dept.name = name
  dept.customId = customId
  dept.parentId = parentId
  dept.order = normalizeOrder(input.order)
  dept.leader = input.leader
  dept.enabled = input.enabled
  return { ok: true, id }
}

export const deleteDepartment = (id: string): DeptResult => {
  const dept = deptById(id)
  if (!dept) return fail('部门不存在')
  if (id === ROOT_DEPT_ID) return fail('根部门不能删除')

  const childCount = deptChildren(id).length
  const memberCount = deptDirectMembers(dept).length
  if (childCount || memberCount)
    return fail(`部门下仍有 ${childCount} 个子部门 / ${memberCount} 名成员，需先清空`)

  departments.splice(departments.indexOf(dept), 1)
  return { ok: true, id }
}
