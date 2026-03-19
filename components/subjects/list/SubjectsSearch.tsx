import { Search } from "lucide-react";

type SubjectsSearchProps = {
  query: string;
  onChange: (value: string) => void;
};

export function SubjectsSearch({ query, onChange }: SubjectsSearchProps) {
  return (
    <div className="bg-white rounded-[20px] mb-6">
      <div className="flex items-center gap-3 p-4">
        <div className="flex-1 relative">
          <label htmlFor="subjects-search" className="sr-only">
            Search subjects
          </label>
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            id="subjects-search"
            value={query}
            onChange={(event) => onChange(event.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 outline-none"
            placeholder="Search subjects by name, teacher, or topic..."
          />
        </div>
      </div>
    </div>
  );
}
