'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const vm = require('node:vm')
const root = path.resolve(__dirname,'..')
const read = file => fs.readFileSync(path.join(root,file),'utf8')
const {parse} = vm.runInNewContext(read('profile.js')+'\nDesklingProfile')
const kit = vm.runInNewContext(read('kit.js')+'\nDesklingKit')
const docs = ['README.md','README.zh-CN.md','AGENTS.md','CONTRIBUTING.md','docs/photos.md','docs/photos.zh-CN.md','docs/coco.md']

test('both copyable prompts and the worked examples contain importable profiles', () => {
  for (const prompt of Object.values(kit.prompts)) {
    const sample = prompt.split('\n').find(line => line.startsWith('{'))
    assert.ok(parse(sample).name)
    for (const field of ['leftPaw','tailTip','rightEye','muzzle','ears','floppy','tufted','corgi','lop','leftCrown','rightCrown','rump']) assert.ok(prompt.includes(field))
  }
  for (const doc of docs.filter(file=>file.startsWith('docs/'))) {
    const sample = read(doc).match(/```json\r?\n([\s\S]*?)\r?\n```/)
    assert.ok(sample, doc)
    assert.ok(parse(sample[1]).name)
  }
})

test('local documentation links and all file preview scripts resolve', () => {
  for (const file of [...docs,'docs/cases.md','docs/start.md','CHANGELOG.md']) {
    for (const [,href] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      const target = href.split('#')[0]
      if (!target || target.startsWith('https://')) continue
      assert.ok(fs.existsSync(path.resolve(root,path.dirname(file),target)), file+' → '+target)
    }
  }
  for (const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)) {
    new vm.Script(read(file), {filename:file})
  }
})

test('both guides and the AI entry point link to matching macOS and Windows previews', () => {
  const {version} = JSON.parse(read('package.json'))
  const base = 'https://github.com/WangYeQianger/Deskling/releases/download/v'+version+'/'
  for (const doc of ['README.md','README.zh-CN.md','docs/start.md']) {
    const guide = read(doc)
    for (const platform of ['windows','macos']) {
      for (const arch of ['x64','arm64']) {
        const asset = base+'Deskling-'+version+'-'+platform+'-'+arch+'.zip'
        assert.ok(guide.includes('('+asset+')'), doc+' missing '+asset)
      }
    }
    for (const entry of ['Deskling.exe','Deskling.app','resources/app/index.html',
                         'Contents/Resources/app/index.html','npm ci','npm start']) {
      assert.ok(guide.includes(entry),doc+' missing '+entry)
    }
  }
  assert.ok(read('docs/start.md').includes('('+base+'SHA256SUMS.txt)'))
  assert.ok(read('docs/start.md').includes('('+base+'SHA256SUMS-macos.txt)'))
})

test('default code model loads and produces finite shapes while asleep or held', () => {
  const pet = vm.runInNewContext(read('pet.js')+'\npet')
  assert.ok(pet.name)
  for (const box of [pet.head,pet.sleepyHead]) {
    assert.equal(box.length,4)
    assert.ok(box.every(Number.isFinite) && box[2]>0 && box[3]>0)
  }
  let count = 0
  function part(color,center,radii) {
    count++
    assert.match(color,/^#[0-9a-f]{6}$/i)
    assert.ok(center.every(Number.isFinite))
    assert.ok(radii.every(r=>r>0 && Number.isFinite(r)))
  }
  function surface(color,p,r) {
    part(color,p,r)
    return (c,x,y,radii) => part(c,[x,y,0],radii)
  }
  function group(origin) {
    assert.ok(origin.every(Number.isFinite))
    const draw = (color,p,r)=>part(color,p,r)
    draw.project = p => p
    return draw
  }
  for (const s of [0,.5,1]) {
    const before = count
    pet.model({part,surface,group}, {sleep:s, held:1-s, step:-1, happy:s, breath:s, blink:s,
      lookX:1, lookY:0, squash:0, yaw:0, pitch:0, tilt:0, up:0})
    assert.ok(count>before)
  }
})
