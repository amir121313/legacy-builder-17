import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", className = "", ...rest },
  ref,
) {
  const klass = variant === "ghost" ? "btn-ghost" : "btn-primary";
  return <button ref={ref} className={`${klass} ${className}`} {...rest} />;
});
