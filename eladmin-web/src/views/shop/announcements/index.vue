<template>
  <div class="app-container">
    <div class="head-container">
      <el-button v-permission="['shopAnnouncement:edit']" class="filter-item" type="primary" icon="Plus" @click="edit()">新增公告</el-button>
      <el-button class="filter-item" icon="Refresh" @click="load">刷新</el-button>
    </div>
    <el-table v-loading="loading" :data="rows" row-key="id">
      <el-table-column prop="title" label="公告标题" min-width="210" show-overflow-tooltip />
      <el-table-column label="展示语言" width="125">
        <template #default="{ row }">{{ languages[row.language] }}</template>
      </el-table-column>
      <el-table-column label="发布状态" width="110">
        <template #default="{ row }">
          <el-tag :type="row.published ? 'success' : 'info'">{{ row.published ? '已发布' : '未发布' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button link type="primary" @click="edit(row)">查看</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="total, prev, pager, next" @current-change="load" />

    <el-dialog v-model="editorOpen" :title="form.id ? '商城公告' : '新增公告'" width="min(620px, 94vw)" :close-on-click-modal="false">
      <el-form ref="editor" :model="form" :rules="rules" label-width="88px" :disabled="!checkPer(['shopAnnouncement:edit'])">
        <el-form-item label="标题" prop="title">
          <el-input v-model.trim="form.title" maxlength="120" />
        </el-form-item>
        <el-form-item label="正文" prop="content">
          <el-input v-model.trim="form.content" type="textarea" :rows="6" maxlength="2000" show-word-limit />
        </el-form-item>
        <el-form-item label="展示语言" prop="language">
          <el-select v-model="form.language">
            <el-option v-for="(label, value) in languages" :key="value" :label="label" :value="value" />
          </el-select>
        </el-form-item>
        <el-form-item label="商城展示">
          <el-switch v-model="form.published" active-text="发布" inactive-text="不发布" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editorOpen = false">关闭</el-button>
        <el-button v-permission="['shopAnnouncement:edit']" type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { listAnnouncements, saveAnnouncement } from '@/api/shop'

defineOptions({ name: 'ShopAnnouncements' })

const languages = { ALL: '全部语言', ZH: '中文', EN: '英文', DE: '德文', RU: '俄文' }
const rules = {
  title: [{ required: true, message: '请输入标题' }],
  content: [{ required: true, message: '请输入正文' }],
  language: [{ required: true, message: '请选择展示语言' }]
}
const pageSize = 20
const page = ref(1)
const total = ref(0)
const rows = ref([])
const loading = ref(false)
const saving = ref(false)
const editorOpen = ref(false)
const editor = ref()
const form = ref({})
let listRequest = 0

async function load() {
  const request = ++listRequest
  loading.value = true
  try {
    const result = await listAnnouncements({ page: page.value - 1, size: pageSize })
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

function edit(row) {
  form.value = row ? { ...row } : { title: '', content: '', language: 'ALL', published: false }
  editorOpen.value = true
}

async function save() {
  if (saving.value) return
  saving.value = true
  try {
    await editor.value.validate()
    const { id, ...data } = form.value
    await saveAnnouncement(id, data)
    ElMessage.success('公告已保存')
    editorOpen.value = false
    await load()
  } catch {
    // Field validation and the request interceptor display errors.
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>
