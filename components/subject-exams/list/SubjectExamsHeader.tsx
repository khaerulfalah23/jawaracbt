import { ArrowLeft, ClipboardList, Plus } from "lucide-react";

type SubjectExamsHeaderProps = {
  canManage: boolean;
  onBack: () => void;
  onCreate: () => void;
};

export function SubjectExamsHeader({
  canManage,
  onBack,
  onCreate,
}: SubjectExamsHeaderProps) {
  return (
    <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
      <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="w-16 h-16 sm:w-20 sm:h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden">
            <div className="w-full h-full absolute bg-[#82D9D7] rounded-[26px]" />
            <ClipboardList className="w-10 h-10 text-[#0C1C3C] relative z-10" />
          </div>
          <div>
            <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
              Final Subject Exams
            </h1>
            <p className="text-brand-dark text-base font-normal">
              Manage exams and assessments for this subject
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onBack}
            className="cursor-pointer px-4 py-3 border border-[#DCDEDD] rounded-[12px] font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center gap-2 justify-center"
          >
            <ArrowLeft className="w-4 h-4 text-[#0C1C3C]" />
            <span className="text-[#0C1C3C]">Back</span>
          </button>
          {canManage ? (
            <button
              type="button"
              onClick={onCreate}
              className="cursor-pointer px-4 py-3 bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 flex items-center gap-2 justify-center"
            >
              <Plus className="w-4 h-4" />
              Create New Exam
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
