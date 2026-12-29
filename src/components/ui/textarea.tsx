import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "block min-h-28 w-full min-w-0 border-3 border-black bg-white px-4 text-lg placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 py-3",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
