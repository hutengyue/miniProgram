// 列表封面使用 OSS 等比缩图，详情和预览继续使用原图。
function thumbnail(url, size) {
  if (typeof url !== 'string' ||
      !/^https:\/\/cavalryy\.oss-cn-hangzhou\.aliyuncs\.com\/[^?#]+\.jpe?g$/i.test(url)) {
    return url || ''
  }
  return url + '?x-oss-process=image/resize,l_' + size + ',limit_1/quality,Q_88'
}

module.exports = { thumbnail: thumbnail }
