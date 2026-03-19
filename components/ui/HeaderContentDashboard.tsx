"use client";

type HeaderContentDashboardProps = {
  title: string;
  description: string;
};

export default function HeaderContentDashboard({
  title,
  description,
}: HeaderContentDashboardProps) {
  return (
    <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6">
      <div className="pl-2 pr-2">
        <div>
          <h1 className="text-[#0F172A] text-3xl font-extrabold mb-2">
            {title}
          </h1>
          <p className="text-[#0F172A] text-base font-normal">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
