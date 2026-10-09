interface Props {
  onFilterChange: (filter: string, fn: (params: URLSearchParams) => void) => void
}
import { useState } from "react"
import styles from "./css/NoteFilterForm.module.css"

export default function NoteFilterForm({ onFilterChange }: Props) {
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
  const handleSortApply = (value: "newest" | "oldest") => {
    setSort(value)
    onFilterChange("sort", (params) => {
      params.set("_sort", value === "newest" ? "-createdAt" : "createdAt")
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
        <button
          className={styles.sortButton}
          type="button"
          onClick={() => handleSortApply("newest")}
          disabled={sort === "newest"}
        >
          Новое сверху
        </button>
        <button
          className={styles.sortButton}
          type="button"
          onClick={() => handleSortApply("oldest")}
          disabled={sort === "oldest"}
        >
          Старое сверху
        </button>
      </div>
      <label className={styles.checkbox}>
        <input type="checkbox" checked={showHidden} onChange={handleShowHiddenChange} />
        Show Hidden
      </label>
    </div>
  )
}
