import { THEMES } from '../lib/themes'
import { dateKey } from '../lib/dana-plan-utils'

// /dana-plan-v2 in the site register, on one fixed theme instead of the deal:
// Bone, so the plan reads the same every time it's opened mid-run.
export const T = THEMES.find((t) => t.bg === '#F2F2F2')

export const social = "font-['Social_Condensed','Haas_Grot_Disp',sans-serif]"
export const nichrome = "font-['Nichrome','Haas_Grot_Disp',sans-serif] font-normal"
export const ultra = "font-['Nichrome','Arial_Black',sans-serif] font-black"

// Hairline in the theme ink. 40 is the site's 25% card rule.
export const rule = (alpha = '40') => ({ borderColor: `${T.ink}${alpha}` })

// Outline chip, the /play chip pattern. Pressable when it's a button.
export const chip = `${social} inline-flex items-center gap-[6px] rounded-[4px] border border-current px-[8px] py-[3px] text-[14px] leading-[1.2] tabular-nums`
export const pressable = 'transition-[background-color,color,transform] duration-[140ms] ease-out active:scale-[0.97] motion-reduce:transition-none'

// The board for a plan day: Sundays open the crew board, other days my solo one.
// Boards are seeded by date, so the link always deals the same workout.
export function boardHref(date) {
  if (!date) return '/sunday-sesh'
  return `/sunday-sesh?m=${date.getDay() === 0 ? 'sunday' : 'weekday'}&d=${dateKey(date)}`
}

// **bold** and "- " bullets from the plan JSON, as HTML. Any mention of the
// Sunday sesh links to that day's board.
export function formatContentHtml(text, date) {
  if (!text) return ''
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/^- /gm, '• ')
    .replace(/jonschafer\.com\/sunday-sesh/g, `<a href="${boardHref(date).replace(/&/g, '&amp;')}" class="underline underline-offset-[3px]">$&</a>`)
    .replace(/\n/g, '<br/>')
}
