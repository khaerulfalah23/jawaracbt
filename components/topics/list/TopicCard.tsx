import Image from "next/image";
import Link from "next/link";
import type { SVGProps } from "react";
import type { TopicListItem } from "@/types/topics";
import {
  Atom,
  BookOpen,
  Calculator,
  Dna,
  Edit,
  Eye,
  Globe,
  Scroll,
  TestTube,
  Trash2,
  TrendingUp,
} from "lucide-react";

const TOPIC_ICON_POOL = [
  { icon: Calculator, bg: "#C5E151" },
  { icon: Atom, bg: "#82D9D7" },
  { icon: TestTube, bg: "#FAAC7B" },
  { icon: Dna, bg: "#C5E151" },
  { icon: BookOpen, bg: "#FAAC7B" },
  { icon: CodeIcon, bg: "#82D9D7" },
  { icon: Scroll, bg: "#C5E151" },
  { icon: Globe, bg: "#FAAC7B" },
  { icon: TrendingUp, bg: "#82D9D7" },
];

type TopicCardProps = {
  topic: TopicListItem;
  onDelete: (topic: TopicListItem) => void;
  iconIndex: number;
};

export function TopicCard({ topic, onDelete, iconIndex }: TopicCardProps) {
  const iconEntry = TOPIC_ICON_POOL[iconIndex % TOPIC_ICON_POOL.length];
  const Icon = iconEntry.icon;
  const createdAtLabel = formatCreatedAt(topic.createdAt);

  return (
    <div className="bg-white border border-gray-200 rounded-[16px] p-4 hover:shadow-lg transition-all duration-300 hover:border-[#EF3F09]">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
          {topic.photoUrl ? (
            <Image
              src={topic.photoUrl}
              alt={topic.name}
              width={64}
              height={56}
              className="w-full h-full object-cover"
              unoptimized
            />
          ) : (
            <>
              <div
                className="w-full h-full absolute rounded-[22px]"
                style={{ backgroundColor: iconEntry.bg }}
              />
              <Icon className="w-6 h-6 relative z-10 text-[#0C1C3C]" />
            </>
          )}
        </div>

        <div className="flex-1">
          <h3 className="text-[#0F172A] text-lg font-bold mb-1">
            {topic.name}
          </h3>
          <p className="text-[#EF3F09] text-sm font-medium">{createdAtLabel}</p>
        </div>
      </div>

      <p className="text-gray-600 text-sm leading-relaxed mb-6 line-clamp-3">
        {topic.about || "No description available."}
      </p>

      <div className="flex items-center flex-wrap gap-2">
        <Link
          href={`/dashboard/schools/topics/${topic.id}/detail`}
          className="border border-[#DCDEDD] rounded-xl hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 flex-1"
        >
          <Eye className="w-4 h-4 text-[#0F172A]" />
          <span className="text-[#0F172A] text-sm font-medium">Details</span>
        </Link>

        <Link
          href={`/dashboard/schools/topics/${topic.id}/edit`}
          className="border border-[#DCDEDD] rounded-xl hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 flex-1"
        >
          <Edit className="w-4 h-4 text-[#0F172A]" />
          <span className="text-[#0F172A] text-sm font-medium">Edit</span>
        </Link>

        <button
          type="button"
          onClick={() => onDelete(topic)}
          className="cursor-pointer border border-[#DCDEDD] rounded-xl hover:border-red-300 focus:border-red-300 transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 hover:bg-red-50 flex-1"
        >
          <Trash2 className="w-4 h-4 text-red-600" />
          <span className="text-red-600 text-sm font-medium">Delete</span>
        </button>
      </div>
    </div>
  );
}

function CodeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M9 18L3 12L9 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 6L21 12L15 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatCreatedAt(value: string | null) {
  if (!value) return "Created: -";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Created: -";
  return `Created: ${date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })}`;
}
