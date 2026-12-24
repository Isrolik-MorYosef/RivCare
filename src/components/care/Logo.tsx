/** Two currents side by side: both parents, one course. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5" dir="ltr">
      <svg viewBox="0 0 32 32" aria-hidden className="size-8">
        <rect width="32" height="32" rx="9" className="fill-brand-deep" />
        <g fill="none" strokeWidth="3" strokeLinecap="round">
          <path d="M8 13c4-5 7-5 9-1s4 4 7 0" className="stroke-white" />
          <path d="M8 21c4-5 7-5 9-1s4 4 7 0" className="stroke-brand-light" />
        </g>
      </svg>
      <span className="text-heading font-semibold tracking-tight">RivCare</span>
    </span>
  )
}
