import { SelectField, TextField } from "@/components/ui";
import { LANGUAGE_OPTIONS } from "@/features/room/rooms.config";

type ExploreFiltersProps = {
  search: string;
  language: string;
  onSearch: (search: string) => void;
  onLanguage: (language: string) => void;
};

const ALL_LANGUAGES = [
  { value: "", label: "All languages" },
  ...LANGUAGE_OPTIONS,
];

export function ExploreFilters(props: ExploreFiltersProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
      <TextField
        label="Search"
        type="search"
        placeholder="Room name or description"
        value={props.search}
        onChange={(event) => props.onSearch(event.target.value)}
      />
      <SelectField
        label="Language"
        options={ALL_LANGUAGES}
        value={props.language}
        onChange={(event) => props.onLanguage(event.target.value)}
      />
    </div>
  );
}
