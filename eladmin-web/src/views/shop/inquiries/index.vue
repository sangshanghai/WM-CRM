<template>
  <div class="app-container">
    <div class="head-container">
      <el-select v-model="status" clearable placeholder="全部状态" class="filter-item" style="width: 160px" @change="search">
        <el-option v-for="(label, value) in statuses" :key="value" :label="label" :value="value" />
      </el-select>
      <el-button class="filter-item" icon="Refresh" @click="load">刷新</el-button>
    </div>
    <el-table v-loading="loading" :data="rows" row-key="id">
      <el-table-column prop="id" label="询盘编号" width="100" />
      <el-table-column prop="productName" label="商品" min-width="150" show-overflow-tooltip />
      <el-table-column prop="contactName" label="联系人" min-width="115" show-overflow-tooltip />
      <el-table-column label="目的地" width="95">
        <template #default="{ row }">{{ countries[row.country].label }}</template>
      </el-table-column>
      <el-table-column prop="cases" label="采购箱数" width="100" />
      <el-table-column prop="totalUnits" label="合计件数" width="100" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">{{ statuses[row.status] }}</template>
      </el-table-column>
      <el-table-column label="提交时间" min-width="160">
        <template #default="{ row }">{{ dateTime.format(new Date(row.createdAt)) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="130">
        <template #default="{ row }"><el-button link type="primary" @click="open(row)">查看与跟进</el-button></template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="total, prev, pager, next" @current-change="load" />

    <el-dialog v-if="active" v-model="detailOpen" :title="`批发询盘 #${active.id}`" width="min(660px, 94vw)">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="商品">{{ active.productName }}（{{ active.productSku }}）</el-descriptions-item>
        <el-descriptions-item label="采购数量">{{ active.cases }} 箱 × {{ active.unitsPerCase }} 件，共 {{ active.totalUnits }} 件</el-descriptions-item>
        <el-descriptions-item label="目的地">{{ countries[active.country].label }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ active.contactName }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ active.email }}</el-descriptions-item>
        <el-descriptions-item label="客户留言"><span class="inquiry-message">{{ active.message || '—' }}</span></el-descriptions-item>
      </el-descriptions>
      <el-form class="inquiry-follow-up" label-width="95px" :disabled="!checkPer(['shopInquiry:edit'])">
        <el-form-item label="状态">
          <el-select v-model="form.status">
            <el-option v-for="(label, value) in statuses" :key="value" :label="label" :value="value" />
          </el-select>
        </el-form-item>
        <el-form-item :label="`报价总额 ${countries[active.country].currency}`">
          <el-input-number v-model="form.quoteAmount" :min="0.01" :max="9999999999.99" :precision="2" :controls="false" />
        </el-form-item>
        <el-form-item label="跟进记录">
          <el-input v-model="form.followUpNote" type="textarea" :rows="3" maxlength="1000" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="detailOpen = false">关闭</el-button>
        <el-button v-permission="['shopInquiry:edit']" type="primary" :loading="saving" @click="save">保存跟进</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { followUpInquiry, listInquiries } from '@/api/shop'

defineOptions({ name: 'ShopInquiries' })

const statuses = { NEW: '待跟进', FOLLOWING: '跟进中', QUOTED: '已报价', CLOSED: '已关闭' }
const countries = {
  US: { label: '美国', currency: 'USD' },
  DE: { label: '德国', currency: 'EUR' },
  RU: { label: '俄罗斯', currency: 'RUB' }
}
const dateTime = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'short', timeStyle: 'short' })
const status = ref('')
const pageSize = 20
const page = ref(1)
const total = ref(0)
const rows = ref([])
const loading = ref(false)
const saving = ref(false)
const detailOpen = ref(false)
const active = ref(null)
const form = ref({})
let listRequest = 0

async function load() {
  const request = ++listRequest
  loading.value = true
  try {
    const result = await listInquiries({ page: page.value - 1, size: pageSize, status: status.value || undefined })
    if (request === listRequest) {
      rows.value = result.content
      total.value = result.totalElements
    }
  } catch {
    // The request interceptor displays the server error.
  } finally {
    if (request === listRequest) loading.value = false
  }
}

function search() {
  page.value = 1
  load()
}

function open(row) {
  active.value = row
  form.value = { version: row.version, status: row.status, quoteAmount: row.quoteAmount, followUpNote: row.followUpNote }
  detailOpen.value = true
}

async function save() {
  if (saving.value) return
  if (form.value.status === 'QUOTED' && !form.value.quoteAmount) {
    ElMessage.warning('请填写报价金额')
    return
  }
  saving.value = true
  try {
    await followUpInquiry(active.value.id, form.value)
    ElMessage.success('询盘已更新')
    detailOpen.value = false
    await load()
  } catch {
    // The request interceptor displays the server error.
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.inquiry-message {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.inquiry-follow-up {
  margin-top: 20px;
}
</style>
