import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface PillProps {
  children: React.ReactNode
  onRemove?: () => void
  onClick?: () => void
  className?: string
  variant?: "default" | "email" | "linkedin" | "sms"
  disabled?: boolean
}

export function Pill({ children, onRemove, onClick, className, variant = "default", disabled = false }: PillProps) {
  const variantStyles = {
    default: "bg-gray-50 text-gray-700 border-gray-200",
    email: "bg-blue-50 text-blue-700 border-blue-200",
    linkedin: "bg-blue-50 text-blue-700 border-blue-200", 
    sms: "bg-green-50 text-green-700 border-green-200"
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium shadow-sm transition-all duration-200",
        disabled 
          ? "opacity-50 cursor-not-allowed" 
          : "hover:shadow-md hover:scale-105",
        onClick && !disabled ? "cursor-pointer" : "",
        variantStyles[variant],
        className
      )}
    >
      <span className="truncate max-w-[120px]">{children}</span>
      {onRemove && !disabled && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="flex-shrink-0 ml-1 p-0.5 rounded-full hover:bg-red-100 hover:text-red-700 transition-colors focus:outline-none focus:ring-1 focus:ring-red-300"
          type="button"
          aria-label="Remove"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  )
} 