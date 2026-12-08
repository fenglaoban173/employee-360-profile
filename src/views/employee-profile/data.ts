import { reactive } from 'vue'

export type EmployeeStatus = 'active' | 'probation' | 'leave' | 'resigned'

/** 员工档案 - 共享 mock 数据（员工 360° 档案详情页使用） */

export interface GrowthRecord {
  type: 'entry' | 'regularization' | 'training' | 'performance' | 'transfer' | 'promotion' | 'salary' | 'resignation'
  date: string
  title: string
  description: string
}

export interface Contract {
  name: string
  type: string
  startDate: string
  endDate: string
  position: string
  /** 关联的合同附件（对应 employee.attachments 中 category='合同' 的文件 name），无附件时为空数组 */
  attachments: string[]
}

/** 合同类型选项（与新增员工表单中的合同类型保持一致） */
export const contractTypeOptions = [
  '劳动合同',
  '实习协议',
  '劳务派遣合同',
  '外包合同',
  '兼职合同',
]

/** 角色选项（员工档案的添加 / 编辑表单与列表筛选共用，对应 Employee.position） */
export const roleOptions = [
  '技术总监',
  '生服设计师',
  '直播运营',
  '生活服务-主播',
  '生活服务负责人',
  '人事-其他',
  '行政',
  '素材人员',
  '技术人员',
  '直播',
  '人事专员',
  '人事主管',
  '财务-总账会计',
  '法务',
  '财务总监',
  '运营人员',
  '素材负责人',
  '运营负责人',
  '财务BP',
  '财务总监（废弃）',
  '销售',
  '销售总监',
  '媒介',
  '媒介总监',
]

/** 转正审批记录（飞书审批同步，只读） */
export interface RegularizationApproval {
  /** 节点名称：提交 / 审批 */
  node: string
  /** 审批人姓名 */
  approver: string
  /** 审批结果：已提交 / 已同意 / 已拒绝 / 自动通过 */
  result: string
  /** 审批意见 */
  comment?: string
  /** 审批时间（YYYY-MM-DD HH:mm） */
  time: string
}

/** 转正文档（飞书云文档，只读） */
export interface RegularizationDoc {
  /** 文档标题 */
  name: string
  /** 预览地址（相对路径，兼容子路径部署） */
  url: string
}

/** 考评人角色：决定评分表底部意见栏的标题 */
export type AssessmentRole = 'directLeader' | 'partnerLeader' | 'chairman'

/** 考评结论 */
export type AssessmentConclusion = '正常转正' | '延长试用' | '劝退'

/** 考评表模板：评价要点 */
export interface AssessmentItemTemplate {
  /** 评价要点 */
  point: string
  /** 评价标准 */
  standard: string
  /** 项目分值 */
  maxScore: number
}

/** 考评表模板：考核项目分组 */
export interface AssessmentGroupTemplate {
  /** 考核项目：工作业绩 / 工作态度 / 综合能力 */
  name: string
  /** 该组满分 */
  total: number
  /** 评价要点列表 */
  items: AssessmentItemTemplate[]
}

/** 考勤情况 */
export interface AssessmentAttendance {
  /** 迟到：实际/应到（次） */
  late: string
  /** 事假：实际/应出勤（小时） */
  personalLeave: string
  /** 病假（小时） */
  sickLeave: string
}

/** 转正考评（每位考评人一份，飞书同步的文档记录，只读） */
export interface RegularizationAssessment {
  /** 记录 id */
  id: string
  /** 考评人姓名 */
  assessor: string
  /** 考评人角色（决定底部意见栏标题） */
  role: AssessmentRole
  /** 考评时间（YYYY-MM-DD HH:mm） */
  time: string
  /** 考勤情况 */
  attendance: AssessmentAttendance
  /** 各项得分，key = 评价要点 */
  scores: Record<string, number>
  /** 结论 */
  conclusion: AssessmentConclusion
  /** 考评意见 */
  comment: string
}

/** 转正记录（数据由飞书同步，前端只读） */
export interface RegularizationRecord {
  /** 转正日期 */
  date: string
  /** 转正文档 */
  doc?: RegularizationDoc
  /** 备注 */
  description?: string
  /** 审批记录（按时间正序） */
  approvals: RegularizationApproval[]
  /** 考核记录（按时间正序） */
  assessments?: RegularizationAssessment[]
}

export interface SalaryRecord {
  effectiveDate: string
  amount: string
  change: string
  approver: string
}

export interface TrainingRecord {
  date: string
  name: string
  type: '内部' | '外部'
  /** 内部培训的讲师 */
  lecturer?: string
  /** 外部培训的机构名称 */
  institution?: string
  location: string
  duration: number
  remark?: string
}

export interface RewardRecord {
  date: string
  level: '公司级' | '部门级' | '团队级'
  title: string
  reason: string
}

/** 附件的文件类型（细粒度，对应一份具体的入职 / 离职材料） */
export type AttachmentCategory =
  | '身份证证件'
  | '银行卡证件'
  | '白底照片'
  | '学历证书'
  | '离职证明'
  | '体检报告'
  | '个人简历'
  | '薪资流水'
  | '入职通知书'
  | '廉洁从业规定'
  | '入职承诺书'
  | '保密协议'
  | '劳动合同'

/** 附件文件类型下拉选项（13 类，按业务约定顺序） */
export const attachmentCategoryOptions: AttachmentCategory[] = [
  '身份证证件',
  '银行卡证件',
  '白底照片',
  '学历证书',
  '离职证明',
  '体检报告',
  '个人简历',
  '薪资流水',
  '入职通知书',
  '廉洁从业规定',
  '入职承诺书',
  '保密协议',
  '劳动合同',
]

export interface Attachment {
  name: string
  category: AttachmentCategory
  size: string
  uploadDate: string
  uploader: string
}

export interface WorkHistoryItem {
  period: string[]
  company: string
  title: string
  reference: string
  referencePhone: string
  reason: string
}

export interface EducationHistoryItem {
  period: string[]
  degree: string
  school: string
  major: string
}

export interface Employee {
  id: number
  employeeNo: string
  name: string
  /** 英文名（员工管理维护，选填） */
  enName?: string
  avatar: string
  email: string
  phone: string
  department: string
  position: string
  /** 职级，如 P6（员工管理维护，选填） */
  jobLevel?: string
  status: EmployeeStatus
  entryDate: string
  departureDate?: string
  birthDate: string
  gender: '男' | '女'
  nativePlace: string
  address: string
  reportTo: string
  workLocation: string
  contractType: string
  contractEnd: string
  employeeCategory: string
  idCard: string
  ethnicity: string
  maritalStatus: string
  hukouAddress: string
  emergencyContact: string
  emergencyPhone: string
  highestEducation: string
  graduateSchool: string
  departmentTenure: string
  education: {
    school: string
    major: string
    degree: string
    period: string
  }
  career: { period: string; title: string; department: string; description: string }[]
  workHistory: WorkHistoryItem[]
  educationHistory: EducationHistoryItem[]
  performance: { period: string; score: number; level: string; comment: string }[]
  family: { relation: string; name: string; company: string; phone: string }[]
  contractReleased?: boolean
  growthRecords: GrowthRecord[]
  regularizations?: RegularizationRecord[]
  contracts: Contract[]
  salaries: SalaryRecord[]
  trainings: TrainingRecord[]
  rewards: RewardRecord[]
  attachments: Attachment[]
}

