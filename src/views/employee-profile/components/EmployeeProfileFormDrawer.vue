<template>
  <a-drawer
    :visible="visible"
    :title="drawerTitle"
    placement="right"
    :width="940"
    :ok-text="drawerOkText"
    :cancel-text="'取消'"
    :mask-closable="false"
    :on-before-ok="handleSubmit"
    @cancel="handleCancel"
    @update:visible="handleVisibleChange"
  >
    <div class="add-form">
      <!-- 顶部：角色信息 -->
      <div class="form-section-title">角色信息</div>
      <a-row :gutter="16" class="form-row form-row-top">
        <a-col :span="12">
          <a-form-item label="部门" required>
            <DepartmentTreeSelect
              v-model="form.department"
              v-model:popup-visible="deptPopupVisible"
              value-type="name"
              placeholder="请选择部门"
            />
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="角色" required>
            <a-select
              v-model="form.position"
              placeholder="请选择角色"
              allow-clear
              allow-search
            >
              <a-option v-for="r in roleOptions" :key="r" :value="r">{{ r }}</a-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="工作地点">
            <a-select v-model="form.workLocation" placeholder="请选择工作地点" allow-clear>
              <a-option v-for="w in workLocationOptions" :key="w" :value="w">{{ w }}</a-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="合同类型">
            <a-select v-model="form.contractType" placeholder="请选择合同类型" allow-clear>
              <a-option v-for="c in contractTypeOptions" :key="c" :value="c">{{ c }}</a-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>

      <div class="form-section-title">基本信息</div>

      <!-- 基本信息：左边一栏 + 右边照片 -->
      <div class="form-basic">
        <div class="form-basic-fields">
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="姓名" required>
                <a-input v-model="form.name" placeholder="请输入姓名" />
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
              <a-form-item label="民族">
                <a-input v-model="form.ethnicity" placeholder="如：汉族" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="学历">
                <a-select v-model="form.degree" placeholder="请选择学历" allow-clear>
                  <a-option v-for="d in degreeOptions" :key="d" :value="d">{{ d }}</a-option>
                </a-select>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="出生日期">
                <a-date-picker v-model="form.birthDate" style="width: 100%" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="联系电话" required>
                <a-input v-model="form.phone" placeholder="请输入联系电话" />
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="婚姻状况">
                <a-radio-group v-model="form.maritalStatus">
                  <a-radio value="未婚">未婚</a-radio>
                  <a-radio value="已婚">已婚</a-radio>
                  <a-radio value="离异">离异</a-radio>
                  <a-radio value="丧偶">丧偶</a-radio>
                </a-radio-group>
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="现在住址">
                <a-input v-model="form.address" placeholder="请输入现在住址" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="紧急情况联系人">
                <a-input v-model="form.emergencyContact" placeholder="姓名" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="紧急情况联系电话">
                <a-input v-model="form.emergencyPhone" placeholder="电话" />
              </a-form-item>
            </a-col>
            <a-col :span="24">
              <a-form-item label="户藉地址">
                <a-input v-model="form.hukouAddress" placeholder="请输入户籍地址" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="身份证号">
                <a-input v-model="form.idCard" placeholder="请输入身份证号" />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="电子邮箱">
                <a-input v-model="form.email" placeholder="请输入邮箱" />
              </a-form-item>
            </a-col>
          </a-row>
        </div>
        <div class="form-basic-photo">
          <div class="photo-frame">
            <icon-user v-if="!form.photo" class="photo-placeholder" />
            <img v-else :src="form.photo" alt="照片" />
          </div>
          <a-upload
            :auto-upload="false"
            :show-file-list="false"
            accept="image/*"
            @change="handlePhotoChange"
          >
            <a-button size="small" style="margin-top: 8px">
              <template #icon><icon-upload /></template>
              上传照片
            </a-button>
          </a-upload>
        </div>
      </div>

      <div class="form-section-title">教育经历</div>
      <div class="form-table">
        <div class="form-table-head">
          <span>起止日期</span>
          <span>学历/学位</span>
          <span>毕业学校</span>
          <span>专业</span>
          <span class="form-table-op"></span>
        </div>
        <div
          v-for="(row, idx) in form.educationHistory"
          :key="idx"
          class="form-table-row"
        >
          <a-range-picker v-model="row.period" style="width: 100%" />
          <a-input v-model="row.degree" placeholder="如：本科" />
          <a-input v-model="row.school" placeholder="毕业学校" />
          <a-input v-model="row.major" placeholder="所学专业" />
          <a-button
            type="text"
            status="danger"
            size="mini"
            @click="removeTableRow('educationHistory', idx)"
          >
            <template #icon><icon-delete /></template>
          </a-button>
        </div>
        <a-button
          type="dashed"
          long
          size="small"
          @click="addTableRow('educationHistory')"
        >
          <template #icon><icon-plus /></template>
          添加教育经历
        </a-button>
      </div>

      <div class="form-section-title">主要家庭成员</div>
      <div class="form-table">
        <div class="form-table-head">
          <span>成员关系</span>
          <span>姓名</span>
          <span>工作单位</span>
          <span>电话</span>
          <span class="form-table-op"></span>
        </div>
        <div
          v-for="(row, idx) in form.family"
          :key="idx"
          class="form-table-row"
        >
          <a-input v-model="row.relation" placeholder="如：父亲" />
          <a-input v-model="row.name" placeholder="姓名" />
          <a-input v-model="row.company" placeholder="工作单位" />
          <a-input v-model="row.phone" placeholder="电话" />
          <a-button
            type="text"
            status="danger"
            size="mini"
            @click="removeTableRow('family', idx)"
          >
            <template #icon><icon-delete /></template>
          </a-button>
        </div>
        <a-button
          type="dashed"
          long
          size="small"
          @click="addTableRow('family')"
        >
          <template #icon><icon-plus /></template>
          添加家庭成员
        </a-button>
      </div>

      <div class="form-section-title">工作经历</div>
      <div class="form-table">
        <div class="form-table-head form-table-row-7">
          <span>起止日期</span>
          <span>工作单位</span>
          <span>职务</span>
          <span>证明人</span>
          <span>证明人电话</span>
          <span>离职原因</span>
          <span class="form-table-op"></span>
        </div>
        <div
          v-for="(row, idx) in form.workHistory"
          :key="idx"
          class="form-table-row form-table-row-7"
        >
          <a-range-picker v-model="row.period" style="width: 100%" />
          <a-input v-model="row.company" placeholder="工作单位" />
          <a-input v-model="row.title" placeholder="职务" />
          <a-input v-model="row.reference" placeholder="证明人姓名" />
          <a-input v-model="row.referencePhone" placeholder="电话" />
          <a-input v-model="row.reason" placeholder="离职原因" />
          <a-button
            type="text"
            status="danger"
            size="mini"
            @click="removeTableRow('workHistory', idx)"
          >
            <template #icon><icon-delete /></template>
          </a-button>
        </div>
        <a-button
          type="dashed"
          long
          size="small"
          @click="addTableRow('workHistory')"
        >
          <template #icon><icon-plus /></template>
          添加工作经历
        </a-button>
      </div>

      <div class="form-section-title">劳动关系</div>
      <a-form-item label="是否与原单位解除劳动合同">
        <a-radio-group v-model="form.contractReleased">
          <a-radio :value="true">是</a-radio>
          <a-radio :value="false">否</a-radio>
        </a-radio-group>
      </a-form-item>
    </div>
  </a-drawer>
