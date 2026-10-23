import { useState } from "react"
import styles from "../css/NoteFilterForm.module.css"
import type { NoteQuery } from "../types"

interface Props {
  onFilterChange: (filter: string, fn: (query: NoteQuery) => void) => void
  allTags: string[]
  selectedTags: string[]
  onTagsChange: (tags: string[]) => void
}

export default function NoteFilterForm({ onFilterChange, onTagsChange, selectedTags, allTags }: Props) {
  const [search, setSearch] = useState("")
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    const value = e.target.value.trim()
    onFilterChange("search", (query) => {
      if (value) {
        query.where.title = { contains: value }
      }
    })
  }

  const [showHidden, setShowHidden] = useState(true)
  const handleShowHiddenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShowHidden(e.target.checked)
    if (!e.target.checked) {
      onFilterChange("showHidden", (query) => {
        query.where.hidden = { eq: false }
      })
    } else {
      onFilterChange("showHidden", (query) => {
        delete query.where.hidden
      })
    }
  }

  const [sort, setSort] = useState<"newest" | "oldest">("newest")
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as "newest" | "oldest"
    setSort(value)
    onFilterChange("sort", (query) => {
      query.sort = value === "newest" ? "-createdAt" : "createdAt"
    })
  }

  const handleTagChange = (tag: string, checked: boolean) => {
    const next = checked ? [...selectedTags, tag] : selectedTags.filter((t) => t !== tag)
    onTagsChange(next)
  }

  return (
    <div className={styles.filters}>
      <p className={styles.title}>Filters</p>
      <div className={styles.row}>
        <input
          className={styles.input}
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={handleSearchChange}
        />
      </div>
      <div className={styles.controls}>
        <label className={styles.checkbox}>
          <input type="checkbox" checked={showHidden} onChange={handleShowHiddenChange} />
          Show hidden
        </label>
        <label className={styles.sort}>
          <select className={styles.select} value={sort} onChange={handleSortChange}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>
      <div className={styles.row}>
        {allTags.map((tag) => (
          <label
            key={tag}
            className={`${styles.checkbox} ${styles.tag} ${selectedTags.includes(tag) ? styles.tagActive : ""}`}
          >
            <input
              className={styles.tagInput}
              type="checkbox"
              checked={selectedTags.includes(tag)}
              onChange={(e) => handleTagChange(tag, e.target.checked)}
            />
            {tag}
          </label>
        ))}
      </div>
    </div>
  )
}
