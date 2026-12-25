import { cn } from "@/lib/utils";
import { BRAND } from "@/config/site";

export function SectionHeader({
  eyebrow,
  title,
  highlight,
  description,
  align = "left",
  className,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl",
        className
      )}
    >
      <p className="cyber-label">{eyebrow}</p>
      <h2 className="type-h2 mt-2.5 font-display font-bold uppercase tracking-wide text-white">
        {title}{" "}
        {highlight && (
          <span
            className={cn(
              "gradient-text",
              highlight === BRAND.name && "normal-case tracking-[0.03em]"
            )}
          >
            {highlight}
          </span>
        )}
      </h2>
      {description && (
        <p className="type-lead mt-3 text-steel-300">
          {description}
        </p>
      )}
    </div>
  );
}
