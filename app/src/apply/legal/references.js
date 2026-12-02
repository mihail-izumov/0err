import current from './current-documents.json' with { type: 'json' }

export const currentDocumentRefs = current
export const archivePath = ({ kind, version, sha256 }) => `/legal/${kind}/${encodeURIComponent(version)}/${sha256}`
export const documentRefs = kinds => kinds.map(kind => ({ ...currentDocumentRefs[kind] }))
