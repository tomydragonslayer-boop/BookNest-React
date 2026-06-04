import { useEffect, useState } from 'react'
import { api } from '../services/api'

export const useBooks = (query = {}) => {
  const { externalLimit, genre, includeExternal, limit, page, q, sortBy, sortOrder } = query
  const [books, setBooks] = useState([])
  const [pagination, setPagination] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isCurrent = true

    const loadBooks = async () => {
      setIsLoading(true)
      setError('')

      try {
        const result = await api.listBooks({ externalLimit, genre, includeExternal, limit, page, q, sortBy, sortOrder })

        if (isCurrent) {
          setBooks(result.books)
          setPagination(result.pagination)
        }
      } catch (requestError) {
        if (isCurrent) {
          setError(requestError.message)
          setBooks([])
          setPagination(null)
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false)
        }
      }
    }

    loadBooks()

    return () => {
      isCurrent = false
    }
  }, [externalLimit, genre, includeExternal, limit, page, q, sortBy, sortOrder])

  return {
    books,
    pagination,
    isLoading,
    error,
  }
}
