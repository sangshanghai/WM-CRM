<template>
  <div class="app-container">
    <div class="head-container">
      <el-button class="filter-item" icon="Refresh" @click="load">刷新</el-button>
    </div>
    <el-table v-loading="loading" :data="rows" row-key="id">
      <el-table-column prop="id" label="订单编号" width="105" />
      <el-table-column prop="contactName" label="收件人" min-width="120" show-overflow-tooltip />
      <el-table-column label="目的地" width="95">
        <template #default="{ row }">{{ countries[row.country] }}</template>
      </el-table-column>
      <el-table-column label="商品金额" min-width="130">
        <template #default="{ row }">{{ amount(row.total, row.currency) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="105">
        <template #default="{ row }">{{ statuses[row.status] }}</template>
      </el-table-column>
      <el-table-column label="下单时间" min-width="160">
        <template #default="{ row }">{{ time.format(new Date(row.createdAt)) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button link type="primary" @click="open(row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="total, prev, pager, next" @current-change="load" />

    <el-dialog v-if="active" v-model="detailOpen" :title="`商城订单 #${active.id}`" width="min(670px, 95vw)">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="收件人">{{ active.contactName }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ active.email }}</el-descriptions-item>
        <el-descriptions-item label="收货地址">{{ countries[active.country] }} · {{ active.address }}</el-descriptions-item>
        <el-descriptions-item label="商品金额">{{ amount(active.total, active.currency) }}</el-descriptions-item>
      </el-descriptions>
      <el-table :data="active.lines" row-key="sku" class="order-lines">
        <el-table-column prop="name" label="商品" min-width="155" />
        <el-table-column prop="sku" label="编码" min-width="100" />
        <el-table-column prop="quantity" label="数量" width="80" />
        <el-table-column label="下单单价" width="120">
          <template #default="{ row }">{{ amount(row.unitPrice, active.currency) }}</template>
        </el-table-column>
      </el-table>
      <el-form class="order-lines" label-width="90px">
        <el-form-item label="订单状态">
          <el-select v-model="status" :disabled="!checkPer(['shopOrder:edit'])">
            <el-option v-for="(label, value) in statuses" :key="value" :label="label" :value="value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="detailOpen = false">关闭</el-button>
        <el-button v-permission="['shopOrder:edit']" type="primary" :loading="saving" @click="save">保存状态</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { listOrders, updateOrder } from '@/api/shop'

defineOptions({ name: 'ShopOrders' })

const countries = { US: '美国', DE: '德国', RU: '俄罗斯' }
const statuses = { NEW: '待确认', CONFIRMED: '已确认', COMPLETED: '已完成', CANCELLED: '已取消' }
const time = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'short', timeStyle: 'short' })
const pageSize = 20
const page = ref(1)
const rows = ref([])
const total = ref(0)
const loading = ref(false)
const detailOpen = ref(false)
const active = ref(null)
const status = ref('')
const saving = ref(false)
let listRequest = 0

function amount(value, currency) {
  return new Intl.NumberFormat('zh-CN', { style: 'currency', currency }).format(value)
}

async function load() {
  const request = ++listRequest
  loading.value = true
  try {
    const result = await listOrders({ page: page.value - 1, size: pageSize })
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

function open(row) {
  active.value = row
  status.value = row.status
  detailOpen.value = true
}

async function save() {
  if (saving.value) return
  saving.value = true
  try {
    await updateOrder(active.value.id, { status: status.value, version: active.value.version })
    ElMessage.success('订单状态已更新')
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
.order-lines { margin-block-start: 16px; }
</style>
