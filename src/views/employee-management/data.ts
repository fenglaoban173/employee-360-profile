import { employees, type Employee } from '@/views/employee-profile/data'

/**
 * 员工管理 - 数据操作
 *
 * 直接读写员工档案的共享 mock 数据（`employees`），
 * 所以这里创建 / 更新 / 离职 / 恢复的员工，在员工档案列表和详情里同步可见。
 */

/** 人员类型选项（与员工档案的 employeeCategory 字段保持一致） */
export const employeeCategories = [
  '正式员工',
  '实习生员工',
  '劳务派遣员工',
  '外包员工',
  '兼职员工',
]

/** 状态筛选项（按 Employee.status 过滤，文案覆盖实习生口径） */
export const statusOptions = [
  { value: 'active', label: '已转正' },
  { value: 'probation', label: '试用期 / 实习期' },
  { value: 'leave', label: '休假' },
  { value: 'resigned', label: '离职' },
]

export interface EmployeeInput {
  name: string
  enName: string
  /** 表单里允许未选择 */
  gender: '男' | '女' | ''
  phone: string
  email: string
  employeeNo: string
  department: string
  employeeCategory: string
  position: string
  jobLevel: string
  reportTo: string
  entryDate: string
}

const pad = (n: number) => String(n).padStart(2, '0')

/** 今天（本地时区），YYYY-MM-DD */
export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const digits = (phone: string) => phone.replace(/\D/g, '')

/** 统一成员工档案里的手机号格式：138-0000-0000 */
export const formatPhone = (phone: string) => {
  const d = digits(phone)
  if (d.length !== 11) return phone.trim()
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`
}

const normEmail = (email: string) => email.trim().toLowerCase()

/** 下一个可用工号：E10001 → E10011 */
export const nextEmployeeNo = () => {
  const max = employees.reduce((m, e) => {
    const n = parseInt(e.employeeNo.replace(/\D/g, ''), 10)
    return Number.isNaN(n) ? m : Math.max(m, n)
  }, 10000)
  return `E${max + 1}`
}

/** 表单校验，返回错误文案；通过则返回 null */
export const validateEmployeeInput = (
  input: EmployeeInput,
  editingId?: number,
): string | null => {
  if (!input.name.trim()) return '请输入姓名'
  if (!input.gender) return '请选择性别'
  if (!input.department) return '请选择所属部门'

  const phone = digits(input.phone)
  if (!phone) return '请输入手机号'
  if (employees.some(e => e.id !== editingId && digits(e.phone) === phone))
    return '手机号已被其他员工使用'

  const email = normEmail(input.email)
  if (email && employees.some(e => e.id !== editingId && normEmail(e.email) === email))
    return '邮箱已被其他员工使用'

  const no = input.employeeNo.trim()
  if (no && employees.some(e => e.id !== editingId && e.employeeNo.toLowerCase() === no.toLowerCase()))
    return '工号已被其他员工使用'

  return null
}

/** 创建员工：写入共享数据，初始状态为试用期（实习生员工显示为实习期） */
export const createEmployee = (input: EmployeeInput): Employee => {
  const name = input.name.trim()
  const entryDate = input.entryDate || today()
  const position = input.position.trim() || '—'
  const employeeNo = input.employeeNo.trim() || nextEmployeeNo()

  const record: Employee = {
    id: employees.reduce((m, e) => Math.max(m, e.id), 0) + 1,
    employeeNo,
    name,
    enName: input.enName.trim(),
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${employeeNo}`,
    email: input.email.trim(),
    phone: formatPhone(input.phone),
    department: input.department,
    position,
    jobLevel: input.jobLevel.trim(),
    status: 'probation',
    entryDate,
    birthDate: '',
    gender: input.gender as '男' | '女',
    nativePlace: '',
    address: '',
    reportTo: input.reportTo,
    workLocation: '',
    contractType: '',
    contractEnd: '',
    employeeCategory: input.employeeCategory || '正式员工',
    idCard: '',
    ethnicity: '',
    maritalStatus: '',
    hukouAddress: '',
    emergencyContact: '',
    emergencyPhone: '',
    highestEducation: '',
    graduateSchool: '',
    departmentTenure: '',
    education: { school: '', major: '', degree: '', period: '' },
    career: [],
    workHistory: [],
    educationHistory: [],
    performance: [],
    family: [],
    growthRecords: [
      {
        type: 'entry',
        date: entryDate,
        title: '入职办理',
        description: `入职部门：${input.department}\n入职岗位：${position}`,
      },
    ],
    contracts: [],
    salaries: [],
    trainings: [],
    rewards: [],
    attachments: [],
  }
  employees.unshift(record)
  return record
}

/** 更新员工基础信息（工号、入职日期不在此处修改） */
export const updateEmployee = (id: number, input: EmployeeInput): Employee | null => {
  const target = employees.find(e => e.id === id)
  if (!target) return null
  target.name = input.name.trim()
  target.enName = input.enName.trim()
  if (input.gender) target.gender = input.gender
  target.phone = formatPhone(input.phone)
  target.email = input.email.trim()
  target.department = input.department
  target.employeeCategory = input.employeeCategory || target.employeeCategory
  if (input.position.trim()) target.position = input.position.trim()
  target.jobLevel = input.jobLevel.trim()
  target.reportTo = input.reportTo
  return target
}

/** 离职：状态改为离职并记录离职日期 */
export const resignEmployee = (id: number): Employee | null => {
  const target = employees.find(e => e.id === id)
  if (!target) return null
  target.status = 'resigned'
  target.departureDate = today()
  return target
}

/** 恢复离职员工：状态改回已转正，可同时调整部门 */
export const restoreEmployee = (id: number, department?: string): Employee | null => {
  const target = employees.find(e => e.id === id)
  if (!target) return null
  target.status = 'active'
  target.departureDate = undefined
  if (department) target.department = department
  return target
}
