import { Search } from "lucide-react";

type TeachersSearchProps = {
  query: string;
  onChange: (value: string) => void;
};

export function TeachersSearch({ query, onChange }: TeachersSearchProps) {
  return (
    <div className="bg-white rounded-[20px] mb-6">
      <div className="flex items-center gap-3 p-4">
        <div className="flex-1 relative">
          <label htmlFor="teachers-search" className="sr-only">
            Search teachers
          </label>
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            id="teachers-search"
            className="w-full pl-12 pr-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 outline-none"
            placeholder="Search teachers by name, email, or subject..."
            value={query}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
