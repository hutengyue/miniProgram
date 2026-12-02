// 图片加载状态：合并同一帧的回调，避免连续向渲染层发送完整状态表。
module.exports = Behavior({
  data: {
    loadedImages: {},
    failedThumbs: {}
  },
  lifetimes: {
    detached: function() {
      if (this._imageFlushTimer) clearTimeout(this._imageFlushTimer)
    }
  },
  methods: {
    onImgLoad: function(e) {
      var src = e.currentTarget.dataset.src
      if (!src || this.data.loadedImages[src]) return
      this._pendingImages = this._pendingImages || {}
      this._pendingImages[src] = true
      if (this._imageFlushTimer) return
      var that = this
      this._imageFlushTimer = setTimeout(function() {
        that._imageFlushTimer = null
        var changes = that._pendingImages
        that._pendingImages = null
        that.setData({ loadedImages: Object.assign({}, that.data.loadedImages, changes) })
      }, 16)
    },
    onImgError: function(e) {
      var src = e.currentTarget.dataset.src
      var thumb = e.currentTarget.dataset.thumb
      // OSS 缩略图不可用时自动回退原图（每张只回退一次）。
      if (src && thumb && thumb !== src && !this.data.failedThumbs[src]) {
        var failed = Object.assign({}, this.data.failedThumbs)
        failed[src] = true
        this.setData({ failedThumbs: failed })
        return
      }
      this.onImgLoad(e)
    }
  }
})