</template>

<script setup lang="ts">
/**
 * EmployeeProfileFormDrawer - 添加 / 编辑员工档案抽屉
 *
 * 员工档案列表和组织架构管理（添加员工）共用这一个抽屉。
 * 直接读写共享的 mock 数据（`employees`），保存后列表即时刷新。
 */
import { computed, reactive, ref, watch } from 'vue'
import { Message } from '@arco-design/web-vue'
import {
  IconUser,
  IconUpload,
  IconPlus,
  IconDelete,
} from '@arco-design/web-vue/es/icon'
import DepartmentTreeSelect from '@/components/DepartmentTreeSelect.vue'
import { createEmployee } from '@/views/employee-management/data'
import {
  employees,
  contractTypeOptions,
  roleOptions,
  type Employee,
} from '../data'

const props = withDefaults(
  defineProps<{
    visible: boolean
    /** 传入员工则为「编辑」，不传为「添加」 */
    employee?: Employee | null
    /** 添加时预选的部门（组织架构管理里按当前部门添加） */
    defaultDepartment?: string
  }>(),
  {
    defaultDepartment: '',
  },
)

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'saved', record: Employee): void
}>()

/** 工作地点下拉选项（与员工档案列表页保持一致） */
const workLocationOptions = ['北京', '上海', '成都', '深圳']

const degreeOptions = [
  '初中',
  '高中',
  '中专',
  '中技',
  '大专',
  '本科',
  '硕士研究生',
  '博士研究生',
]

