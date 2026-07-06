import type { SelectOption, TemplateFormData } from '@/backoffice/components/pages/lotteries/templateFormHelpers'

export type TemplateFormFieldUpdater = <K extends keyof TemplateFormData>(key: K, value: TemplateFormData[K]) => void

export type TemplateFormOption = SelectOption
