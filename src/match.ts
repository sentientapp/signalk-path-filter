const REGEX_META = /[.*+?^${}()|[\]\\]/g

function escapeLiteral (s: string): string {
  return s.replace(REGEX_META, '\\$&')
}

function translateSegment (seg: string): string {
  if (seg === '*') return '[^.]+'
  if (seg === '**') return '[^.]+(?:\\.[^.]+)*'
  return escapeLiteral(seg)
}

export interface CompilableEntry {
  path: string
  wildcard?: boolean
}

export function compile (entry: CompilableEntry): RegExp {
  const segments = entry.path.split('.')
  const isGlob = segments.some(s => s === '*' || s === '**')
  if (isGlob) {
    return new RegExp('^' + segments.map(translateSegment).join('\\.') + '$')
  }
  if (entry.wildcard) {
    return new RegExp('^' + escapeLiteral(entry.path))
  }
  return new RegExp('^' + escapeLiteral(entry.path) + '$')
}
