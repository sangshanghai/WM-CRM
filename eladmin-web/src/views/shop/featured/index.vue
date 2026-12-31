<template>
  <div class="app-container">
    <div class="head-container">
      <el-button
        v-if="mode === 'PRODUCTS'"
        v-permission="['shopFeatured:edit']"
        :disabled="loading || saving || !ready || products.length >= limit"
        class="filter-item"
        type="primary"
        icon="Plus"
        @click="openPicker"
      >添加商品</el-button>
      <input
        ref="imageInput"
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.webp"
        hidden
        @change="uploadImages"
      >
      <el-button
        v-if="mode === 'IMAGES'"
        v-permission="['shopFeatured:edit']"
        :disabled="loading || saving || !ready || images.length >= limit"
        :loading="uploading"
        class="filter-item"
        type="primary"
        icon="Upload"
        @click="imageInput.click()"
      >上传轮播图</el-button>
      <el-button
        v-permission="['shopFeatured:edit']"
        :disabled="!ready || !changed || loading || uploading"
        :loading="saving"
        class="filter-item"
        type="success"
        @click="save"
      >保存推荐</el-button>
      <el-button v-if="!ready && !loading && !saving" class="filter-item" icon="Refresh" @click="load">重新加载</el-button>
      <a href="/shop/" target="_blank" rel="noopener" class="storefront-preview">预览商城首页 ↗</a>
    </div>
    <el-form-item label="首页顶部展示方式">
      <el-radio-group v-model="mode" :disabled="!ready || saving || uploading || !checkPer(['shopFeatured:edit'])">
        <el-radio-button value="IMAGES">图片轮播</el-radio-button>
        <el-radio-button value="PRODUCTS">置顶商品</el-radio-button>
      </el-radio-group>
    </el-form-item>
    <p v-if="mode === 'PRODUCTS'" class="featured-hint">首页从第一件在售商品开始展示。下架商品自动跳过，清空列表会隐藏顶部推荐区。最多 {{ limit }} 件。</p>
    <p v-else class="featured-hint">图片按列表顺序自动轮播。支持批量上传 JPG、PNG 或 WebP，单张最多 10 MB。最多 {{ limit }} 张。</p>
    <el-table v-if="mode === 'PRODUCTS'" v-loading="loading" :data="products" row-key="id" empty-text="暂无推荐商品">
      <el-table-column type="index" label="顺序" width="75" />
      <el-table-column prop="nameZh" label="商品名称" min-width="175" show-overflow-tooltip />
      <el-table-column prop="sku" label="商品编码" min-width="135" show-overflow-tooltip />
      <el-table-column label="商品状态" width="115">
        <template #default="{ row }">
          <el-tag :type="row.published ? 'success' : 'info'">{{ row.published ? '已上架' : '已下架' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column v-if="checkPer(['shopFeatured:edit'])" label="操作" width="192">
        <template #default="{ $index }">
          <el-button link :disabled="saving || $index === 0" @click="move(products, $index, -1)">上移</el-button>
          <el-button link :disabled="saving || $index === products.length - 1" @click="move(products, $index, 1)">下移</el-button>
          <el-button link type="danger" :disabled="saving" @click="products.splice($index, 1)">移出</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-empty v-else-if="!images.length" description="暂无轮播图片，首页顶部展示区将隐藏" />
    <div v-else class="banner-images">
      <article v-for="(url, index) in images" :key="url" class="banner-image">
        <img :src="url" :alt="`轮播图 ${index + 1}`">
        <div class="banner-image-controls">
          <span>第 {{ index + 1 }} 张</span>
          <template v-if="checkPer(['shopFeatured:edit'])">
            <el-button link :disabled="saving || uploading || index === 0" @click="move(images, index, -1)">前移</el-button>
            <el-button link :disabled="saving || uploading || index === images.length - 1" @click="move(images, index, 1)">后移</el-button>
            <el-button link type="danger" :disabled="saving || uploading" @click="images.splice(index, 1)">移出</el-button>
          </template>
        </div>
      </article>
    </div>

    <el-dialog v-model="pickerOpen" title="添加推荐商品" width="min(700px, 94vw)">
      <form class="product-search" @submit.prevent="search">
        <el-input v-model.trim="keyword" placeholder="搜索商品编码或中文名称" clearable @clear="search" />
        <el-button native-type="submit" icon="Search">搜索</el-button>
      </form>
      <el-table v-loading="searching" :data="options" row-key="id" empty-text="未找到商品">
        <el-table-column prop="nameZh" label="商品名称" min-width="155" show-overflow-tooltip />
        <el-table-column prop="sku" label="编码" min-width="110" show-overflow-tooltip />
        <el-table-column label="状态" width="86">
          <template #default="{ row }">{{ row.published ? '已上架' : '已下架' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="90">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              :disabled="saving || selected.has(row.id) || products.length >= limit"
              @click="products.push(row)"
            >{{ selected.has(row.id) ? '已添加' : '添加' }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-model:current-page="page"
        :page-size="pageSize"
        :total="total"
        layout="prev, pager, next"
        @current-change="loadOptions"
      />
      <template #footer>
        <el-button type="primary" @click="pickerOpen = false">完成选择</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getFeaturedProducts, listFeaturedProductOptions, saveFeaturedProducts, uploadFeaturedImage } from '@/api/shop'

defineOptions({ name: 'ShopFeatured' })

const limit = 12
const pageSize = 20
const products = ref([])
const mode = ref('PRODUCTS')
const images = ref([])
const imageInput = ref()
const uploading = ref(false)
const version = ref(null)
const savedConfig = ref('')
const ready = ref(false)
const loading = ref(false)
const saving = ref(false)
const pickerOpen = ref(false)
const options = ref([])
const searching = ref(false)
const page = ref(1)
const total = ref(0)
const keyword = ref('')
let optionsRequest = 0
let submittedKeyword = ''

const ids = computed(() => products.value.map(product => product.id))
const selected = computed(() => new Set(ids.value))
const config = computed(() => ({ mode: mode.value, productIds: ids.value, bannerImages: images.value }))
const changed = computed(() => savedConfig.value !== JSON.stringify(config.value))

async function load() {
  loading.value = true
  try {
    const result = await getFeaturedProducts()
    products.value = result.products
    mode.value = result.mode
    images.value = result.bannerImages
    version.value = result.version
    savedConfig.value = JSON.stringify(config.value)
    ready.value = true
  } catch {
    // The request interceptor displays the server error.
  } finally {
    loading.value = false
  }
}

function move(items, index, direction) {
  const [item] = items.splice(index, 1)
  items.splice(index + direction, 0, item)
}

async function uploadImages(event) {
  const files = [...event.target.files]
  event.target.value = ''
  if (uploading.value || saving.value || !files.length) return
  if (images.value.length + files.length > limit) {
    ElMessage.warning(`最多可添加 ${limit} 张轮播图`)
    return
  }
  uploading.value = true
  try {
    for (const file of files) {
      try {
        const { url } = await uploadFeaturedImage(file)
        images.value.push(url)
      } catch {
        // A failed image does not interrupt the remaining uploads.
      }
    }
  } finally {
    uploading.value = false
  }
}

async function loadOptions() {
  const request = ++optionsRequest
  searching.value = true
  try {
    const result = await listFeaturedProductOptions({ page: page.value - 1, size: pageSize, keyword: submittedKeyword })
    if (request !== optionsRequest) return
    options.value = result.content
    total.value = result.totalElements
  } catch {
    // The request interceptor displays the server error.
  } finally {
    if (request === optionsRequest) searching.value = false
  }
}

function search() {
  page.value = 1
  submittedKeyword = keyword.value
  loadOptions()
}

function openPicker() {
  keyword.value = ''
  pickerOpen.value = true
  search()
}

async function save() {
  if (!ready.value || saving.value || uploading.value || !changed.value) return
  saving.value = true
  try {
    await saveFeaturedProducts({ version: version.value, ...config.value })
    ElMessage.success('首页推荐已保存')
    ready.value = false
    await load()
  } catch {
    // Keep the current selection when saving fails.
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.storefront-preview { display: inline-block; margin: 0 0 12px 10px; color: var(--el-color-primary); }
.featured-hint { margin: 0 0 14px; color: var(--el-text-color-secondary); line-height: 1.6; }
.product-search { display: flex; gap: 8px; margin-bottom: 12px; }
.banner-images { display: grid; grid-template-columns: repeat(auto-fill, minmax(225px, 1fr)); gap: 14px; }
.banner-image { min-width: 0; padding: 12px; border: 1px solid var(--el-border-color); border-radius: 8px; }
.banner-image img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: contain; background: var(--el-fill-color-light); }
.banner-image-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 9px; margin-top: 8px; }
.banner-image-controls :deep(.el-button + .el-button) { margin-left: 0; }
</style>
