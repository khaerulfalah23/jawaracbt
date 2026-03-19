type SubjectsHeaderProps = {
  title?: string;
  description?: string;
};

export function SubjectsHeader({ title, description }: SubjectsHeaderProps) {
  return (
    <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6">
      <div className="pl-2 pr-2">
        <div>
          <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
            {title ?? "Subject Management"}
          </h1>
          <p className="text-brand-dark text-base font-normal">
            {description ??
              "Manage academic subjects, assign teachers, and organize curriculum across your institution"}
          </p>
        </div>
      </div>
    </div>
  );
}
