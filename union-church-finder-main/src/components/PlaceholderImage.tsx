import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface PlaceholderImageProps {
  icon?: LucideIcon;
  text?: string;
  className?: string;
  iconClassName?: string;
}

export const PlaceholderImage = ({ 
  icon: Icon, 
  text, 
  className,
  iconClassName 
}: PlaceholderImageProps) => {
  return (
    <div 
      className={cn(
        "flex flex-col items-center justify-center bg-gradient-to-br from-assistencia-blue/20 to-assistencia-turquesa/30",
        className
      )}
    >
      {Icon && (
        <Icon className={cn("w-12 h-12 text-assistencia-blue/40", iconClassName)} />
      )}
      {text && (
        <span className="mt-2 text-sm text-assistencia-blue/50">{text}</span>
      )}
    </div>
  );
};
