import React from 'react'
import { FiSearch, FiX } from 'react-icons/fi'

const SearchBar = ({ value, onChange, onSubmit, placeholder = 'Search books or authors', isLive = false }) => {
  const handleSubmit = (event) => {
    event.preventDefault()

    if (onSubmit) {
      onSubmit(event)
    }
  }

  return (
    <form className="input-group" role="search" onSubmit={handleSubmit}>
      <span className="input-group-text bg-white">
        <FiSearch aria-hidden="true" />
      </span>
      <input
        className="form-control"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value ? (
        <button className="btn btn-outline-secondary" type="button" onClick={() => onChange('')} aria-label="Clear search">
          <FiX aria-hidden="true" />
        </button>
      ) : null}
      {!isLive ? (
        <button className="btn btn-danger" type="submit">
          Search
        </button>
      ) : null}
    </form>
  )
}

export default SearchBar
