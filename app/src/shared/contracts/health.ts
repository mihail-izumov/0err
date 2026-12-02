import { z } from 'zod'

export const LiveHealthSchema = z.object({
  status: z.literal('live'),
})

export const ReadyHealthSchema = z.object({
  status: z.literal('ready'),
})

export type LiveHealth = z.infer<typeof LiveHealthSchema>
export type ReadyHealth = z.infer<typeof ReadyHealthSchema>
