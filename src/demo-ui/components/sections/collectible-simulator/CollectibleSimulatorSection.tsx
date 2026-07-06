/**
 * CollectibleSimulatorSection
 *
 * Right-panel controls for the card-pack system.
 * Renders one "+1" button per pack type, driven by PACK_DEFINITIONS.
 */

import {
  PACK_DEFINITIONS,
  useCardPackActions,
  useCardPackData,
  type PackType,
} from '@/app/stores/cards/useCardPackStore'
import { Button } from '@/demo-ui/components/ui/Button'
import { StatusRow } from '@/demo-ui/components/ui/feedback/StatusTable'
import { Section } from '@/demo-ui/components/sections/Section'
import { TownEventControls } from './TownEventControls'

const PACK_TYPES = Object.keys(PACK_DEFINITIONS) as PackType[]

function getPackDisplayName(packType: string | undefined): string {
  if (packType === undefined) return 'None'
  const definitions = PACK_DEFINITIONS as Partial<Record<string, (typeof PACK_DEFINITIONS)[PackType]>>
  return definitions[packType]?.displayName ?? 'Unknown pack'
}

/**
 * Renders the Collectible Simulator Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CollectibleSimulatorSection: React.FC = () => {
  const { isOpen, queue, activePack } = useCardPackData()
  const { addPack, addAndOpenPack, openNextPack } = useCardPackActions()
  const activePackName = getPackDisplayName(activePack?.packType)

  return (
    <Section title='Collectibles' defaultOpen data-testid='collectible-simulator-section'>
      <div className='space-y-4'>
        <div aria-label='Collectible pack status' className='space-y-1' role='status'>
          <StatusRow label='Queued Packs' value={queue.length} />
          <StatusRow label='Active Pack' value={activePackName} />
        </div>

        <Button
          data-testid='collectible-open-next-pack'
          disabled={queue.length === 0 || isOpen}
          onClick={openNextPack}
          size='sm'
          variant='primary'
          className='w-full'
        >
          Open Next Pack
        </Button>

        <div aria-label='Collectible pack quick actions' className='space-y-2' role='group'>
          <p className='mb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-tertiary)]'>Card Packs</p>
          {PACK_TYPES.map((type) => {
            const def = PACK_DEFINITIONS[type]
            const queuedCount = queue.filter((pack) => pack.packType === type).length
            return (
              <div className='grid grid-cols-[minmax(0,1fr)_auto] gap-2' key={type}>
                <Button
                  ariaLabel={`Queue one ${def.displayName}`}
                  data-testid={`collectible-add-pack-${type}`}
                  variant='secondary'
                  size='sm'
                  onClick={() => {
                    addPack(type)
                  }}
                  className='w-full justify-start gap-2'
                >
                  <img
                    src={def.image}
                    alt=''
                    aria-hidden='true'
                    className='h-5 w-auto object-contain'
                    data-testid={`collectible-pack-image-${type}`}
                    draggable={false}
                  />
                  <span className='min-w-0 flex-1 truncate text-start'>+1 {def.displayName}</span>
                  <span className='text-[10px] text-text-tertiary' data-testid={`collectible-pack-count-${type}`}>
                    {queuedCount}
                  </span>
                </Button>
                <Button
                  ariaLabel={`${isOpen ? 'Queue' : 'Open'} ${def.displayName}`}
                  data-testid={`collectible-open-pack-${type}`}
                  onClick={() => {
                    addAndOpenPack(type)
                  }}
                  size='sm'
                  variant='primary'
                >
                  {isOpen ? 'Queue' : 'Open'}
                </Button>
              </div>
            )
          })}
        </div>

        <TownEventControls />
      </div>
    </Section>
  )
}
