import type { ComponentType } from 'react'
import type { IconComponentProps } from './icons'

export interface FeatureCardProps {
  icon: ComponentType<IconComponentProps>
  title: string
  description: string
}

/**
 * Card for explaining one product benefit or savings lever.
 * Pass an icon component (not a raw path/image) so sizing and color stay consistent.
 */
export function FeatureCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <article className="flex h-full flex-col gap-gutter-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-card-pad shadow-sm transition-colors duration-state-change hover:border-light-outline">
      <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-light-secondary-container text-light-primary">
        <Icon size={20} />
      </span>
      <div className="flex flex-col gap-gutter-xs">
        <h3 className="font-title text-title-md text-light-on-surface">{title}</h3>
        <p className="font-body text-body-sm text-light-on-surface-variant">{description}</p>
      </div>
    </article>
  )
}