const avatar = (seed: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`

/** 通用：员工成长记录模板 */
const buildGrowth = (
  type: GrowthRecord['type'],
  date: string,
  title: string,
  description: string
): GrowthRecord => ({ type, date, title, description })

/** 转正文档：飞书云文档预览地址（mock 用本地静态页，接入后换成真实飞书文档链接） */
const MOCK_REGULARIZATION_DOC_URL = './mock/regularization-doc.html'

/**
 * 转正考评表模板（考核项目 / 评价要点 / 评价标准 / 项目分值）
 * 与纸质《员工转正考评表》一致，三组满分合计 100 分
 */
export const ASSESSMENT_GROUPS: AssessmentGroupTemplate[] = [
  {
    name: '工作业绩',
    total: 40,
    items: [
      { point: '工作态度及任务', standard: '绩效突出，能够很好的完成工作任务', maxScore: 20 },
      { point: '工作效率', standard: '工作响快，及时完成各项任务，时效性高', maxScore: 10 },
      { point: '工作质量', standard: '可保证工作质量，无因工作失误而影响公司利益的情况', maxScore: 10 },
    ],
  },
  {
    name: '工作态度',
    total: 30,
    items: [
      { point: '积极性', standard: '主动了解与公司/岗位有关信息，熟知并遵守公司的各项制度，能对工作提出建设性意见', maxScore: 10 },
      { point: '纪律性', standard: '遵守公司各项规章制度及上级指示，忠于自己的岗位职责', maxScore: 10 },
      { point: '团队意识', standard: '自觉维护团队荣誉，不拖团队后腿，有较强的团队向心力', maxScore: 5 },
      { point: '责任感', standard: '有责任感，工作尽心，敢于承担责任', maxScore: 5 },
    ],
  },
  {
    name: '综合能力',
    total: 30,
    items: [
      { point: '基础技能', standard: '是否具有扎实的专业知识，并在日常的工作中充分发挥和实践', maxScore: 10 },
      { point: '沟通表达能力', standard: '有疑问时积极和同事沟通，接纳他人意见，并可以积极主动向上级反馈意见', maxScore: 10 },
      { point: '执行能力', standard: '能够理解工作要求，执行能力强，处理灵活', maxScore: 5 },
      { point: '学习能力', standard: '勤奋好学，努力学习各项与工作相关的工作技能，更好的完成工作', maxScore: 5 },
    ],
  },
]

/** 考评结论选项 */
export const ASSESSMENT_CONCLUSIONS: AssessmentConclusion[] = ['正常转正', '延长试用', '劝退']

/** 考评表底部说明 */
export const ASSESSMENT_NOTES = [
  '满分100分，90—100分，同意转正，并可作为重点培养对象；',
  '80—90分，同意转正，同时部门负责人应加强该员工的各项培训，提升其综合素质；',
  '80分以下，不能转正，根据实际情况可做延长试用期或辞退处理。',
]

/** 考评表满分（三组合计） */
export const ASSESSMENT_MAX_SCORE = ASSESSMENT_GROUPS.reduce((sum, g) => sum + g.total, 0)

/** 考评人角色文案 */
export const assessmentRoleText = (role: AssessmentRole): string => {
  if (role === 'directLeader') return '部门直属领导'
  if (role === 'partnerLeader') return '协作部门'
  if (role === 'chairman') return '董事长'
  return '考评人'
}

/**
 * 评分表底部意见栏标题（按当前考评人角色切换，只显示一个）
 * 部门直属领导 → 用人部门意见；协作部门 → 协作部门意见；董事长 → 董事长意见
 */
export const assessmentCommentLabel = (role: AssessmentRole): string => {
  if (role === 'directLeader') return '用人部门意见'
  if (role === 'partnerLeader') return '协作部门意见'
  if (role === 'chairman') return '董事长意见'
  return '意见'
}

/** 某份考评记录的总得分 */
export const assessmentTotal = (a: RegularizationAssessment): number =>
  ASSESSMENT_GROUPS.reduce(
    (sum, g) => sum + g.items.reduce((s, item) => s + (a.scores[item.point] ?? 0), 0),
    0,
  )

/** 默认考勤情况 */
const DEFAULT_ATTENDANCE: AssessmentAttendance = {
  late: '0/22',
  personalLeave: '8/440',
  sickLeave: '0',
}

/** 通用：转正文档模板 */
const buildRegularizationDoc = (
  department: string,
  name: string
): RegularizationDoc => ({
  name: `${department}-转正述职文档-${name}`,
  url: MOCK_REGULARIZATION_DOC_URL,
})

/** 通用：转正审批记录模板 */
const buildApproval = (
  node: string,
  approver: string,
  result: string,
  time: string,
  comment?: string
): RegularizationApproval => ({ node, approver, result, time, comment })

/** 通用：转正考核记录模板 */
const buildAssessment = (
  id: string,
  assessor: string,
  role: AssessmentRole,
  time: string,
  scores: number[][],
  conclusion: AssessmentConclusion,
  comment: string,
  attendance: AssessmentAttendance = DEFAULT_ATTENDANCE,
): RegularizationAssessment => {
  // scores 按模板顺序铺平：scores[组下标][组内项下标]
  const flat: Record<string, number> = {}
  ASSESSMENT_GROUPS.forEach((g, gi) => {
    g.items.forEach((it, ii) => {
      flat[it.point] = scores[gi]?.[ii] ?? 0
    })
  })
  return { id, assessor, role, time, attendance, scores: flat, conclusion, comment }
}

/* =========================================================
   分公司员工 mock（上海 / 深圳 / 成都 / 北京剩余部门）
   用 buildEmployee 统一补齐档案字段，只需指定差异部分
   ========================================================= */

/** 员工种子数据：只写差异字段，其余由 buildEmployee 补默认值 */
interface EmployeeSeed {
  id: number
  employeeNo: string
  name: string
  department: string
  /** 角色（对应 Employee.position，取值见 roleOptions） */
  position: string
  gender: '男' | '女'
  entryDate: string
  reportTo: string
  workLocation: string
  status?: EmployeeStatus
  employeeCategory?: string
  birthDate?: string
  nativePlace?: string
  address?: string
  highestEducation?: string
  graduateSchool?: string
  contractType?: string
  contractEnd?: string
  emergencyContact?: string
  emergencyPhone?: string
  maritalStatus?: string
}

/** 司龄（按入职日期算到今天） */
const tenureText = (entryDate: string): string => {
  const start = new Date(entryDate).getTime()
  if (Number.isNaN(start)) return '—'
  const months = Math.max(0, Math.floor((Date.now() - start) / (1000 * 60 * 60 * 24 * 30)))
  if (months < 12) return `${months} 个月`
  const years = Math.floor(months / 12)
  const rest = months % 12
  return rest ? `${years} 年 ${rest} 个月` : `${years} 年`
}

/** 生成一份完整的员工档案（未指定的字段用默认值） */
const buildEmployee = (seed: EmployeeSeed): Employee => {
  const gender = seed.gender
  const category = seed.employeeCategory ?? '正式员工'
  const status = seed.status ?? 'active'
  const entryDate = seed.entryDate
  const birthDate = seed.birthDate ?? '1995-06-15'
  const education = seed.highestEducation ?? '本科'
  const school = seed.graduateSchool ?? '—'
  const contractType = seed.contractType ?? '劳动合同'
  const contractEnd = seed.contractEnd ?? '2028-06-30'
  const emergencyContact = seed.emergencyContact ?? '家属'
  const emergencyPhone = seed.emergencyPhone ?? '138-0000-0000'
  const idCard = `110101${birthDate.replace(/-/g, '')}0000`
  const isIntern = category === '实习生员工'

  return {
    id: seed.id,
    employeeNo: seed.employeeNo,
    name: seed.name,
    enName: '',
    avatar: avatar(seed.employeeNo),
    email: `${seed.employeeNo.toLowerCase()}@example.com`,
    phone: `138-${seed.employeeNo.slice(-4)}-${seed.employeeNo.slice(-4)}`,
    department: seed.department,
    position: seed.position,
    jobLevel: '',
    status,
    entryDate,
    birthDate,
    gender,
    nativePlace: seed.nativePlace ?? '—',
    address: seed.address ?? `${seed.workLocation}市`,
    reportTo: seed.reportTo,
    workLocation: seed.workLocation,
    contractType,
    contractEnd,
    employeeCategory: category,
    idCard,
    ethnicity: '汉族',
    maritalStatus: seed.maritalStatus ?? '未婚',
    hukouAddress: '—',
    emergencyContact,
    emergencyPhone,
    highestEducation: education,
    graduateSchool: school,
    departmentTenure: tenureText(entryDate),
    education: { school, major: '—', degree: education, period: '2014 - 2018' },
    career: [
      {
        period: `${entryDate.slice(0, 7)} - 至今`,
        title: seed.position,
        department: seed.department,
        description: `在${seed.department}担任${seed.position}。`,
      },
    ],
    workHistory: [
      {
        period: [entryDate, ''],
        company: '本公司',
        title: seed.position,
        reference: seed.reportTo,
        referencePhone: '138-0002-0002',
        reason: '入职',
      },
    ],
    educationHistory: [
      { period: ['2014-09-01', '2018-06-30'], degree: education, school, major: '—' },
    ],
    performance: [
      { period: '2026 Q3', score: 85, level: 'B+', comment: '工作表现符合预期。' },
    ],
    family: [
      { relation: '父亲', name: emergencyContact, company: '—', phone: emergencyPhone },
    ],
    growthRecords: [
      buildGrowth(
        'entry',
        entryDate,
        '入职办理',
        `入职部门：${seed.department}\n入职岗位：${seed.position}${isIntern ? '\n入职状态：实习期' : ''}`,
      ),
    ],
    contracts: [
      {
        name: isIntern ? '实习协议（6 个月）' : '劳动合同（3 年）',
        type: contractType,
        startDate: entryDate,
        endDate: contractEnd,
        position: seed.position,
        attachments: [isIntern ? '实习协议.pdf' : '劳动合同.pdf'],
      },
    ],
    salaries: [
      {
        effectiveDate: entryDate,
        amount: isIntern ? '5,000 元/月（实习补贴）' : '15,000 元/月',
        change: '—',
        approver: '陈欣宜',
      },
    ],
    trainings: [
      {
        date: entryDate,
        name: '新员工入职培训',
        type: '内部',
        lecturer: '集团 HR 中心',
        location: '线上（腾讯会议）',
        duration: 4,
      },
    ],
    rewards: [],
    attachments: [
      {
        name: '身份证扫描件.pdf',
        category: '身份证证件',
        size: '1.0 MB',
        uploadDate: entryDate,
        uploader: '陈秀英',
      },
    ],
  }
}

/** 各分公司 / 空部门的 mock 员工 */
const branchEmployees: Employee[] = [
  // ===== 北京分公司 =====
  buildEmployee({
    id: 11, employeeNo: 'E10011', name: '顾晓阳', department: '市场部', position: '运营负责人',
    gender: '男', entryDate: '2021-05-10', reportTo: '陈欣宜', workLocation: '北京',
    nativePlace: '山东 青岛', highestEducation: '本科', graduateSchool: '山东大学',
  }),
  buildEmployee({
    id: 12, employeeNo: 'E10012', name: '唐婉清', department: '市场部', position: '素材人员',
    gender: '女', entryDate: '2023-03-06', reportTo: '顾晓阳', workLocation: '北京',
    nativePlace: '天津', highestEducation: '大专', graduateSchool: '天津传媒学院',
  }),
  buildEmployee({
    id: 13, employeeNo: 'E10013', name: '周敏', department: '财务部', position: '财务总监',
    gender: '女', entryDate: '2020-02-17', reportTo: '陈欣宜', workLocation: '北京',
    nativePlace: '江苏 南京', highestEducation: '硕士研究生', graduateSchool: '南京大学',
  }),
  buildEmployee({
    id: 14, employeeNo: 'E10014', name: '田静', department: '财务部', position: '财务BP',
    gender: '女', entryDate: '2023-08-14', reportTo: '周敏', workLocation: '北京',
    nativePlace: '河北 石家庄', highestEducation: '本科', graduateSchool: '河北经贸大学',
  }),

  // ===== 上海分公司 =====
  buildEmployee({
    id: 15, employeeNo: 'E10015', name: '陆振东', department: '华东销售部', position: '销售总监',
    gender: '男', entryDate: '2019-11-04', reportTo: '陈欣宜', workLocation: '上海',
    nativePlace: '上海', highestEducation: '本科', graduateSchool: '复旦大学',
  }),
  buildEmployee({
    id: 16, employeeNo: 'E10016', name: '钱梦琪', department: '华东销售部', position: '销售',
    gender: '女', entryDate: '2024-01-15', reportTo: '陆振东', workLocation: '上海',
    nativePlace: '浙江 嘉兴', highestEducation: '本科', graduateSchool: '上海理工大学',
  }),
  buildEmployee({
    id: 17, employeeNo: 'E10017', name: '沈墨白', department: '品牌策划部', position: '素材负责人',
    gender: '男', entryDate: '2021-06-21', reportTo: '陆振东', workLocation: '上海',
    nativePlace: '浙江 杭州', highestEducation: '本科', graduateSchool: '中国美术学院',
  }),
  buildEmployee({
    id: 18, employeeNo: 'E10018', name: '白露', department: '品牌策划部', position: '素材人员',
    gender: '女', entryDate: '2025-03-03', reportTo: '沈墨白', workLocation: '上海',
    nativePlace: '江苏 苏州', highestEducation: '大专', graduateSchool: '苏州工艺美术职业技术学院',
  }),
  buildEmployee({
    id: 19, employeeNo: 'E10019', name: '韩雪', department: '客户成功部', position: '运营负责人',
    gender: '女', entryDate: '2020-09-14', reportTo: '陆振东', workLocation: '上海',
    nativePlace: '安徽 合肥', highestEducation: '本科', graduateSchool: '安徽大学',
  }),
  buildEmployee({
    id: 20, employeeNo: 'E10020', name: '曹宇航', department: '客户成功部', position: '运营人员',
    gender: '男', entryDate: '2024-07-01', reportTo: '韩雪', workLocation: '上海',
    nativePlace: '湖北 武汉', highestEducation: '本科', graduateSchool: '华中科技大学',
  }),

  // ===== 深圳分公司 =====
  buildEmployee({
    id: 21, employeeNo: 'E10021', name: '邱志远', department: '华南销售部', position: '销售总监',
    gender: '男', entryDate: '2019-05-20', reportTo: '陈欣宜', workLocation: '深圳',
    nativePlace: '广东 汕头', highestEducation: '本科', graduateSchool: '深圳大学',
  }),
  buildEmployee({
    id: 22, employeeNo: 'E10022', name: '吴思远', department: '华南销售部', position: '销售',
    gender: '男', entryDate: '2023-10-09', reportTo: '邱志远', workLocation: '深圳',
    nativePlace: '广东 揭阳', highestEducation: '大专', graduateSchool: '汕头职业技术学院',
  }),
  buildEmployee({
    id: 23, employeeNo: 'E10023', name: '林致远', department: '硬件研发部', position: '技术总监',
    gender: '男', entryDate: '2018-04-02', reportTo: '邱志远', workLocation: '深圳',
    nativePlace: '广东 广州', highestEducation: '硕士研究生', graduateSchool: '华南理工大学',
  }),
  buildEmployee({
    id: 24, employeeNo: 'E10024', name: '徐子豪', department: '硬件研发部', position: '技术人员',
    gender: '男', entryDate: '2024-06-11', reportTo: '林致远', workLocation: '深圳',
    nativePlace: '江西 赣州', highestEducation: '本科', graduateSchool: '江西理工大学',
  }),
  buildEmployee({
    id: 25, employeeNo: 'E10025', name: '高远', department: '供应链管理部', position: '行政',
    gender: '男', entryDate: '2021-09-13', reportTo: '邱志远', workLocation: '深圳',
    nativePlace: '湖南 长沙', highestEducation: '本科', graduateSchool: '中南大学',
  }),
  buildEmployee({
    id: 26, employeeNo: 'E10026', name: '罗静', department: '供应链管理部', position: '行政',
    gender: '女', entryDate: '2023-02-06', reportTo: '高远', workLocation: '深圳',
    nativePlace: '广西 桂林', highestEducation: '大专', graduateSchool: '桂林理工大学',
  }),

  // ===== 成都分公司 =====
  buildEmployee({
    id: 27, employeeNo: 'E10027', name: '谭若曦', department: '西南销售部', position: '销售总监',
    gender: '女', entryDate: '2020-03-23', reportTo: '陈欣宜', workLocation: '成都',
    nativePlace: '四川 成都', highestEducation: '本科', graduateSchool: '四川大学',
  }),
  buildEmployee({
    id: 28, employeeNo: 'E10028', name: '邓佳怡', department: '西南销售部', position: '销售',
    gender: '女', entryDate: '2024-05-20', reportTo: '谭若曦', workLocation: '成都',
    nativePlace: '云南 昆明', highestEducation: '本科', graduateSchool: '西南财经大学',
  }),
  buildEmployee({
    id: 29, employeeNo: 'E10029', name: '冯乐', department: '新媒体运营部', position: '直播运营',
    gender: '男', entryDate: '2022-07-11', reportTo: '谭若曦', workLocation: '成都',
    nativePlace: '四川 绵阳', highestEducation: '大专', graduateSchool: '四川传媒学院',
  }),
  buildEmployee({
    id: 30, employeeNo: 'E10030', name: '蒋雯', department: '新媒体运营部', position: '直播',
    gender: '女', entryDate: '2025-02-17', reportTo: '冯乐', workLocation: '成都',
    nativePlace: '重庆', highestEducation: '本科', graduateSchool: '重庆大学',
  }),
  buildEmployee({
    id: 31, employeeNo: 'E10031', name: '秦小满', department: '客服中心', position: '行政',
    gender: '女', entryDate: '2021-12-06', reportTo: '谭若曦', workLocation: '成都',
    nativePlace: '四川 德阳', highestEducation: '大专', graduateSchool: '四川工业科技学院',
  }),
  buildEmployee({
    id: 32, employeeNo: 'E10032', name: '雷佳', department: '客服中心', position: '运营人员',
    gender: '女', entryDate: '2024-09-02', reportTo: '秦小满', workLocation: '成都',
    nativePlace: '贵州 贵阳', highestEducation: '本科', graduateSchool: '贵州大学',
  }),
]

export const employees: Employee[] = reactive([

  {
    id: 1,
    employeeNo: 'E10001',
    name: '张明远',
    avatar: avatar('zhangmingyuan'),
    email: 'zhangmingyuan@example.com',
    phone: '138-0001-0001',
    department: '技术部',
    position: '技术人员',
    status: 'active',
    entryDate: '2022-04-18',
    birthDate: '1993-07-21',
    gender: '男',
    nativePlace: '浙江 杭州',
    address: '上海市浦东新区张江高科技园区',
    reportTo: '李思雨',
    workLocation: '上海',
    contractType: '劳动合同',
    contractEnd: '2027-04-17',
    employeeCategory: '正式员工',
    idCard: '330106199307210721',
    ethnicity: '汉族',
    maritalStatus: '已婚',
    hukouAddress: '浙江省杭州市西湖区文三路 88 号',
    emergencyContact: '张丽华',
    emergencyPhone: '138-0011-2233',
    contractReleased: true,
    family: [
      { relation: '父亲', name: '张建国', company: '杭州市第一建筑工程公司', phone: '138-0011-7700' },
      { relation: '母亲', name: '陈秀英', company: '杭州市西湖区社区医院', phone: '138-0011-7711' },
    ],
    highestEducation: '本科',
    graduateSchool: '浙江大学',
    departmentTenure: '2 年',
    education: { school: '浙江大学', major: '计算机科学与技术', degree: '本科', period: '2011 - 2015'},
    career: [
      { period: '2023.01 - 至今', title: '高级前端工程师', department: '技术部', description: '负责核心业务系统前端架构设计与团队 code review。' },
      { period: '2022.04 - 2022.12', title: '前端工程师', department: '技术部', description: '参与多个核心业务模块从 0 到 1 的搭建。' },
    ],
    workHistory: [
      { period: ['2022-04-18', ''], company: '本公司', title: '高级前端工程师', reference: '李思雨', referencePhone: '138-0002-0002', reason: '内部晋升' },
      { period: ['2022-04-18', '2022-12-31'], company: '本公司', title: '前端工程师', reference: '李思雨', referencePhone: '138-0002-0002', reason: '试用期转正' },
    ],
    educationHistory: [
      { period: ['2011-09-01', '2015-06-30'], degree: '本科', school: '浙江大学', major: '计算机科学与技术' },
    ],
    performance: [
      { period: '2026 Q1', score: 92, level: 'A', comment: '业务交付稳定，主导多个关键项目。' },
      { period: '2025 Q4', score: 88, level: 'B+', comment: '持续贡献，代码质量稳步提升。' },
      { period: '2025 Q3', score: 85, level: 'B+', comment: '完成 OKR，主动承担额外任务。' },
    ],
    growthRecords: [
      buildGrowth('entry', '2022-04-18', '入职办理', '入职部门：技术部\n入职岗位：前端工程师'),
      buildGrowth('regularization', '2022-07-18', '转正通过', '试用期满考核转正通过'),
      buildGrowth('training', '2022-08-10', '完成培训', '《产品方法论》内部培训，培训时长 16 学时'),
      buildGrowth('training', '2023-03-22', '完成培训', '《TypeScript 进阶实战》内部培训，培训时长 24 学时'),
      buildGrowth('performance', '2022-12-30', '年终绩效', '2022 年度绩效：优秀 等级 96 分'),
      buildGrowth('training', '2024-05-15', '完成培训', '《高级前端架构实战》外部培训，培训时长 32 学时'),
      buildGrowth('transfer', '2023-06-01', '岗位调整', '从「前端工程师」调整为「高级前端工程师」'),
      buildGrowth('promotion', '2024-06-01', '职级晋升', '从 P6 晋升至 P7'),
      buildGrowth('transfer', '2024-11-01', '岗位调整', '从「增长业务组·前端」调整为「架构组·前端」'),
      buildGrowth('salary', '2025-04-01', '薪资调整', '月度薪资由 32,000 调整为 36,000'),
      buildGrowth('transfer', '2025-09-01', '岗位调整', '从「架构组·前端」调整为「基础平台部·架构组」'),
    ],
    regularizations: [
      {
        date: '2022-07-18',
        description: '试用期满考核转正通过',
        doc: buildRegularizationDoc('技术部', '张明远'),
        approvals: [
          buildApproval('提交', '张明远', '已提交', '2022-07-15 11:07'),
          buildApproval('审批', '李思雨', '已同意', '2022-07-15 11:13'),
          buildApproval('审批', '陈欣宜', '已同意', '2022-07-15 17:53'),
          buildApproval('审批', '张明远', '自动通过', '2022-07-15 17:56', '之前已通过该审批，无需重复审批'),
        ],
        assessments: [
          buildAssessment('a1', '李思雨', 'directLeader', '2022-07-14 18:20', [[19, 9, 9], [9, 10, 5, 4], [9, 9, 5, 4]], '正常转正', '技术能力突出，试用期内独立完成 3 个需求模块，建议按期转正。'),
          buildAssessment('a2', '陈欣宜', 'partnerLeader', '2022-07-15 10:30', [[20, 9, 10], [10, 10, 5, 4], [9, 10, 4, 4]], '正常转正', '述职表达清晰，文档规范，协作主动，跨部门配合度高。'),
          buildAssessment('a3', '周建国', 'chairman', '2022-07-18 09:10', [[19, 9, 9], [9, 9, 5, 5], [9, 9, 3, 4]], '正常转正', '试用期内表现稳定，同意按期转正，纳入后备人才库培养。'),
        ],
      },
    ],
    contracts: [
      { name: '劳动合同（3+2 年）', type: '劳动合同', startDate: '2022-04-18', endDate: '2027-04-17', position: '前端工程师', attachments: ['劳动合同.pdf'] },
    ],
    salaries: [
      { effectiveDate: '2025-04-01', amount: '36,000 元/月', change: '+4,000', approver: '李思雨' },
      { effectiveDate: '2024-06-01', amount: '32,000 元/月', change: '+2,000', approver: '李思雨' },
      { effectiveDate: '2023-04-01', amount: '30,000 元/月', change: '+2,000', approver: '李思雨' },
    ],
    trainings: [
      { date: '2025-09-10', name: '高级前端架构实战', type: '外部', institution: '极客时间', location: '上海·浦东国际会议中心', duration: 24, remark: '微前端与前端性能优化实战' },
      { date: '2024-06-12', name: '《产品方法论》', type: '内部', lecturer: '李思雨（产品部）', location: '公司总部·3 楼培训室', duration: 8, remark: '需求拆解与 PRD 写作规范' },
      { date: '2022-08-10', name: '新员工入职培训', type: '内部', lecturer: '集团 HR 中心', location: '公司总部·1 楼大会议室', duration: 4 },
    ],
    rewards: [
      { date: '2025-01', level: '公司级', title: '年度优秀员工', reason: '2024 年度业务贡献突出，主导关键系统重构' },
      { date: '2024-03', level: '部门级', title: '技术之星', reason: 'Q1 季度技术分享贡献' },
    ],
    attachments: [
      { name: '身份证扫描件.pdf', category: '身份证证件', size: '1.2 MB', uploadDate: '2022-04-18', uploader: '张明远' },
      { name: '学历证书.pdf', category: '学历证书', size: '0.8 MB', uploadDate: '2022-04-18', uploader: '张明远' },
      { name: '劳动合同.pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2022-04-18', uploader: '陈秀英' },
    ],
  },
  {
    id: 2,
    employeeNo: 'E10002',
    name: '李思雨',
    avatar: avatar('lisiyu'),
    email: 'lisiyu@example.com',
    phone: '138-0002-0002',
    department: '产品部',
    position: '运营负责人',
    status: 'active',
    entryDate: '2020-09-01',
    birthDate: '1991-04-12',
    gender: '女',
    nativePlace: '江苏 苏州',
    address: '上海市徐汇区漕河泾',
    reportTo: '陈欣宜',
    workLocation: '上海',
    contractType: '劳动合同',
    contractEnd: '2026-08-31',
    employeeCategory: '正式员工',
    idCard: '320105199104120412',
    ethnicity: '汉族',
    maritalStatus: '已婚',
    hukouAddress: '江苏省南京市鼓楼区中央路 233 号',
    emergencyContact: '李建国',
    emergencyPhone: '138-0022-3344',
    contractReleased: true,
    family: [
      { relation: '配偶', name: '陈思远', company: '阿里巴巴集团', phone: '138-0022-3380' },
      { relation: '儿子', name: '李宇轩', company: '南京市北京东路小学', phone: '—' },
    ],
    highestEducation: '硕士研究生',
    graduateSchool: '复旦大学',
    departmentTenure: '5 年',
    education: { school: '复旦大学', major: '工商管理', degree: '硕士研究生', period: '2014 - 2017' },
    career: [
      { period: '2022.06 - 至今', title: '高级产品经理', department: '产品部', description: '负责增长方向产品规划与团队管理。' },
      { period: '2020.09 - 2022.05', title: '产品经理', department: '产品部', description: '负责核心产品的迭代与数据分析。' },
    ],
    workHistory: [
      { period: ['2020-09-01', ''], company: '本公司', title: '高级产品经理', reference: '陈欣宜', referencePhone: '138-0004-0004', reason: '内部晋升' },
      { period: ['2020-09-01', '2022-05-31'], company: '本公司', title: '产品经理', reference: '陈欣宜', referencePhone: '138-0004-0004', reason: '试用期转正' },
    ],
    educationHistory: [
      { period: ['2014-09-01', '2017-06-30'], degree: '硕士研究生', school: '复旦大学', major: '工商管理' },
    ],
    performance: [
      { period: '2026 Q1', score: 95, level: 'A+', comment: 'Q1 超额完成 OKR，业务指标显著上升。' },
      { period: '2025 Q4', score: 90, level: 'A', comment: '持续推动跨部门协作，口碑良好。' },
    ],
    growthRecords: [
      buildGrowth('entry', '2020-09-01', '入职办理', '入职部门：产品部\n入职岗位：产品经理'),
      buildGrowth('regularization', '2020-12-01', '转正通过', '试用期满考核转正通过'),
      buildGrowth('training', '2021-03-15', '完成培训', '《业务洞察方法论》内部培训，培训时长 24 学时'),
      buildGrowth('performance', '2021-12-30', '年终绩效', '2021 年度绩效：A 级，92 分'),
      buildGrowth('promotion', '2022-06-01', '职级晋升', '从「产品经理」晋升至「高级产品经理」'),
      buildGrowth('salary', '2023-04-01', '薪资调整', '月度薪资由 28,000 调整为 32,000'),
      buildGrowth('training', '2024-09-20', '完成培训', '《高效能团队管理》外部培训，培训时长 32 学时'),
      buildGrowth('performance', '2024-12-30', '年终绩效', '2024 年度绩效：A 级，93 分'),
      buildGrowth('salary', '2025-04-01', '薪资调整', '月度薪资由 32,000 调整为 38,000'),
    ],
    regularizations: [
      {
        date: '2020-12-01',
        description: '试用期满考核转正通过',
        doc: buildRegularizationDoc('产品部', '李思雨'),
        approvals: [
          buildApproval('提交', '李思雨', '已提交', '2020-11-28 09:24'),
          buildApproval('审批', '陈欣宜', '已同意', '2020-11-28 14:02'),
          buildApproval('审批', '陈秀英', '已同意', '2020-11-30 10:41'),
        ],
        assessments: [
          buildAssessment('a1', '陈欣宜', 'directLeader', '2020-11-27 17:40', [[18, 9, 9], [9, 9, 5, 5], [9, 9, 4, 5]], '正常转正', '需求分析能力强，产品思维清晰，具备独立负责模块的能力。'),
          buildAssessment('a2', '周建国', 'chairman', '2020-12-01 10:20', [[19, 9, 9], [9, 9, 4, 5], [9, 8, 4, 4]], '正常转正', '试用期内负责的支付项目按期上线，同意按期转正。'),
        ],
      },
    ],
    contracts: [
      { name: '劳动合同（3 年）', type: '劳动合同', startDate: '2020-09-01', endDate: '2023-08-31', position: '产品经理', attachments: ['劳动合同.pdf'] },
      { name: '劳动合同续签（3 年）', type: '劳动合同', startDate: '2023-09-01', endDate: '2026-08-31', position: '高级产品经理', attachments: ['劳动合同续签.pdf'] },
    ],
    salaries: [
      { effectiveDate: '2025-04-01', amount: '38,000 元/月', change: '+6,000', approver: '陈欣宜' },
      { effectiveDate: '2023-04-01', amount: '32,000 元/月', change: '+4,000', approver: '陈欣宜' },
      { effectiveDate: '2022-06-01', amount: '28,000 元/月', change: '+3,000', approver: '陈欣宜' },
    ],
    trainings: [
      { date: '2024-09-20', name: '《高效能团队管理》', type: '外部', institution: '阿里云开发者社区', location: '杭州·阿里西溪园区', duration: 24, remark: '含管理者情境演练' },
      { date: '2022-05-10', name: '产品经理进阶培训', type: '外部', institution: '产品派', location: '北京·中关村创业大街', duration: 32 },
      { date: '2021-03-15', name: '《业务洞察方法论》', type: '内部', lecturer: '王建国（战略部）', location: '公司总部·3 楼培训室', duration: 16 },
      { date: '2020-09-01', name: '新员工入职培训', type: '内部', lecturer: '集团 HR 中心', location: '公司总部·1 楼大会议室', duration: 4 },
    ],
    rewards: [
      { date: '2025-01', level: '公司级', title: '年度卓越贡献奖', reason: '主导增长方向产品，业务指标 +45%' },
      { date: '2023-01', level: '部门级', title: '产品之星', reason: '年度产品创新贡献' },
      { date: '2022-03', level: '部门级', title: '最佳协作奖', reason: '跨部门协作推动产品上线' },
    ],
    attachments: [
      { name: '身份证扫描件.pdf', category: '身份证证件', size: '1.2 MB', uploadDate: '2020-09-01', uploader: '李思雨' },
      { name: '硕士学位证书.pdf', category: '学历证书', size: '0.9 MB', uploadDate: '2020-09-01', uploader: '李思雨' },
      { name: '劳动合同.pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2020-09-01', uploader: '陈秀英' },
      { name: '劳动合同续签.pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2023-09-01', uploader: '陈秀英' },
    ],
  },
  {
    id: 3,
    employeeNo: 'E10003',
    name: '王浩然',
    avatar: avatar('wanghaoran'),
    email: 'wanghaoran@example.com',
    phone: '138-0003-0003',
    department: '设计部',
    position: '生服设计师',
    status: 'probation',
    entryDate: '2026-08-12',
    birthDate: '1998-11-05',
    gender: '男',
    nativePlace: '广东 深圳',
    address: '深圳市南山区科技园',
    reportTo: '李思雨',
    workLocation: '深圳',
    contractType: '实习协议',
    contractEnd: '2027-02-11',
    employeeCategory: '实习生员工',
    idCard: '440305199811051105',
    ethnicity: '汉族',
    maritalStatus: '未婚',
    hukouAddress: '广东省深圳市南山区粤海街道科技园南区',
    emergencyContact: '王志强',
    emergencyPhone: '138-0033-4455',
    contractReleased: true,
    family: [
      { relation: '父亲', name: '王志明', company: '深圳市南山区退休', phone: '138-0033-4490' },
    ],
    highestEducation: '本科',
    graduateSchool: '广州美术学院',
    departmentTenure: '2 个月',
    education: { school: '广州美术学院', major: '视觉传达设计', degree: '本科', period: '2017 - 2021' },
    career: [
      { period: '2026.08 - 至今', title: 'UI 设计师', department: '设计部', description: '试用期 - 参与移动端产品视觉设计。' },
    ],
    workHistory: [
      { period: ['2026-08-12', ''], company: '本公司', title: 'UI 设计师', reference: '李思雨', referencePhone: '138-0002-0002', reason: '试用期' },
    ],
    educationHistory: [
      { period: ['2017-09-01', '2021-06-30'], degree: '本科', school: '广州美术学院', major: '视觉传达设计' },
    ],
    performance: [
      { period: '2026 Q3', score: 80, level: 'B', comment: '试用期表现良好，设计输出符合预期。' },
    ],
    growthRecords: [
      buildGrowth('entry', '2026-08-12', '入职办理', '入职部门：设计部\n入职岗位：UI 设计师\n入职状态：试用期'),
      buildGrowth('training', '2026-08-20', '入职培训', '新员工入职培训，培训时长 16 学时'),
    ],
    contracts: [
      { name: '试用期劳动合同（6 个月）', type: '劳动合同', startDate: '2026-08-12', endDate: '2027-02-11', position: 'UI 设计师', attachments: ['试用期劳动合同.pdf'] },
    ],
    salaries: [
      { effectiveDate: '2026-08-12', amount: '15,000 元/月（试用期 80%）', change: '—', approver: '李思雨' },
    ],
    trainings: [
      { date: '2026-08-20', name: '新员工入职培训', type: '内部', lecturer: '集团 HR 中心', location: '公司总部·1 楼大会议室', duration: 4 },
      { date: '2026-09-05', name: '设计系统入门', type: '内部', lecturer: '刘子昂（运营部）', location: '线上（腾讯会议）', duration: 8, remark: '组件规范与设计走查流程' },
    ],
    rewards: [],
    attachments: [
      { name: '身份证扫描件.pdf', category: '身份证证件', size: '1.1 MB', uploadDate: '2026-08-12', uploader: '王浩然' },
      { name: '学历证书.pdf', category: '学历证书', size: '0.8 MB', uploadDate: '2026-08-12', uploader: '王浩然' },
      { name: '试用期劳动合同.pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2026-08-12', uploader: '陈秀英' },
    ],
  },
  {
    id: 4,
    employeeNo: 'E10004',
    name: '陈欣宜',
    avatar: avatar('chenxinyi'),
    email: 'chenxinyi@example.com',
    phone: '138-0004-0004',
    department: '人力资源部',
    position: '人事主管',
    status: 'active',
    entryDate: '2019-05-20',
    birthDate: '1990-02-18',
    gender: '女',
    nativePlace: '北京',
    address: '北京市朝阳区国贸',
    reportTo: '—',
    workLocation: '北京',
    contractType: '劳动合同',
    contractEnd: '2028-05-19',
    employeeCategory: '正式员工',
    idCard: '110105199002180218',
    ethnicity: '汉族',
    maritalStatus: '已婚',
    hukouAddress: '北京市朝阳区建国路 88 号',
    emergencyContact: '陈国强',
    emergencyPhone: '138-0044-5566',
    contractReleased: false,
    family: [
      { relation: '配偶', name: '林志辉', company: '字节跳动', phone: '138-0044-5590' },
      { relation: '女儿', name: '陈思涵', company: '北京市朝阳区某小学', phone: '—' },
    ],
    highestEducation: '本科',
    graduateSchool: '中国人民大学',
    departmentTenure: '7 年',
    education: { school: '中国人民大学', major: '人力资源管理', degree: '本科', period: '2008 - 2012' },
    career: [
      { period: '2021.04 - 至今', title: '高级 HRBP', department: '人力资源部', description: '对接技术部、产品部、运营部。' },
      { period: '2019.05 - 2021.03', title: 'HRBP', department: '人力资源部', description: '负责招聘与员工关系。' },
    ],
    workHistory: [
      { period: ['2019-05-20', ''], company: '本公司', title: '高级 HRBP', reference: '—', referencePhone: '—', reason: '内部晋升' },
      { period: ['2019-05-20', '2021-03-31'], company: '本公司', title: 'HRBP', reference: '—', referencePhone: '—', reason: '试用期转正' },
    ],
    educationHistory: [
      { period: ['2008-09-01', '2012-06-30'], degree: '本科', school: '中国人民大学', major: '人力资源管理' },
    ],
    performance: [
      { period: '2026 Q1', score: 89, level: 'A', comment: '员工满意度持续提升，组织氛围改善明显。' },
      { period: '2025 Q4', score: 86, level: 'B+', comment: '关键岗位招聘达成率 100%。' },
    ],
    growthRecords: [
      buildGrowth('entry', '2019-05-20', '入职办理', '入职部门：人力资源部\n入职岗位：HRBP'),
      buildGrowth('regularization', '2019-08-20', '转正通过', '试用期满考核转正通过'),
      buildGrowth('training', '2019-09-10', '完成培训', '《HR 三支柱模型》内部培训'),
      buildGrowth('promotion', '2021-04-01', '职级晋升', '从「HRBP」晋升至「高级 HRBP」'),
      buildGrowth('performance', '2022-12-30', '年终绩效', '2022 年度绩效：A 级，91 分'),
      buildGrowth('salary', '2023-04-01', '薪资调整', '月度薪资由 22,000 调整为 26,000'),
      buildGrowth('training', '2024-05-15', '完成培训', '《组织发展与人才盘点》外部培训'),
      buildGrowth('performance', '2024-12-30', '年终绩效', '2024 年度绩效：A 级，90 分'),
      buildGrowth('salary', '2025-04-01', '薪资调整', '月度薪资由 26,000 调整为 30,000'),
    ],
    regularizations: [
      {
        date: '2019-08-20',
        description: '试用期满考核转正通过',
        doc: buildRegularizationDoc('人力资源部', '陈欣宜'),
        approvals: [
          buildApproval('提交', '陈欣宜', '已提交', '2019-08-16 16:30'),
          buildApproval('审批', '王丽', '已同意', '2019-08-16 18:12'),
          buildApproval('审批', '张明远', '已同意', '2019-08-19 09:45'),
        ],
        assessments: [
          buildAssessment('a1', '王丽', 'directLeader', '2019-08-15 16:10', [[18, 9, 9], [9, 9, 4, 5], [9, 8, 4, 4]], '正常转正', 'HR 专业能力扎实，流程规范，员工关系处理得当。'),
          buildAssessment('a2', '周建国', 'chairman', '2019-08-19 10:00', [[19, 9, 9], [10, 9, 5, 4], [9, 9, 4, 5]], '正常转正', '试用期内组织协调能力提升明显，同意按期转正。'),
        ],
      },
    ],
    contracts: [
      { name: '劳动合同（3 年）', type: '劳动合同', startDate: '2019-05-20', endDate: '2022-05-19', position: 'HRBP', attachments: ['劳动合同.pdf'] },
      { name: '劳动合同续签（3 年）', type: '劳动合同', startDate: '2022-05-20', endDate: '2025-05-19', position: 'HRBP', attachments: [] },
      { name: '劳动合同续签（3 年）', type: '劳动合同', startDate: '2025-05-20', endDate: '2028-05-19', position: '高级 HRBP', attachments: ['劳动合同续签(2).pdf'] },
    ],
    salaries: [
      { effectiveDate: '2025-04-01', amount: '30,000 元/月', change: '+4,000', approver: '—' },
      { effectiveDate: '2023-04-01', amount: '26,000 元/月', change: '+4,000', approver: '—' },
      { effectiveDate: '2021-04-01', amount: '22,000 元/月', change: '+3,000', approver: '—' },
    ],
    trainings: [
      { date: '2024-05-15', name: '《组织发展与人才盘点》', type: '外部', institution: '北大光华管理学院', location: '北京·国家会议中心', duration: 24, remark: '九宫格人才盘点工作坊' },
      { date: '2022-04-20', name: 'HRBP 实战工作坊', type: '外部', institution: '盖雅人力', location: '上海·徐汇万科中心', duration: 16 },
      { date: '2019-09-10', name: '《HR 三支柱模型》', type: '内部', lecturer: '集团 HR 中心', location: '公司总部·3 楼培训室', duration: 8 },
    ],
    rewards: [
      { date: '2024-01', level: '公司级', title: '年度 HR 卓越奖', reason: '组织文化建设贡献突出' },
      { date: '2021-03', level: '团队级', title: '招聘之星', reason: '关键岗位招聘达成率行业领先' },
    ],
    attachments: [
      { name: '身份证扫描件.pdf', category: '身份证证件', size: '1.2 MB', uploadDate: '2019-05-20', uploader: '陈欣宜' },
      { name: '学历证书.pdf', category: '学历证书', size: '0.8 MB', uploadDate: '2019-05-20', uploader: '陈欣宜' },
      { name: '劳动合同.pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2019-05-20', uploader: '陈秀英' },
      { name: '劳动合同续签(2).pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2025-05-20', uploader: '陈秀英' },
    ],
  },
  {
    id: 5,
    employeeNo: 'E10005',
    name: '刘子昂',
    avatar: avatar('liuziang'),
    email: 'liuziang@example.com',
    phone: '138-0005-0005',
    department: '运营部',
    position: '运营人员',
    status: 'active',
    entryDate: '2022-02-14',
    birthDate: '1996-09-30',
    gender: '男',
    nativePlace: '四川 成都',
    address: '上海市长宁区',
    reportTo: '李思雨',
    workLocation: '上海',
    contractType: '兼职合同',
    contractEnd: '2027-02-13',
    employeeCategory: '兼职员工',
    idCard: '510107198809300930',
    ethnicity: '汉族',
    maritalStatus: '未婚',
    hukouAddress: '四川省成都市武侯区人民南路 4 段 18 号',
    emergencyContact: '刘德明',
    emergencyPhone: '138-0055-6677',
    contractReleased: true,
    family: [
      { relation: '父亲', name: '刘德胜', company: '成都市武侯区水务局', phone: '138-0055-6610' },
      { relation: '母亲', name: '黄淑芬', company: '成都市武侯区某学校', phone: '138-0055-6620' },
      { relation: '姐姐', name: '刘子琪', company: '成都市高新区某科技公司', phone: '138-0055-6630' },
    ],
    highestEducation: '本科',
    graduateSchool: '四川大学',
    departmentTenure: '3 年',
    education: { school: '四川大学', major: '市场营销', degree: '本科', period: '2014 - 2018' },
    career: [
      { period: '2022.02 - 至今', title: '运营专员', department: '运营部', description: '负责用户增长与活动运营。' },
    ],
    workHistory: [
      { period: ['2022-02-14', ''], company: '本公司', title: '运营专员', reference: '李思雨', referencePhone: '138-0002-0002', reason: '试用期转正' },
    ],
    educationHistory: [
      { period: ['2014-09-01', '2018-06-30'], degree: '本科', school: '四川大学', major: '市场营销' },
    ],
    performance: [
      { period: '2025 Q4', score: 76, level: 'B', comment: '完成核心 KPI，活动转化符合预期。' },
      { period: '2025 Q3', score: 78, level: 'B', comment: '活动策划执行力较好。' },
    ],
    growthRecords: [
      buildGrowth('entry', '2022-02-14', '入职办理', '入职部门：运营部\n入职岗位：运营专员'),
      buildGrowth('regularization', '2022-05-14', '转正通过', '试用期满考核转正通过'),
      buildGrowth('training', '2022-06-01', '完成培训', '《用户增长实操》内部培训'),
      buildGrowth('performance', '2023-12-30', '年终绩效', '2023 年度绩效：B 级，82 分'),
      buildGrowth('salary', '2024-04-01', '薪资调整', '月度薪资由 14,000 调整为 16,000'),
      buildGrowth('training', '2025-03-15', '完成培训', '《活动运营进阶》外部培训'),
      buildGrowth('performance', '2025-12-30', '年终绩效', '2025 年度绩效：B 级，80 分'),
    ],
    regularizations: [
      {
        date: '2022-05-14',
        description: '试用期满考核转正通过',
        doc: buildRegularizationDoc('运营部', '刘子昂'),
        approvals: [
          buildApproval('提交', '刘子昂', '已提交', '2022-05-12 10:05'),
          buildApproval('审批', '李思雨', '已同意', '2022-05-12 15:38'),
        ],
        assessments: [
          buildAssessment('a1', '李思雨', 'directLeader', '2022-05-11 16:20', [[15, 8, 8], [8, 8, 4, 4], [7, 7, 3, 4]], '延长试用', '活动执行到位，但主动推进与复盘深度不足，建议延长试用一个月。'),
          buildAssessment('a2', '陈欣宜', 'partnerLeader', '2022-05-12 09:30', [[16, 8, 8], [8, 8, 4, 4], [7, 8, 3, 4]], '延长试用', '协作部门配合度良好，业务理解仍需加强，暂不建议按期转正。'),
        ],
      },
    ],
    contracts: [
      { name: '劳动合同（3 年）', type: '劳动合同', startDate: '2022-02-14', endDate: '2025-02-13', position: '运营专员', attachments: ['劳动合同.pdf'] },
      { name: '劳动合同续签（2 年）', type: '劳动合同', startDate: '2025-02-14', endDate: '2027-02-13', position: '运营专员', attachments: [] },
    ],
    salaries: [
      { effectiveDate: '2024-04-01', amount: '16,000 元/月', change: '+2,000', approver: '李思雨' },
    ],
    trainings: [
      { date: '2025-03-15', name: '《活动运营进阶》', type: '外部', institution: '运营派', location: '广州·天河珠江新城', duration: 16 },
      { date: '2022-06-01', name: '《用户增长实操》', type: '内部', lecturer: '孙一鸣（市场部）', location: '公司总部·3 楼培训室', duration: 8, remark: 'AARRR 增长模型落地' },
    ],
    rewards: [
      { date: '2024-12', level: '团队级', title: 'Q4 活动之星', reason: '双 11 活动转化率第一' },
    ],
    attachments: [
      { name: '身份证扫描件.pdf', category: '身份证证件', size: '1.0 MB', uploadDate: '2022-02-14', uploader: '陈思远' },
      { name: '学历证书.pdf', category: '学历证书', size: '0.7 MB', uploadDate: '2022-02-14', uploader: '陈思远' },
      { name: '劳动合同.pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2022-02-14', uploader: '陈秀英' },
    ],
  },
  {
    id: 6,
    employeeNo: 'E10006',
    name: '赵雨彤',
    avatar: avatar('zhaoyutong'),
    email: 'zhaoyutong@example.com',
    phone: '138-0006-0006',
    department: '技术部',
    position: '技术人员',
    status: 'active',
    entryDate: '2024-06-01',
    birthDate: '1995-12-08',
    gender: '女',
    nativePlace: '湖北 武汉',
    address: '上海市浦东新区',
    reportTo: '张明远',
    workLocation: '上海',
    contractType: '劳务派遣合同',
    contractEnd: '2027-05-31',
    employeeCategory: '劳务派遣员工',
    idCard: '420106199312081208',
    ethnicity: '汉族',
    maritalStatus: '未婚',
    hukouAddress: '湖北省武汉市武昌区中南路 99 号',
    emergencyContact: '赵建华',
    emergencyPhone: '138-0066-7788',
    contractReleased: true,
    family: [
      { relation: '父亲', name: '赵建强', company: '武汉市武昌区某机关单位', phone: '138-0066-7720' },
    ],
    highestEducation: '硕士研究生',
    graduateSchool: '华中科技大学',
    departmentTenure: '2 年',
    education: { school: '华中科技大学', major: '软件工程', degree: '硕士研究生', period: '2017 - 2020' },
    career: [
      { period: '2024.06 - 至今', title: '后端工程师', department: '技术部', description: '负责服务端架构与性能优化。' },
    ],
    workHistory: [
      { period: ['2024-06-01', ''], company: '本公司', title: '后端工程师', reference: '张明远', referencePhone: '138-0001-0001', reason: '试用期转正' },
    ],
    educationHistory: [
      { period: ['2017-09-01', '2020-06-30'], degree: '硕士研究生', school: '华中科技大学', major: '软件工程' },
    ],
    performance: [
      { period: '2026 Q1', score: 87, level: 'B+', comment: '推动系统稳定性建设，故障率显著下降。' },
    ],
    growthRecords: [
      buildGrowth('entry', '2024-06-01', '入职办理', '入职部门：技术部\n入职岗位：后端工程师'),
      buildGrowth('regularization', '2024-09-01', '转正通过', '试用期满考核转正通过'),
      buildGrowth('training', '2024-07-15', '入职培训', '《服务端架构基础》内部培训'),
      buildGrowth('performance', '2024-12-30', '年终绩效', '2024 年度绩效：B+ 级，85 分'),
      buildGrowth('salary', '2025-04-01', '薪资调整', '月度薪资由 25,000 调整为 28,000'),
    ],
    regularizations: [
      {
        date: '2024-09-01',
        description: '试用期满考核转正通过',
        doc: buildRegularizationDoc('技术部', '赵雨彤'),
        approvals: [
          buildApproval('提交', '赵雨彤', '已提交', '2024-08-29 09:18'),
          buildApproval('审批', '张明远', '已同意', '2024-08-29 11:47'),
          buildApproval('审批', '李思雨', '已同意', '2024-08-30 16:20'),
          buildApproval('审批', '赵雨彤', '自动通过', '2024-08-30 16:22', '之前已通过该审批，无需重复审批'),
        ],
        assessments: [
          buildAssessment('a1', '张明远', 'directLeader', '2024-08-28 18:40', [[19, 9, 9], [9, 9, 5, 4], [9, 9, 4, 5]], '正常转正', '设计稿交付质量高，改稿响应快，技术方案落地能力强。'),
          buildAssessment('a2', '李思雨', 'partnerLeader', '2024-08-29 08:30', [[18, 9, 9], [9, 9, 4, 4], [9, 9, 4, 4]], '正常转正', '视觉还原度高，组件规范落地好，建议按期转正。'),
        ],
      },
    ],
    contracts: [
      { name: '劳动合同（3 年）', type: '劳动合同', startDate: '2024-06-01', endDate: '2027-05-31', position: '后端工程师', attachments: ['劳动合同.pdf'] },
    ],
    salaries: [
      { effectiveDate: '2025-04-01', amount: '28,000 元/月', change: '+3,000', approver: '张明远' },
    ],
    trainings: [
      { date: '2025-08-10', name: '《分布式系统实战》', type: '外部', institution: 'ArchSummit 全球架构师峰会', location: '深圳·南山科技园', duration: 24 },
      { date: '2024-07-15', name: '《服务端架构基础》', type: '内部', lecturer: '张明远（技术部）', location: '公司总部·2 楼技术分享厅', duration: 16, remark: '服务治理与链路追踪专题' },
    ],
    rewards: [
      { date: '2025-01', level: '部门级', title: '技术新星', reason: '首年技术贡献突出' },
    ],
    attachments: [
      { name: '身份证扫描件.pdf', category: '身份证证件', size: '1.1 MB', uploadDate: '2024-06-01', uploader: '赵文博' },
      { name: '硕士学位证书.pdf', category: '学历证书', size: '0.9 MB', uploadDate: '2024-06-01', uploader: '赵文博' },
      { name: '劳动合同.pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2024-06-01', uploader: '陈秀英' },
    ],
  },
  {
    id: 7,
    employeeNo: 'E10007',
    name: '孙一鸣',
    avatar: avatar('sunyiming'),
    email: 'sunyiming@example.com',
    phone: '138-0007-0007',
    department: '市场部',
    position: '销售',
    status: 'resigned',
    entryDate: '2020-04-10',
    departureDate: '2026-09-30',
    birthDate: '1989-08-23',
    gender: '男',
    nativePlace: '上海',
    address: '上海市黄浦区',
    reportTo: '陈欣宜',
    workLocation: '上海',
    contractType: '外包合同',
    contractEnd: '2025-04-09',
    employeeCategory: '外包员工',
    idCard: '310101199108230823',
    ethnicity: '汉族',
    maritalStatus: '已婚',
    hukouAddress: '上海市黄浦区南京东路 233 号',
    emergencyContact: '孙慧芳',
    emergencyPhone: '138-0077-8899',
    contractReleased: true,
    family: [
      { relation: '配偶', name: '周敏', company: '上海市某贸易公司', phone: '138-0077-8830' },
      { relation: '儿子', name: '孙宇辰', company: '上海市黄浦区某中学', phone: '—' },
    ],
    highestEducation: '本科',
    graduateSchool: '上海交通大学',
    departmentTenure: '5 年',
    education: { school: '上海交通大学', major: '市场营销', degree: '本科', period: '2007 - 2011' },
    career: [
      { period: '2020.04 - 2026.09', title: '市场经理', department: '市场部', description: '负责品牌推广与渠道合作。' },
    ],
    workHistory: [
      { period: ['2020-04-10', '2026-09-30'], company: '本公司', title: '市场经理', reference: '陈欣宜', referencePhone: '138-0004-0004', reason: '个人原因离职' },
    ],
    educationHistory: [
      { period: ['2007-09-01', '2011-06-30'], degree: '本科', school: '上海交通大学', major: '市场营销' },
    ],
    performance: [
      { period: '2025 Q4', score: 82, level: 'B+', comment: '市场活动 ROI 表现稳定。' },
    ],
    growthRecords: [
      buildGrowth('entry', '2020-04-10', '入职办理', '入职部门：市场部\n入职岗位：市场经理'),
      buildGrowth('regularization', '2020-07-10', '转正通过', '试用期满考核转正通过'),
      buildGrowth('training', '2020-08-15', '完成培训', '《品牌营销方法论》内部培训'),
      buildGrowth('performance', '2021-12-30', '年终绩效', '2021 年度绩效：A 级，88 分'),
      buildGrowth('promotion', '2022-04-01', '职级晋升', '从「市场专员」晋升至「市场经理」'),
      buildGrowth('salary', '2023-04-01', '薪资调整', '月度薪资由 20,000 调整为 24,000'),
      buildGrowth('training', '2024-09-10', '完成培训', '《整合营销传播》外部培训'),
      buildGrowth('performance', '2024-12-30', '年终绩效', '2024 年度绩效：B+ 级，83 分'),
      buildGrowth('resignation', '2026-09-30', '离职办理', '因个人原因申请离职归公司所有档案'),
    ],
    regularizations: [
      {
        date: '2020-07-10',
        description: '试用期满考核转正通过',
        doc: buildRegularizationDoc('市场部', '孙一鸣'),
        approvals: [
          buildApproval('提交', '孙一鸣', '已提交', '2020-07-08 14:26'),
          buildApproval('审批', '陈欣宜', '已同意', '2020-07-08 17:09'),
          buildApproval('审批', '李思雨', '已同意', '2020-07-09 09:31'),
        ],
        assessments: [
          buildAssessment('a1', '陈欣宜', 'directLeader', '2020-07-08 09:15', [[16, 8, 8], [8, 8, 4, 4], [8, 7, 3, 4]], '延长试用', '制度流程熟悉度良好，但业务理解与主动性仍需加强，建议延长试用。'),
          buildAssessment('a2', '周建国', 'chairman', '2020-07-10 09:00', [[17, 8, 8], [8, 8, 4, 4], [8, 8, 3, 4]], '正常转正', '试用期内按要求完成市场工作，同意转正，后续需持续提升业务能力。'),
        ],
      },
    ],
    contracts: [
      { name: '劳动合同（3 年）', type: '劳动合同', startDate: '2020-04-10', endDate: '2023-04-09', position: '市场经理', attachments: ['劳动合同.pdf'] },
      { name: '劳动合同续签（2 年）', type: '劳动合同', startDate: '2023-04-10', endDate: '2025-04-09', position: '市场经理', attachments: [] },
      { name: '解除/终止劳动合同', type: '劳动合同', startDate: '2025-04-10', endDate: '2026-09-30', position: '市场经理', attachments: [] },
    ],
    salaries: [
      { effectiveDate: '2023-04-01', amount: '24,000 元/月', change: '+4,000', approver: '陈欣宜' },
    ],
    trainings: [
      { date: '2024-09-10', name: '《整合营销传播》', type: '外部', institution: 'IMA 中国', location: '上海·静安寺', duration: 16 },
      { date: '2020-08-15', name: '《品牌营销方法论》', type: '内部', lecturer: '李思雨（产品部）', location: '公司总部·3 楼培训室', duration: 8 },
    ],
    rewards: [
      { date: '2022-01', level: '公司级', title: '年度品牌贡献奖', reason: '主导品牌升级项目' },
    ],
    attachments: [
      { name: '身份证扫描件.pdf', category: '身份证证件', size: '1.2 MB', uploadDate: '2020-04-10', uploader: '周子墨' },
      { name: '学历证书.pdf', category: '学历证书', size: '0.8 MB', uploadDate: '2020-04-10', uploader: '周子墨' },
      { name: '劳动合同.pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2020-04-10', uploader: '陈秀英' },
      { name: '离职证明.pdf', category: '离职证明', size: '0.3 MB', uploadDate: '2026-09-30', uploader: '陈秀英' },
    ],
  },
  {
    id: 8,
    employeeNo: 'E10008',
    name: '欧阳雪',
    avatar: avatar('ouyangxue'),
    email: 'ouyangxue@example.com',
    phone: '138-0008-0008',
    department: '技术部',
    position: '技术人员',
    status: 'probation',
    entryDate: '2026-10-08',
    birthDate: '1999-03-17',
    gender: '女',
    nativePlace: '江西 南昌',
    address: '上海市浦东新区张江高科技园区',
    reportTo: '张明远',
    workLocation: '上海',
    contractType: '劳动合同',
    contractEnd: '2027-04-07',
    employeeCategory: '正式员工',
    idCard: '360102199903171122',
    ethnicity: '汉族',
    maritalStatus: '未婚',
    hukouAddress: '江西省南昌市东湖区阳明路',
    emergencyContact: '欧阳建民',
    emergencyPhone: '138-0088-1122',
    family: [
      { relation: '父亲', name: '欧阳建民', company: '南昌铁路局', phone: '138-0088-1122' },
      { relation: '母亲', name: '周美兰', company: '南昌市第一医院', phone: '138-0088-1133' },
    ],
    highestEducation: '本科',
    graduateSchool: '华东师范大学',
    departmentTenure: '15 天',
    education: { school: '华东师范大学', major: '软件工程', degree: '本科', period: '2017 - 2021' },
    career: [
      { period: '2026.10 - 至今', title: '前端工程师', department: '技术部', description: '试用期 - 参与中后台管理系统开发。' },
    ],
    workHistory: [
      { period: ['2026-10-08', ''], company: '本公司', title: '前端工程师', reference: '张明远', referencePhone: '138-0001-0001', reason: '试用期' },
    ],
    educationHistory: [
      { period: ['2017-09-01', '2021-06-30'], degree: '本科', school: '华东师范大学', major: '软件工程' },
    ],
    performance: [
      { period: '2026 Q4', score: 82, level: 'B+', comment: '试用期首月，需求交付及时，代码质量良好。' },
    ],
    growthRecords: [
      buildGrowth('entry', '2026-10-08', '入职办理', '入职部门：技术部\n入职岗位：前端工程师\n入职状态：试用期'),
    ],
    contracts: [
      { name: '试用期劳动合同（6 个月）', type: '劳动合同', startDate: '2026-10-08', endDate: '2027-04-07', position: '前端工程师', attachments: ['试用期劳动合同.pdf'] },
    ],
    salaries: [
      { effectiveDate: '2026-10-08', amount: '18,000 元/月（试用期 80%）', change: '—', approver: '陈欣宜' },
    ],
    trainings: [
      { date: '2026-10-12', name: '新员工入职培训', type: '内部', lecturer: '集团 HR 中心', location: '公司总部·1 楼大会议室', duration: 4 },
    ],
    rewards: [],
    attachments: [
      { name: '身份证扫描件.pdf', category: '身份证证件', size: '1.1 MB', uploadDate: '2026-10-08', uploader: '陈秀英' },
      { name: '毕业证书.pdf', category: '学历证书', size: '0.8 MB', uploadDate: '2026-10-08', uploader: '陈秀英' },
      { name: '试用期劳动合同.pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2026-10-08', uploader: '陈秀英' },
    ],
  },
  {
    id: 9,
    employeeNo: 'E10009',
    name: '何雨薇',
    avatar: avatar('heyuwei'),
    email: 'heyuwei@example.com',
    phone: '138-0009-0009',
    department: '运营部',
    position: '运营人员',
    status: 'probation',
    entryDate: '2026-07-20',
    birthDate: '1997-12-29',
    gender: '女',
    nativePlace: '四川 成都',
    address: '成都市高新区天府三街',
    reportTo: '李思雨',
    workLocation: '成都',
    contractType: '劳动合同',
    contractEnd: '2027-01-19',
    employeeCategory: '正式员工',
    idCard: '510107199712294433',
    ethnicity: '汉族',
    maritalStatus: '未婚',
    hukouAddress: '四川省成都市武侯区人民南路',
    emergencyContact: '何志强',
    emergencyPhone: '138-0099-2233',
    family: [
      { relation: '父亲', name: '何志强', company: '成都地铁集团', phone: '138-0099-2233' },
    ],
    highestEducation: '本科',
    graduateSchool: '西南财经大学',
    departmentTenure: '3 个月',
    education: { school: '西南财经大学', major: '市场营销', degree: '本科', period: '2015 - 2019' },
    career: [
      { period: '2026.07 - 至今', title: '内容运营专员', department: '运营部', description: '试用期 - 负责品牌号内容策划与数据复盘。' },
    ],
    workHistory: [
      { period: ['2026-07-20', ''], company: '本公司', title: '内容运营专员', reference: '李思雨', referencePhone: '138-0002-0002', reason: '试用期' },
    ],
    educationHistory: [
      { period: ['2015-09-01', '2019-06-30'], degree: '本科', school: '西南财经大学', major: '市场营销' },
    ],
    performance: [
      { period: '2026 Q3', score: 85, level: 'B+', comment: '试用期期间内容产出稳定，互动率环比提升。' },
    ],
    growthRecords: [
      buildGrowth('entry', '2026-07-20', '入职办理', '入职部门：运营部\n入职岗位：内容运营专员\n入职状态：试用期'),
      buildGrowth('performance', '2026-09-30', '试用期评估', '2026 Q3 绩效：B+ 级，85 分'),
    ],
    contracts: [
      { name: '试用期劳动合同（6 个月）', type: '劳动合同', startDate: '2026-07-20', endDate: '2027-01-19', position: '内容运营专员', attachments: ['试用期劳动合同.pdf'] },
    ],
    salaries: [
      { effectiveDate: '2026-07-20', amount: '12,000 元/月（试用期 80%）', change: '—', approver: '陈欣宜' },
    ],
    trainings: [
      { date: '2026-08-05', name: '《用户增长实操》', type: '内部', lecturer: '孙一鸣（市场部）', location: '公司总部·3 楼培训室', duration: 8, remark: '增长模型与渠道投放基础' },
    ],
    rewards: [],
    attachments: [
      { name: '身份证扫描件.pdf', category: '身份证证件', size: '1.1 MB', uploadDate: '2026-07-20', uploader: '陈秀英' },
      { name: '试用期劳动合同.pdf', category: '劳动合同', size: '0.5 MB', uploadDate: '2026-07-20', uploader: '陈秀英' },
    ],
  },
  {
    id: 10,
    employeeNo: 'E10010',
    name: '顾思彤',
    avatar: avatar('gusitong'),
    email: 'gusitong@example.com',
    phone: '138-0010-0010',
    department: '产品部',
    position: '运营人员',
    status: 'probation',
    entryDate: '2026-09-01',
    birthDate: '2003-06-11',
    gender: '女',
    nativePlace: '湖南 长沙',
    address: '深圳市南山区粤海街道',
    reportTo: '李思雨',
    workLocation: '深圳',
    contractType: '实习协议',
    contractEnd: '2027-02-28',
    employeeCategory: '实习生员工',
    idCard: '430103200306112266',
    ethnicity: '汉族',
    maritalStatus: '未婚',
    hukouAddress: '湖南省长沙市岳麓区麓山南路',
    emergencyContact: '顾海涛',
    emergencyPhone: '138-0010-3344',
    family: [
      { relation: '父亲', name: '顾海涛', company: '长沙市轨道交通集团', phone: '138-0010-3344' },
    ],
    highestEducation: '大专',
    graduateSchool: '湖南财政经济学院',
    departmentTenure: '2 个月',
    education: { school: '湖南财政经济学院', major: '电子商务', degree: '大专', period: '2022 - 2025' },
    career: [
      { period: '2026.09 - 至今', title: '产品助理', department: '产品部', description: '实习期 - 协助需求梳理与竞品分析。' },
    ],
    workHistory: [
      { period: ['2026-09-01', ''], company: '本公司', title: '产品助理', reference: '李思雨', referencePhone: '138-0002-0002', reason: '实习期' },
    ],
    educationHistory: [
      { period: ['2022-09-01', '2025-06-30'], degree: '大专', school: '湖南财政经济学院', major: '电子商务' },
    ],
    performance: [
      { period: '2026 Q3', score: 78, level: 'B', comment: '实习期表现符合预期，文档产出及时。' },
    ],
    growthRecords: [
      buildGrowth('entry', '2026-09-01', '入职办理', '入职部门：产品部\n入职岗位：产品助理\n入职状态：实习期'),
      buildGrowth('training', '2026-09-10', '入职培训', '新员工入职培训，培训时长 8 学时'),
    ],
    contracts: [
      { name: '实习协议（6 个月）', type: '实习协议', startDate: '2026-09-01', endDate: '2027-02-28', position: '产品助理', attachments: ['实习协议.pdf'] },
    ],
    salaries: [
      { effectiveDate: '2026-09-01', amount: '4,500 元/月（实习补贴）', change: '—', approver: '李思雨' },
    ],
    trainings: [
      { date: '2026-09-10', name: '新员工入职培训', type: '内部', lecturer: '集团 HR 中心', location: '线上（腾讯会议）', duration: 8 },
    ],
    rewards: [],
    attachments: [
      { name: '身份证扫描件.pdf', category: '身份证证件', size: '1.0 MB', uploadDate: '2026-09-01', uploader: '陈秀英' },
      { name: '实习协议.pdf', category: '劳动合同', size: '0.4 MB', uploadDate: '2026-09-01', uploader: '陈秀英' },
    ],
  },
  ...branchEmployees,
])