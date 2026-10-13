interface Props {
  onFilterChange: (filter: string, fn: (params: URLSearchParams) => void) => void
  allTags: string[]
}
import { useState } from "react"
import styles from "./css/NoteFilterForm.module.css"

export default function NoteFilterForm({ onFilterChange, allTags }: Props) {
  const [search, setSearch] = useState("")
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    onFilterChange("search", (params) => {
      if (e.target.value.trim()) {
        params.set("title:contains", e.target.value.trim())
      }
    })
  }

  const [showHidden, setShowHidden] = useState(true)
  const handleShowHiddenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShowHidden(e.target.checked)
    onFilterChange("showHidden", (params) => {
      if (!e.target.checked) {
        params.set("hidden", "false")
      }
    })
  }

  const [sort, setSort] = useState<"newest" | "oldest">("newest")
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as "newest" | "oldest"
    setSort(value)
    onFilterChange("sort", (params) => {
      params.set("_sort", value === "newest" ? "-createdAt" : "createdAt")
    })
  }

  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const handleTagChange = (tag: string, checked: boolean) => {
    const next = checked ? [...selectedTags, tag] : selectedTags.filter((t) => t !== tag)
    setSelectedTags(next)
    onFilterChange("tags", (params) => {
      next.forEach((t) => params.append("tags", t))
    })
  }

  return (
    <div className={styles.filters}>
      <p className={styles.title}>Filters</p>
      <div className={styles.row}>
        <input
          className={styles.input}
          type="text"
          placeholder="Search..."
          value={search}
          onChange={handleSearchChange}
        />
      </div>
      <div className={styles.row}>
        <select value={sort} onChange={handleSortChange}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>
      <div className={styles.row}>
        {allTags.map((tag) => (
          <label
            key={tag}
            className={`${styles.checkbox} ${styles.tag} ${selectedTags.includes(tag) ? styles.tagActive : ""}`}
          >
            <input
              type="checkbox"
              checked={selectedTags.includes(tag)}
              onChange={(e) => handleTagChange(tag, e.target.checked)}
            />
            {tag}
          </label>
        ))}
      </div>
      <label className={styles.checkbox}>
        <input type="checkbox" checked={showHidden} onChange={handleShowHiddenChange} />
        Show Hidden
      </label>
    </div>
  )
}
