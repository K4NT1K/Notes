interface Props {
  search: string
  onSearchChange: (search: string) => void
  showHidden: boolean
  onShowHiddenChange: (showHidden: boolean) => void
  sort: "newest" | "oldest"
  onSortChange: (sort: "newest" | "oldest") => void
  allTags: string[]
  selectedTags: string[]
  onTagsChange: (tags: string[]) => void
}

export default function NoteFilterForm({
  search,
  onSearchChange,
  showHidden,
  onShowHiddenChange,
  sort,
  onSortChange,
  onTagsChange,
  selectedTags,
  allTags,
}: Props) {
  const handleTagChange = (tag: string, checked: boolean) => {
    const next = checked ? [...selectedTags, tag] : selectedTags.filter((t) => t !== tag)
    onTagsChange(next)
  }

  return (
    <div className="mb-5 rounded-[7px] border border-[#e1e1e1] bg-white p-4.5">
      <p className="mt-0 mr-0 mb-3.5 ml-0 text-[12px] font-bold tracking-[1px] text-[#666] uppercase">Filters</p>
      <div className="flex flex-wrap gap-1.5">
        <input
          className="mb-3.5 box-border w-full rounded-[5px] border bg-white px-2.5 py-2 focus:border-black focus:outline-none"
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <label className="flex items-center gap-1.5 text-[13px] text-[#666]">
          <input type="checkbox" checked={showHidden} onChange={(e) => onShowHiddenChange(e.target.checked)} />
          Show hidden
        </label>
        <label className="flex items-center gap-1.5 text-[13px] text-[#666]">
          <select
            className="rounded-[5px] border border-[#ddd] bg-white px-1.5 py-1 text-[#333]"
            value={sort}
            onChange={(e) => onSortChange(e.target.value === "oldest" ? "oldest" : "newest")}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {allTags.map((tag) => (
          <label
            key={tag}
            className={`flex cursor-pointer items-center gap-1.5 rounded-2xl border px-2.5 py-0.5 text-[12px] wrap-anywhere hover:bg-[#f5f5f5] focus-within:outline-offset-2 ${selectedTags.includes(tag) ? "border-[#666] bg-[#ededed] text-[#222]" : "border-[#ddd] text-[#666]"}`}
          >
            <input
              className="absolute h-px w-px opacity-0"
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
