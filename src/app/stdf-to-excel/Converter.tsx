'use client'

import { DropZone } from '@/components/converter/DropZone'
import { dropLabels } from '@/lib/labels-en'

export function Converter() {
  return <DropZone labels={dropLabels} />
}
