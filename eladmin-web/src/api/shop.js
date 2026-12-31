import request from '@/utils/request'

export function getFeaturedProducts() {
  return request({ url: 'api/shop/featured', method: 'get' })
}

export function listFeaturedProductOptions(params) {
  return request({ url: 'api/shop/featured/products', method: 'get', params })
}

export function saveFeaturedProducts(data) {
  return request({ url: 'api/shop/featured', method: 'put', data })
}

export function uploadFeaturedImage(file) {
  const data = new FormData()
  data.append('file', file)
  return request({ url: 'api/shop/featured/images', method: 'post', data })
}

export function listProducts(params) {
  return request({ url: 'api/shop/products', method: 'get', params })
}

export function saveProduct(id, data) {
  return id
    ? request({ url: `api/shop/products/${id}`, method: 'put', data })
    : request({ url: 'api/shop/products', method: 'post', data })
}

export function getProductPresentation(id) {
  return request({ url: `api/shop/products/${id}/presentation`, method: 'get' })
}

export function uploadProductImage(file) {
  const data = new FormData()
  data.append('file', file)
  return request({ url: 'api/shop/product-images', method: 'post', data })
}

export function listInquiries(params) {
  return request({ url: 'api/shop/inquiries', method: 'get', params })
}

export function followUpInquiry(id, data) {
  return request({ url: `api/shop/inquiries/${id}`, method: 'put', data })
}

export function listAnnouncements(params) {
  return request({ url: 'api/shop/announcements', method: 'get', params })
}

export function saveAnnouncement(id, data) {
  return id
    ? request({ url: `api/shop/announcements/${id}`, method: 'put', data })
    : request({ url: 'api/shop/announcements', method: 'post', data })
}

export function listOrders(params) {
  return request({ url: 'api/shop/orders', method: 'get', params })
}

export function updateOrder(id, data) {
  return request({ url: `api/shop/orders/${id}`, method: 'put', data })
}
