import type { ComponentType, SVGProps } from 'react'
import bootstrapIconsUrl from 'bootstrap-icons/bootstrap-icons.svg?url'

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string
  name?: never
}

export type IconComponent = ComponentType<IconProps>

function bootstrapIcon(symbol: string): IconComponent {
  return function BootstrapIcon({ size = 24, ...props }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
        {...props}
      >
        <use href={`${bootstrapIconsUrl}#${symbol}`} />
      </svg>
    )
  }
}

export const AlertTriangle = bootstrapIcon('exclamation-triangle')
export const ArrowLeft = bootstrapIcon('arrow-left')
export const ArrowRight = bootstrapIcon('arrow-right')
export const Award = bootstrapIcon('award')
export const Attachment = bootstrapIcon('paperclip')
export const BarChart = bootstrapIcon('bar-chart')
export const BadgeCheck = bootstrapIcon('patch-check')
export const BriefcaseBusiness = bootstrapIcon('briefcase')
export const Check = bootstrapIcon('check-lg')
export const CheckCircle2 = bootstrapIcon('check-circle')
export const ChatFilled = bootstrapIcon('chat-left-text')
export const ChevronDown = bootstrapIcon('chevron-down')
export const ChevronLeft = bootstrapIcon('chevron-left')
export const ChevronRight = bootstrapIcon('chevron-right')
export const CornerDownLeft = bootstrapIcon('arrow-return-left')
export const ClipboardCheck = bootstrapIcon('clipboard-check')
export const Copy = bootstrapIcon('copy')
export const Download = bootstrapIcon('download')
export const ExternalLink = bootstrapIcon('box-arrow-up-right')
export const Eye = bootstrapIcon('eye')
export const EyeOff = bootstrapIcon('eye-slash')
export const FileCheck2 = bootstrapIcon('file-earmark-check')
export const FileText = bootstrapIcon('file-text')
export const Globe2 = bootstrapIcon('globe')
export const KeyRound = bootstrapIcon('key')
export const Layers3 = bootstrapIcon('layers')
export const Info = bootstrapIcon('info-circle')
export const LayoutDashboard = bootstrapIcon('grid')
export const LoaderCircle = bootstrapIcon('arrow-repeat')
export const LayoutLeftFilled = bootstrapIcon('layout-sidebar')
export const LockKeyhole = bootstrapIcon('lock')
export const LogOut = bootstrapIcon('box-arrow-right')
export const Menu = bootstrapIcon('list')
export const MenuAlt = bootstrapIcon('layout-sidebar')
export const MoonStars = bootstrapIcon('moon-stars')
export const Pencil = bootstrapIcon('pencil')
export const Plus = bootstrapIcon('plus-lg')
export const Printer = bootstrapIcon('printer')
export const RefreshCw = bootstrapIcon('arrow-clockwise')
export const RefreshFilled = bootstrapIcon('arrow-clockwise')
export const RotateCcw = bootstrapIcon('clock-history')
export const Save = bootstrapIcon('floppy')
export const Search = bootstrapIcon('search')
export const Send = bootstrapIcon('send')
export const Settings = bootstrapIcon('gear')
export const ShieldCheck = bootstrapIcon('shield-check')
export const Sketching = bootstrapIcon('pencil')
export const Sparkles = bootstrapIcon('stars')
export const Sun = bootstrapIcon('sun')
export const Target = bootstrapIcon('bullseye')
export const Trash2 = bootstrapIcon('trash')
export const Upload = bootstrapIcon('upload')
export const UploadCloud = bootstrapIcon('cloud-upload')
export const UserRound = bootstrapIcon('person')
export const X = bootstrapIcon('x-lg')

export const DashboardFilled = bootstrapIcon('grid')
export const SkillsFilled = bootstrapIcon('lightbulb')
export const EvidenceFilled = bootstrapIcon('file-text')
export const AssessmentsFilled = bootstrapIcon('clipboard-check')
export const PassportFilled = bootstrapIcon('patch-check')
export const SettingsFilled = bootstrapIcon('gear')
export const SidebarLayoutFilled = bootstrapIcon('layout-sidebar')
export const MoreFilled = bootstrapIcon('three-dots')
export const SparklesFilled = bootstrapIcon('stars')