type TableKey = 'educationHistory' | 'family' | 'workHistory'

const defaultForm = () => ({
  // 顶部
  department: undefined as string | undefined,
  position: '',
  workLocation: '',
  contractType: undefined as string | undefined,
  // 基本信息
  name: '',
  gender: undefined as '男' | '女' | undefined,
  ethnicity: '',
  degree: undefined as string | undefined,
  birthDate: '',
  phone: '',
  maritalStatus: undefined as '未婚' | '已婚' | '离异' | '丧偶' | undefined,
  address: '',
  emergencyContact: '',
  emergencyPhone: '',
  hukouAddress: '',
  idCard: '',
  email: '',
  photo: '',
  // 表格
  educationHistory: [
    { period: [] as string[], degree: '', school: '', major: '' },
  ],
  family: [
    { relation: '', name: '', company: '', phone: '' },
  ],
  workHistory: [
    { period: [] as string[], company: '', title: '', reference: '', referencePhone: '', reason: '' },
  ],
  // 劳动关系
  contractReleased: undefined as boolean | undefined,
})

const form = reactive(defaultForm())

/** 抽屉关闭时一并收起部门下拉面板 */
const deptPopupVisible = ref(false)

const isEditMode = computed(() => !!props.employee)
const drawerTitle = computed(() => (isEditMode.value ? '编辑员工档案' : '添加员工档案'))
const drawerOkText = computed(() => (isEditMode.value ? '保存' : '提交'))

