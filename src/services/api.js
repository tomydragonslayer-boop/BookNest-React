const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

let accessToken = localStorage.getItem('booknest_access_token') || ''
let refreshToken = localStorage.getItem('booknest_refresh_token') || ''

export const setAuthTokens = (tokens = {}) => {
  accessToken = tokens.accessToken || ''
  refreshToken = tokens.refreshToken || ''

  if (accessToken) {
    localStorage.setItem('booknest_access_token', accessToken)
  } else {
    localStorage.removeItem('booknest_access_token')
  }

  if (refreshToken) {
    localStorage.setItem('booknest_refresh_token', refreshToken)
  } else {
    localStorage.removeItem('booknest_refresh_token')
  }
}

export const getRefreshToken = () => refreshToken

const buildUrl = (path, query) => {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin)

  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      url.searchParams.set(key, value)
    }
  })

  return API_BASE_URL.startsWith('http') ? url.href : `${url.pathname}${url.search}`
}

const normalizeUser = (user) => {
  if (!user) {
    return null
  }

  const name = [user.firstName, user.lastName].filter(Boolean).join(' ').trim()
  const profileImage = user.profileImage?.replace?.(/^http:/, 'https:') || user.profileImage

  return {
    ...user,
    id: user._id || user.id,
    name: user.name || name || user.email,
    profileImage,
  }
}

const normalizeBook = (book) => {
  if (!book) {
    return null
  }

  const cover = book.cover || book.coverImage

  return {
    ...book,
    id: book._id || book.id,
    genre: book.genre || book.genres?.[0] || 'Uncategorized',
    rating: book.rating ?? book.averageRating ?? 0,
    cover: cover?.replace?.(/^http:/, 'https:') || cover,
    externalUrl: book.externalUrl || book.externalMetadata?.previewLink || book.externalMetadata?.infoLink,
    isExternal: Boolean(book.isExternal),
  }
}

const normalizeReview = (review) => {
  const name = [review.user?.firstName, review.user?.lastName].filter(Boolean).join(' ').trim()

  return {
    ...review,
    id: review._id || review.id,
    name: review.name || name || 'BookNest reader',
    body: review.body || review.text || '',
  }
}

