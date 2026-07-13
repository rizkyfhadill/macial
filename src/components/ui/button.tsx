import * as React from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45 active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary: "bg-brand-500 text-white shadow-[0_5px_14px_-7px_rgba(0,166,158,0.8)] hover:-translate-y-px hover:bg-brand-600 hover:shadow-glow",
        secondary: "border border-gray-200 bg-white text-ink shadow-sm hover:-translate-y-px hover:border-gray-300 hover:bg-gray-50 hover:shadow-soft",
        ghost: "text-ink-soft hover:bg-gray-100 hover:text-ink",
        outline: "border border-brand-500 text-brand-700 hover:-translate-y-px hover:bg-brand-50",
        dark: "bg-ink text-white shadow-sm hover:-translate-y-px hover:bg-gray-800 hover:shadow-card",
        gradient: "bg-gradient-to-r from-brand-500 to-brand-400 text-white shadow-[0_5px_14px_-7px_rgba(0,166,158,0.8)] hover:-translate-y-px hover:shadow-glow",
      },
      size: {
        sm: "h-9 px-3 text-xs",
        md: "h-10 px-4",
        lg: "h-12 px-5 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
