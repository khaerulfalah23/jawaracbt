export default function CardSkeleton() {
  return (
    <div className="bg-white border border-gray-200 rounded-[16px] p-4 animate-pulse">
      <div className="mb-4 flex justify-center">
        <div className="w-[100px] h-[100px] rounded-full bg-gray-200" />
      </div>
      <div className="mb-4 space-y-2">
        <div className="h-4 w-3/5 rounded-full bg-gray-200" />
        <div className="h-3 w-4/5 rounded-full bg-gray-200" />
        <div className="h-3 w-2/3 rounded-full bg-gray-200" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-9 flex-1 rounded-xl bg-gray-200" />
        <div className="h-9 flex-1 rounded-xl bg-gray-200" />
      </div>
    </div>
  );
}
