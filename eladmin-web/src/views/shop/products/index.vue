<template>
  <div v-if="!editorOpen" class="app-container">
    <div class="head-container">
      <el-input
        v-model.trim="keyword"
        class="filter-item"
        style="width: 240px"
        placeholder="搜索商品编码或中文名称"
        clearable
        @clear="search"
        @keyup.enter="search"
      />
      <el-button class="filter-item" icon="Search" @click="search">查询</el-button>
      <el-button v-permission="['shopProduct:edit']" class="filter-item" type="primary" icon="Plus" @click="edit()">新增商品</el-button>
    </div>

    <el-table v-loading="loading" :data="rows" row-key="id">
      <el-table-column prop="sku" label="商品编码" min-width="135" />
      <el-table-column prop="nameZh" label="商品名称" min-width="160" show-overflow-tooltip />
      <el-table-column label="分类" width="90">
        <template #default="{ row }">{{ categories[row.category] }}</template>
      </el-table-column>
      <el-table-column prop="unitsPerCase" label="每箱件数" width="100" />
      <el-table-column prop="usdPrice" label="美元" width="100" />
      <el-table-column prop="eurPrice" label="欧元" width="100" />
      <el-table-column prop="rubPrice" label="卢布" width="100" />
      <el-table-column label="展示状态" width="110">
        <template #default="{ row }">
          <el-tag :type="row.published ? 'success' : 'info'">{{ row.published ? '已上架' : '已下架' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="92">
        <template #default="{ row }">
          <el-button v-permission="['shopProduct:edit']" link type="primary" @click="edit(row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination v-model:current-page="page" :page-size="pageSize" :total="total" layout="total, prev, pager, next" @current-change="load" />

  </div>

  <div v-else v-loading="opening" class="app-container product-editor">
    <header class="editor-header">
      <div>
        <el-button link :disabled="uploading || saving" @click="editorOpen = false">← 返回商品列表</el-button>
        <h2>{{ form.id ? '编辑商品' : '新增商品' }}</h2>
      </div>
      <el-button type="primary" :disabled="opening || uploading" :loading="saving" @click="save">保存商品</el-button>
    </header>
    <el-form ref="editor" :model="form" :rules="rules" label-width="105px" :disabled="saving">
      <el-tabs v-model="tab">
        <el-tab-pane label="基本信息" name="basic">
          <el-form-item label="商品编码" prop="sku">
            <el-input v-model.trim="form.sku" :disabled="!!form.id" maxlength="40" placeholder="例如 storage-box" />
          </el-form-item>
          <el-form-item label="分类" prop="category">
            <el-select v-model="form.category">
              <el-option v-for="(label, value) in categories" :key="value" :label="label" :value="value" />
            </el-select>
          </el-form-item>
          <el-form-item v-for="(label, key) in names" :key="key" :label="label" :prop="key">
            <el-input v-model.trim="form[key]" maxlength="120" />
          </el-form-item>
          <el-form-item label="商品简介">
            <el-input v-model="form.description" placeholder="选填，适用于全部语言" type="textarea" maxlength="500" />
          </el-form-item>
          <el-form-item label="商品规格">
            <el-input v-model="form.specs" placeholder="例如 350 ml" maxlength="250" />
          </el-form-item>
          <el-form-item label="每箱件数" prop="unitsPerCase">
            <el-input-number v-model="form.unitsPerCase" :min="1" :max="9999" :precision="0" />
          </el-form-item>
          <el-form-item v-for="(label, key) in prices" :key="key" :label="label" :prop="key">
            <el-input-number v-model="form[key]" :min="0" :max="9999999999.99" :precision="2" />
          </el-form-item>
          <el-form-item label="商城展示">
            <el-switch v-model="form.published" active-text="上架" inactive-text="下架" />
          </el-form-item>
        </el-tab-pane>
        <el-tab-pane label="商品图片" name="gallery">
          <div class="editor-controls">
            <input ref="galleryInput" hidden type="file" multiple accept=".jpg,.jpeg,.png,.webp" @change="uploadFiles($event, 'gallery')">
            <el-button :loading="uploading" type="primary" plain @click="galleryInput.click()">上传商品图片</el-button>
            <span>支持批量上传。首张图用于列表封面，详情页按此顺序展示。</span>
          </div>
          <div class="product-gallery-editor">
            <div v-for="(url, index) in form.content.gallery" :key="url" class="gallery-tile">
              <img :src="url" :alt="`商品图 ${index + 1}`">
              <div class="gallery-caption">
                <span>{{ index === 0 ? '封面' : `图片 ${index + 1}` }}</span>
                <el-button link :disabled="index === 0" @click="move(form.content.gallery, index, -1)">前移</el-button>
                <el-button link :disabled="index === form.content.gallery.length - 1" @click="move(form.content.gallery, index, 1)">后移</el-button>
                <el-button link type="danger" @click="form.content.gallery.splice(index, 1)">移除</el-button>
              </div>
            </div>
          </div>
        </el-tab-pane>
        <el-tab-pane label="图文详情" name="details">
          <div class="editor-controls">
            <el-button :disabled="form.content.blocks.length >= 100" @click="form.content.blocks.push({ type: 'TEXT', value: '', key: ++blockKey })">添加文字</el-button>
            <input ref="detailInput" hidden type="file" multiple accept=".jpg,.jpeg,.png,.webp" @change="uploadFiles($event, 'blocks')">
            <el-button :loading="uploading" @click="detailInput.click()">添加详情图片</el-button>
          </div>
          <div v-for="(block, index) in form.content.blocks" :key="block.key" class="detail-block-editor">
            <div class="block-heading">
              <span>{{ index + 1 }}. {{ block.type === 'TEXT' ? '文字' : '图片' }}</span>
              <div>
                <el-button link :disabled="index === 0" @click="move(form.content.blocks, index, -1)">上移</el-button>
                <el-button link :disabled="index === form.content.blocks.length - 1" @click="move(form.content.blocks, index, 1)">下移</el-button>
                <el-button link type="danger" @click="form.content.blocks.splice(index, 1)">移除</el-button>
              </div>
            </div>
            <el-input v-if="block.type === 'TEXT'" v-model="block.value" type="textarea" :rows="4" maxlength="4000" show-word-limit />
            <img v-else :src="block.value" alt="详情图片">
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-form>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getProductPresentation, listProducts, saveProduct, uploadProductImage } from '@/api/shop'

defineOptions({ name: 'ShopProducts' })

const categories = { KITCHEN: '厨房', STORAGE: '收纳', BATH: '浴室' }
const names = { nameZh: '中文名称', nameEn: '英文名称', nameDe: '德文名称', nameRu: '俄文名称' }
const prices = { usdPrice: '美元售价', eurPrice: '欧元售价', rubPrice: '卢布售价' }
const rules = {
  sku: [{ required: true, pattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, message: '请输入小写字母、数字或连字符组成的商品编码' }],
  category: [{ required: true, message: '请选择分类' }],
  unitsPerCase: [{ required: true, type: 'number', min: 1, message: '请输入每箱件数' }],
  ...Object.fromEntries(Object.entries(names).map(([key, label]) => [key, [{ required: true, message: `请输入${label}` }]])),
  ...Object.fromEntries(Object.entries(prices).map(([key, label]) => [key, [{ required: true, type: 'number', message: `请输入${label}` }]]))
}
const rows = ref([])
const page = ref(1)
const total = ref(0)
const pageSize = 20
const keyword = ref('')
const loading = ref(false)
const editorOpen = ref(false)
const editor = ref()
const saving = ref(false)
const opening = ref(false)
const uploading = ref(false)
const tab = ref('basic')
const galleryInput = ref()
const detailInput = ref()
const form = ref({})
let listRequest = 0
let blockKey = 0

async function load() {
  const request = ++listRequest
  loading.value = true
  try {
    const result = await listProducts({ page: page.value - 1, size: pageSize, keyword: keyword.value || undefined })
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

async function edit(row) {
  const product = row ? { ...row } : {
    sku: '', category: 'KITCHEN', nameZh: '', nameEn: '', nameDe: '', nameRu: '',
    description: '', specs: '', unitsPerCase: 1, published: false
  }
  tab.value = 'basic'
  form.value = { ...product, content: { gallery: [], blocks: [] } }
  editorOpen.value = true
  if (!row) return
  opening.value = true
  try {
    const content = await getProductPresentation(row.id)
    if (form.value.id !== row.id) return
    form.value.content = {
      gallery: content.gallery || [],
      blocks: (content.blocks || []).map(block => ({ ...block, key: ++blockKey }))
    }
  } catch {
    if (form.value.id === row.id) editorOpen.value = false
  } finally {
    opening.value = false
  }
}

function move(items, index, direction) {
  const destination = index + direction
  if (destination < 0 || destination >= items.length) return
  items.splice(destination, 0, items.splice(index, 1)[0])
}

async function uploadFiles(event, target) {
  const selected = [...event.target.files]
  event.target.value = ''
  if (uploading.value || !selected.length) return
  const items = form.value.content[target]
  const limit = target === 'gallery' ? 40 : 100
  if (items.length + selected.length > limit) {
    ElMessage.warning(`当前区域最多可放 ${limit} 项`)
    return
  }
  uploading.value = true
  try {
    for (const file of selected) {
      try {
        const { url } = await uploadProductImage(file)
        if (target === 'gallery') items.push(url)
        else items.push({ type: 'IMAGE', value: url, key: ++blockKey })
      } catch {
        // Keep the other selected files when an individual upload fails.
      }
    }
  } finally {
    uploading.value = false
  }
}

async function save() {
  if (saving.value || uploading.value || opening.value) return
  saving.value = true
  try {
    await editor.value.validate().catch(error => {
      tab.value = 'basic'
      throw error
    })
    const { id, content, ...data } = form.value
    const blocks = content.blocks
      .map(({ type, value }) => ({ type, value: value.trim() }))
      .filter(({ value }) => value)
    await saveProduct(id, { ...data, content: { gallery: content.gallery, blocks } })
    ElMessage.success('商品已保存')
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

<style scoped>
.product-editor { max-width: 1100px; margin-inline: auto; }
.editor-header, .block-heading { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.editor-header h2 { margin: 8px 0 0; }
.editor-controls { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-block: 14px; color: #606266; }
.product-gallery-editor { display: grid; grid-template-columns: repeat(auto-fill, minmax(184px, 1fr)); gap: 14px; }
.gallery-tile, .detail-block-editor { padding: 12px; border: 1px solid #e4e7ed; border-radius: 8px; }
.gallery-tile img { width: 100%; aspect-ratio: 1; object-fit: contain; background: #f5f7fa; }
.gallery-caption { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; }
.gallery-caption :deep(.el-button + .el-button) { margin-left: 0; }
.detail-block-editor { margin-block-end: 12px; }
.detail-block-editor img { max-width: 100%; max-height: 320px; }
.block-heading { margin-block-end: 8px; }
</style>