watch(
  () => props.visible,
  visible => {
    deptPopupVisible.value = false
    if (!visible) return
    // 重置表单（嵌套数组重新初始化，避免深拷贝污染 default）
    Object.assign(form, defaultForm())
    const e = props.employee
    if (e) {
      form.department = e.department
      form.position = e.position
      form.workLocation = e.workLocation
      form.contractType = e.contractType
      form.name = e.name
      form.gender = e.gender
      form.ethnicity = e.ethnicity
      form.degree = e.highestEducation
      form.birthDate = e.birthDate
      form.phone = e.phone
      form.maritalStatus = e.maritalStatus as any
      form.address = e.address
      form.emergencyContact = e.emergencyContact
      form.emergencyPhone = e.emergencyPhone
      form.hukouAddress = e.hukouAddress
      form.idCard = e.idCard
      form.email = e.email
      form.educationHistory = e.educationHistory.map(x => ({
        period: [...x.period],
        degree: x.degree,
        school: x.school,
        major: x.major,
      }))
      form.family = e.family.map(f => ({ ...f }))
      form.workHistory = e.workHistory.map(w => ({
        period: [...w.period],
        company: w.company,
        title: w.title,
        reference: w.reference,
        referencePhone: w.referencePhone,
        reason: w.reason,
      }))
      form.contractReleased = e.contractReleased
    } else {
      form.department = props.defaultDepartment || undefined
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

/** 附加表单里的档案类字段（新建时 createEmployee 只填了基础字段） */
const applyDetailFields = (target: Employee) => {
  target.workLocation = form.workLocation
  target.contractType = form.contractType || ''
  target.ethnicity = form.ethnicity
  target.highestEducation = form.degree || target.highestEducation
  target.birthDate = form.birthDate
  target.maritalStatus = (form.maritalStatus as string) || target.maritalStatus
  target.address = form.address
  target.emergencyContact = form.emergencyContact
  target.emergencyPhone = form.emergencyPhone
  target.hukouAddress = form.hukouAddress
  target.idCard = form.idCard
  target.email = form.email
  target.educationHistory = form.educationHistory.map(e => ({
    period: [...e.period],
    degree: e.degree,
    school: e.school,
    major: e.major,
  }))
  target.family = form.family.map(f => ({ ...f }))
  target.workHistory = form.workHistory.map(w => ({
    period: [...w.period],
    company: w.company,
    title: w.title,
    reference: w.reference,
    referencePhone: w.referencePhone,
    reason: w.reason,
  }))
  target.contractReleased = form.contractReleased
  if (form.photo) target.avatar = form.photo
}

/**
 * 点「提交 / 保存」：返回 true 关闭抽屉，返回 false 保持打开
 * （a-drawer 的 ok 按钮默认会直接关闭，用 on-before-ok 才能在校验失败时留住已填内容）
 */
const handleSubmit = () => {
  if (!form.department) {
    Message.warning('请选择部门')
    return false
  }
  if (!form.position) {
    Message.warning('请选择角色')
    return false
  }
  if (!form.name) {
    Message.warning('请输入姓名')
    return false
  }
  if (!form.gender) {
    Message.warning('请选择性别')
    return false
  }
  if (!form.phone.trim()) {
    Message.warning('请输入联系电话')
    return false
  }

  if (props.employee) {
    // 编辑模式：找到原员工，合并表单字段
    const target = employees.find(e => e.id === props.employee!.id)
    if (!target) {
      Message.warning('员工不存在')
      return false
    }
    target.department = form.department as string
    target.position = form.position
    target.name = form.name
    target.gender = form.gender as '男' | '女'
    applyDetailFields(target)
    Message.success(`已保存员工档案：${form.name}`)
    emit('saved', target)
  } else {
    // 添加模式：写入共享数据，列表即时可见
    const record = createEmployee({
      name: form.name,
      enName: '',
      gender: form.gender as '男' | '女',
      phone: form.phone,
      email: form.email,
      employeeNo: '',
      department: form.department as string,
      employeeCategory: '正式员工',
      position: form.position,
      jobLevel: '',
      reportTo: '',
      entryDate: '',
    })
    applyDetailFields(record)
    Message.success(`已成功提交员工档案：${record.name}`)
    emit('saved', record)
  }
  emit('update:visible', false)
  return true
}

const handlePhotoChange = (fileItem: any) => {
  const file = fileItem?.file
  if (!file) return
  const reader = new FileReader()
  reader.onload = e => {
    form.photo = String(e.target?.result || '')
  }
  reader.readAsDataURL(file)
}

const addTableRow = (key: TableKey) => {
  if (key === 'educationHistory') {
    form.educationHistory.push({ period: [], degree: '', school: '', major: '' })
  } else if (key === 'family') {
    form.family.push({ relation: '', name: '', company: '', phone: '' })
  } else {
    form.workHistory.push({ period: [], company: '', title: '', reference: '', referencePhone: '', reason: '' })
  }
}

const removeTableRow = (key: TableKey, idx: number) => {
  if (key === 'educationHistory') {
    form.educationHistory.splice(idx, 1)
  } else if (key === 'family') {
    form.family.splice(idx, 1)
  } else {
    form.workHistory.splice(idx, 1)
  }
}
</script>

<style scoped lang="scss">
/* ===== 添加员工表单 ===== */
.add-form {
  padding: 0 $spacing-2;
}

.form-row {
  margin-bottom: $spacing-2;
}

.form-row-top {
  margin-bottom: $spacing-4;

  :deep(.arco-input-wrapper),
  :deep(.arco-select-view-single) {
    background: var(--color-neutral-2) !important;
    transition: background $transition-base;
  }

  :deep(.arco-input-wrapper:hover),
  :deep(.arco-select-view-single:hover) {
    background: var(--color-neutral-3) !important;
  }

  :deep(.arco-input-wrapper.arco-focus),
  :deep(.arco-select-view-single.arco-focus) {
    background: var(--color-bg-1) !important;
  }
}

.form-section-title {
  display: block;
  margin: $spacing-5 0 $spacing-3;
  font-size: $font-size-body;
  font-weight: $font-weight-medium;
  color: $color-neutral-10;
  line-height: 1.5;
}

.form-basic {
  display: flex;
  gap: $spacing-5;
  align-items: flex-start;
}

.form-basic-fields {
  flex: 1;
  min-width: 0;
}

.form-basic-photo {
  width: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  padding-top: $spacing-2;
}

.photo-frame {
  width: 100px;
  height: 130px;
  border: 1px dashed var(--color-neutral-5);
  border-radius: $border-radius-md;
  background: var(--color-neutral-2);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .photo-placeholder {
    font-size: 48px;
    color: var(--color-neutral-5);
  }
}

.form-table {
  display: flex;
  flex-direction: column;
  gap: $spacing-2;
}

.form-table-head,
.form-table-row {
  display: grid;
  grid-template-columns: 1.4fr 1.2fr 1.4fr 1.2fr 40px;
  gap: $spacing-2;
  align-items: center;
  min-width: 0;

  > * {
    min-width: 0;
  }
}

.form-table-row-7 {
  grid-template-columns: 2fr 1.1fr 0.9fr 0.9fr 1fr 1.1fr 40px;
}

.form-table-head {
  font-size: $font-size-caption;
  color: $color-neutral-7;
  font-weight: $font-weight-medium;
  padding: 0 4px;
}

.form-table-op {
  text-align: center;
}
</style>
