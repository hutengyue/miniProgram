// 远程数据统一入口：合并并发请求，短期复用内存数据。
var REMOTE_URL = 'https://cavalryy.oss-cn-hangzhou.aliyuncs.com/boke/2025/04/12/site-data.json'
var CACHE_TTL = 5 * 60 * 1000
var cachedData = null
var fetchedAt = 0
var pending = null

function clone(data) {
  return data == null ? null : JSON.parse(JSON.stringify(data))
}

function fetchData(callback) {
  if (cachedData && Date.now() - fetchedAt < CACHE_TTL) {
    callback(clone(cachedData))
    return
  }
  if (pending) {
    pending.push(callback)
    return
  }
  pending = [callback]

  function finish(data) {
    var callbacks = pending
    pending = null
    callbacks.forEach(function(cb) {
      cb(clone(data))
    })
  }

  wx.request({
    // 保留定期刷新机制，而不是每个页面都绕过缓存。
    url: REMOTE_URL + '?t=' + Date.now(),
    method: 'GET',
    dataType: 'json',
    timeout: 12000,
    success: function(res) {
      if (res.statusCode >= 200 && res.statusCode < 300 && res.data && typeof res.data === 'object' && res.data.brand && res.data.products) {
        cachedData = res.data
        fetchedAt = Date.now()
      }
      finish(cachedData)
    },
    fail: function(err) {
      console.error('远程数据加载失败', err)
      finish(cachedData)
    }
  })
}

function getBrand(callback) {
  fetchData(function(data) { callback(data ? data.brand : null) })
}
function getProducts(callback) {
  fetchData(function(data) { callback(data ? data.products : null) })
}
function getCases(callback) {
  fetchData(function(data) { callback(data ? data.cases : null) })
}
function getContact(callback) {
  fetchData(function(data) { callback(data ? data.contact : null) })
}
function getHomeSlides(callback) {
  fetchData(function(data) { callback(data ? data.homeSlides : null) })
}

module.exports = {
  fetchData: fetchData,
  getBrand: getBrand,
  getProducts: getProducts,
  getCases: getCases,
  getContact: getContact,
  getHomeSlides: getHomeSlides
}
