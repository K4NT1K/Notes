import { useState } from "react"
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
    <div className="mb-[20px] rounded-[7px] border border-[#e1e1e1] bg-white p-[18px]">
      <p className="mt-0 mr-0 mb-[14px] ml-0 text-[12px] font-bold tracking-[1px] text-[#666] uppercase">Filters</p>
      <div className="flex flex-wrap gap-[6px]">
        <input
          className="mb-[14px] box-border w-full rounded-[5px] border border-[#ddd] bg-white px-[10px] py-[8px] focus:border-black focus:[outline:none]"
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={handleSearchChange}
        />
      </div>
      <div className="mb-[14px] flex flex-wrap items-center justify-between gap-[10px]">
        <label className="flex items-center gap-[6px] text-[13px] text-[#666]">
          <input type="checkbox" checked={showHidden} onChange={handleShowHiddenChange} />
          Show hidden
        </label>
        <label className="flex items-center gap-[6px] text-[13px] text-[#666]">
          <select className="rounded-[5px] border border-[#ddd] bg-white px-[6px] py-[4px] text-[#333]" value={sort} onChange={handleSortChange}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-[6px]">
        {allTags.map((tag) => (
          <label
            key={tag}
            className={`flex cursor-pointer items-center gap-[6px] rounded-[16px] border px-[10px] py-[2px] text-[12px] [overflow-wrap:anywhere] hover:bg-[#f5f5f5] focus-within:outline-offset-[2px] ${selectedTags.includes(tag) ? "border-[#666] bg-[#ededed] text-[#222]" : "border-[#ddd] text-[#666]"}`}
          >
            <input
              className="absolute h-[1px] w-[1px] opacity-0"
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
