import type { FC } from 'react'
import { LevelBenefits } from './LevelBenefits'
import {
  ColorField,
  IconFields,
  IdentityFields,
  LevelFieldSection,
  LevelUpFields,
  TimeBoxedFields,
  XpAndFlagsFields,
} from './LevelFields.sections'
import type { LevelFieldsProps } from './LevelFields.types'

export type { LevelFieldsProps } from './LevelFields.types'

/** Top-level composition of every per-level field block. */
export const LevelFields: FC<LevelFieldsProps> = (props) => (
  <>
    <LevelFieldSection title='Identity'>
      <IdentityFields {...props} />
    </LevelFieldSection>
    <LevelFieldSection title='XP & flags'>
      <XpAndFlagsFields {...props} />
    </LevelFieldSection>
    {(props.levelType === 'named' || props.levelType === 'time_boxed') && (
      <LevelFieldSection title='Icons'>
        <IconFields {...props} />
      </LevelFieldSection>
    )}
    {props.levelType === 'time_boxed' && (
      <LevelFieldSection title='Time-boxed cadence'>
        <TimeBoxedFields {...props} />
      </LevelFieldSection>
    )}
    {props.flags.levelUpEnabled && (
      <LevelFieldSection title='Level-up banner'>
        <LevelUpFields {...props} />
      </LevelFieldSection>
    )}
    <LevelFieldSection title='Color'>
      <ColorField {...props} />
    </LevelFieldSection>
    {props.flags.benefitsEnabled && <LevelBenefits {...props} />}
  </>
)
