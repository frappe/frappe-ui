export type Destination =
  | 'personal'
  | 'shared'
  | 'recent'
  | 'starred'
  | 'trash'
  | 'folder'

export interface ParentContext {
  destination: Destination
  searching: boolean
}
