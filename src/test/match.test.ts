import { test } from 'node:test'
import * as assert from 'node:assert/strict'
import { compile } from '../match'

test('exact mode matches the exact path', () => {
  const re = compile({ path: 'electrical.switches.bank.0.state' })
  assert.equal(re.test('electrical.switches.bank.0.state'), true)
})

test('exact mode rejects a subpath', () => {
  const re = compile({ path: 'electrical.switches' })
  assert.equal(re.test('electrical.switches.bank.0.state'), false)
})

test('exact mode rejects a parent path', () => {
  const re = compile({ path: 'electrical.switches.bank.0.state' })
  assert.equal(re.test('electrical.switches'), false)
})

test('exact mode rejects same-prefix-different-segment', () => {
  const re = compile({ path: 'electrical.switches' })
  assert.equal(re.test('electrical.switchesXYZ'), false)
})

test('prefix mode matches the exact path', () => {
  const re = compile({ path: 'electrical.switches', wildcard: true })
  assert.equal(re.test('electrical.switches'), true)
})

test('prefix mode matches any subpath', () => {
  const re = compile({ path: 'electrical.switches', wildcard: true })
  assert.equal(re.test('electrical.switches.bank.0.state'), true)
})

test('prefix mode preserves startsWith compat (matches same-prefix-different-segment)', () => {
  // The original implementation used String.startsWith; preserve that.
  const re = compile({ path: 'electrical.switches', wildcard: true })
  assert.equal(re.test('electrical.switchesXYZ'), true)
})

test('prefix mode rejects an unrelated path', () => {
  const re = compile({ path: 'electrical.switches', wildcard: true })
  assert.equal(re.test('environment.depth'), false)
})

test('single * matches exactly one segment', () => {
  const re = compile({ path: 'electrical.switches.bank.*.*.order' })
  assert.equal(re.test('electrical.switches.bank.0.foo.order'), true)
  assert.equal(re.test('electrical.switches.bank.0.order'), false)
  assert.equal(re.test('electrical.switches.bank.0.foo.bar.order'), false)
})

test('* alone matches any single-segment path', () => {
  const re = compile({ path: '*' })
  assert.equal(re.test('order'), true)
  assert.equal(re.test('a.b'), false)
})

test('** matches one or more segments (rejects zero)', () => {
  const re = compile({ path: 'electrical.switches.bank.**.order' })
  assert.equal(re.test('electrical.switches.bank.0.order'), true)
  assert.equal(re.test('electrical.switches.bank.0.foo.order'), true)
  assert.equal(re.test('electrical.switches.bank.order'), false) // zero segments rejected
})

test('** at start of pattern', () => {
  const re = compile({ path: '**.order' })
  assert.equal(re.test('foo.order'), true)
  assert.equal(re.test('a.b.order'), true)
  assert.equal(re.test('order'), false) // zero segments rejected
})

test('** at end of pattern', () => {
  const re = compile({ path: 'a.**' })
  assert.equal(re.test('a.x'), true)
  assert.equal(re.test('a.x.y'), true)
  assert.equal(re.test('a'), false) // zero segments rejected
})

test('** as the entire pattern matches any path of one or more segments', () => {
  const re = compile({ path: '**' })
  assert.equal(re.test('order'), true)
  assert.equal(re.test('a.b.c'), true)
})

test('mixed * and ** in one pattern', () => {
  const re = compile({ path: 'a.*.b.**.c' })
  assert.equal(re.test('a.x.b.y.c'), true)
  assert.equal(re.test('a.x.b.y.z.c'), true)
  assert.equal(re.test('a.x.b.c'), false) // ** rejects zero between b and c
  assert.equal(re.test('a.b.y.c'), false) // * requires exactly one segment between a and b
})

test('wildcard: true is ignored when path contains *', () => {
  const re = compile({ path: 'a.*', wildcard: true })
  assert.equal(re.test('a.foo'), true)
  assert.equal(re.test('a.foo.bar'), false) // would be true if prefix mode won
})

test('* at start of pattern', () => {
  const re = compile({ path: '*.order' })
  assert.equal(re.test('foo.order'), true)
  assert.equal(re.test('a.b.order'), false) // * is exactly one segment
  assert.equal(re.test('order'), false) // * requires a segment
})

test('empty path with wildcard:true matches every path (preserves original startsWith quirk)', () => {
  const re = compile({ path: '', wildcard: true })
  assert.equal(re.test('electrical.switches.bank.0.state'), true)
  assert.equal(re.test('order'), true)
})

test('empty path with wildcard:false matches nothing', () => {
  const re = compile({ path: '' })
  assert.equal(re.test('electrical.switches'), false)
  assert.equal(re.test('order'), false)
})

test('regex metacharacters in literal segments are escaped', () => {
  // `+` is a regex metacharacter. Without escaping, `foo+bar` would
  // match `fobar`, `foobar`, `fooobar`, etc.
  const re = compile({ path: 'foo+bar.*' })
  assert.equal(re.test('foo+bar.x'), true)
  assert.equal(re.test('fooobar.x'), false)
})