const request = async (path, options = {}) => {
  const headers = new Headers(options.headers)

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  const response = await fetch(buildUrl(path, options.query), {
    ...options,
    headers,
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const message = payload.message || 'Request failed'
    throw new Error(message)
  }

  return payload
}

const requestBlobUrl = async (path) => {
  const headers = new Headers()

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  let response

  try {
    response = await fetch(buildUrl(path), {
      headers,
    })
  } catch {
    throw new Error('Reader file request failed. Make sure the backend is running and the book file is reachable.')
  }

  if (!response.ok) {
    throw new Error('File could not be loaded')
  }

  const blob = await response.blob()

  return URL.createObjectURL(blob)
}

const uploadWithProgress = (path, formData, onProgress) => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', buildUrl(path))

    if (accessToken) {
      xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`)
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      const payload = JSON.parse(xhr.responseText || '{}')

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(payload)
        return
      }

      reject(new Error(payload.message || 'Upload failed'))
    }

    xhr.onerror = () => reject(new Error('Upload failed'))
    xhr.send(formData)
  })
}

const authPayloadToSession = (payload) => ({
  user: normalizeUser(payload.data?.user),
  accessToken: payload.data?.accessToken,
  refreshToken: payload.data?.refreshToken,
})

export const api = {
  async register({ name, email, password }) {
    const [firstName, ...lastNameParts] = name.trim().split(/\s+/)
    const payload = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        firstName,
        lastName: lastNameParts.join(' ') || firstName,
        email,
        password,
      }),
    })

    return authPayloadToSession(payload)
  },

  async login(credentials) {
    const payload = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })

    return authPayloadToSession(payload)
  },

  async logout() {
    if (!accessToken) {
      return
    }

    await request('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    })
  },

  async me() {
    const payload = await request('/auth/me')
    return normalizeUser(payload.data)
  },

  async refreshSession() {
    if (!refreshToken) {
      return null
    }

    const payload = await request('/auth/refresh-token', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    })

    return authPayloadToSession(payload)
  },

  async uploadProfileImage(file) {
    const formData = new FormData()
    formData.append('profileImage', file)

    const payload = await request('/users/profile-image', {
      method: 'POST',
      body: formData,
    })

    return normalizeUser(payload.data)
  },

  async listBooks(query = {}) {
    const payload = await request('/books', { query })
    return {
      books: (payload.data || []).map(normalizeBook),
      pagination: payload.pagination,
    }
  },

  async getBook(bookId) {
    const payload = await request(`/books/${bookId}`)
    return normalizeBook(payload.data)
  },

  async getBookReviews(bookId) {
    const payload = await request(`/books/${bookId}/reviews`, {
      query: { limit: 20 },
    })
    return (payload.data || []).map(normalizeReview)
  },

  async createReview(bookId, values) {
    const payload = await request(`/books/${bookId}/reviews`, {
      method: 'POST',
      body: JSON.stringify({
        rating: values.rating,
        text: values.text,
      }),
    })

    return normalizeReview(payload.data)
  },

  async uploadBook(values, onProgress) {
    const formData = new FormData()
    formData.append('title', values.title)
    formData.append('author', values.author)
    formData.append('description', values.description)
    formData.append('genres', values.genre)

    if (values.bookFile) {
      formData.append('bookFile', values.bookFile)
    }

    if (values.coverFile) {
      formData.append('coverImage', values.coverFile)
    }

    const payload = await uploadWithProgress('/books', formData, onProgress)

    return normalizeBook(payload.data)
  },

  async listBookmarks() {
    const payload = await request('/bookmarks', {
      query: { limit: 50 },
    })

    return (payload.data || []).map((bookmark) => ({
      ...bookmark,
      id: bookmark._id || bookmark.id,
      book: normalizeBook(bookmark.book),
    }))
  },

  async addBookmark(bookId) {
    const payload = await request('/bookmarks', {
      method: 'POST',
      body: JSON.stringify({ bookId }),
    })

    return payload.data
  },

  async removeBookmark(bookId) {
    await request(`/bookmarks/${bookId}`, {
      method: 'DELETE',
    })
  },

  async listNotifications() {
    const payload = await request('/notifications', {
      query: { limit: 50 },
    })

    return payload.data || []
  },

  async markNotificationAsRead(notificationId) {
    const payload = await request(`/notifications/${notificationId}/read`, {
      method: 'PATCH',
    })

    return payload.data
  },

  async markAllNotificationsAsRead() {
    const payload = await request('/notifications/read-all', {
      method: 'PATCH',
    })

    return payload.data
  },

  async listAdminUsers() {
    const payload = await request('/admin/users', {
      query: { limit: 100 },
    })

    return (payload.data || []).map(normalizeUser)
  },

  async getAdminUserActivity(userId) {
    const payload = await request(`/admin/users/${userId}/activity`)
    return payload.data
  },

  async updateAdminUserStatus(userId, isActive) {
    const payload = await request(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    })

    return normalizeUser(payload.data)
  },

  async updateAdminUserRole(userId, role) {
    const payload = await request(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    })

    return normalizeUser(payload.data)
  },

  async deleteAdminUser(userId) {
    await request(`/admin/users/${userId}`, {
      method: 'DELETE',
    })
  },

  async listAdminBooks() {
    const payload = await request('/admin/books', {
      query: { limit: 100 },
    })

    return (payload.data || []).map(normalizeBook)
  },

  async updateAdminBookStatus(bookId, isPublished) {
    const payload = await request(`/admin/books/${bookId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished }),
    })

    return normalizeBook(payload.data)
  },

  async deleteAdminBook(bookId) {
    await request(`/admin/books/${bookId}`, {
      method: 'DELETE',
    })
  },

  async deleteAdminReview(reviewId) {
    await request(`/admin/reviews/${reviewId}`, {
      method: 'DELETE',
    })
  },

  async getAdminActivity() {
    const payload = await request('/admin/activity')
    return payload.data
  },

  async getProfileActivity() {
    const payload = await request('/users/profile/activity')

    return {
      uploads: (payload.data?.uploads || []).map(normalizeBook),
      stats: payload.data?.stats || {
        uploads: 0,
        booksRead: 0,
      },
    }
  },

  async getReaderBook(bookId) {
    const payload = await request(`/reader/books/${bookId}`)

    return {
      book: normalizeBook(payload.data?.book),
      progress: payload.data?.progress || {
        progressPercent: 0,
        currentPage: 1,
        location: '',
      },
    }
  },

  async getReaderFileUrl(bookId) {
    return requestBlobUrl(`/reader/books/${bookId}/file`)
  },

  async saveReadingProgress(bookId, progress) {
    const payload = await request(`/reader/books/${bookId}/progress`, {
      method: 'PATCH',
      body: JSON.stringify(progress),
    })

    return payload.data
  },
}
