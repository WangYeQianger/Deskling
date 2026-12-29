'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
const {parse,create} = vm.runInNewContext(read('profile.js') + '\nDesklingProfile')
const miso = JSON.parse(read('examples/miso.json'))
const toast = JSON.parse(read('examples/toast.json'))
const profile = changes => JSON.stringify({...miso,...changes})

test('example profiles can round trip, preserving names and asymmetric markings', () => {
  const cases = ['calico','corgi','lop'].map(id=>JSON.parse(read('examples/'+id+'.json')))
  for (const example of [miso,toast,...cases]) {
    const normalized = parse(JSON.stringify(example))
    assert.deepEqual(JSON.parse(JSON.stringify(normalized)),example)
    const pet = create(normalized)
    assert.equal(pet.name,example.name)
    assert.equal(typeof pet.model,'function')
    for (const hit of [pet.head,pet.sleepyHead]) {
      assert.equal(hit.length,4)
      assert.ok(hit[2]>23 && hit[3]>0)
    }
  }
  const normalized = parse(profile({name:'   小 猫 🐾 ',fur:'#bf610a'}))
  assert.equal(normalized.name,'小 猫 🐾')
  assert.equal(normalized.fur,'#BF610A')
  assert.equal(parse(profile({name:'{} "spot": 兔'})).name,'{} "spot": 兔')
})

test('reject non-JSON, unknown, missing and duplicated fields before creating a model', () => {
  for (const value of [null, {}, 'const pet = {}', '[]', 'null', '{', 'false',
    profile({model:'throw Error()'}), profile({name:undefined}), profile({ears:['long']}),
    profile({tail:'docked'}),profile({build:'small'}),profile({fur:'#abc'}),profile({eyes:0}),
    profile({nose:null}),profile({muzzle:4}),profile({chest:'#00000000'}),
    '{"__proto__":{},'+profile().slice(1)]) {
    assert.throws(()=>parse(value))
  }
  assert.throws(()=>parse('{"name":"X",'+profile().slice(1)),/Duplicate field/)
  assert.throws(()=>parse(profile().replace('"leftEar"', '"leftEar","spo\\u0074":"rightPaw"')),/Duplicate field/)
  assert.throws(()=>create({...toast,eyes:'pink'}),/eyes/)
})

test('apply byte limit to the UTF-8 input, name limit to Unicode code points', () => {
  const valid = profile({name:'🐇'.repeat(24)})
  const padded = valid.padEnd(valid.length + 16384 - Buffer.byteLength(valid))
  assert.equal(Buffer.byteLength(padded),16384)
  assert.equal(parse(padded).name,'🐇'.repeat(24))
  assert.throws(()=>parse(padded+' '),/16 KiB/)
  for (const name of ['','  ','\n','M\tM','\u0000','A\u202EB','\u2066B','🐇'.repeat(25)]) {
    assert.throws(()=>parse(profile({name})),/name/)
  }
})

test('marking slots are bounded, unique and require compatible body parts', () => {
  const mark = {spot:'leftPaw',color:'#0B0B0B'}
  for (const marks of [null, {}, [mark,mark], [null], [{}], [{...mark,other:4}],
    [{...mark,color:[] }],[{...mark,spot:'leftCheek'}], Array(10).fill(mark)]) {
    assert.throws(()=>parse(profile({marks})),/marks/)
  }
  assert.throws(()=>parse(profile({tail:'none'})),/tailTip/)
  assert.equal(parse(profile({tail:'none',marks:[]})).marks.length,0)
})

const rest = {held:0,happy:0,step:0,squash:0,blink:0,sleep:0,breath:0,lookX:0,lookY:0}
function pose(pet,changes) {
  const parts = []
  function part(color,position,radii,opts={}) {
    parts.push({color,position,radii,opts})
    assert.match(color,/^#[a-f0-9]{6}$/i)
    assert.ok(position.every(Number.isFinite))
    assert.ok(radii.every(n=>Number.isFinite(n)&&n>0))
  }
  const group = at => (color,local,radii,opts) => part(color,local.map((x,i)=>x+at[i]),radii,opts)
  pet.model({part,group},{...rest,...changes})
  return parts
}

test('every body combination emits finite 3D shapes in all interaction poses', () => {
  const meshes = new Set()
  for (const ears of ['pointed','round','long','floppy','tufted','corgi','lop']) {
    for (const tail of ['none','long','curled','puff']) {
      for (const build of ['slim','round','plump']) {
        for (const muzzle of ['short','long']) {
          const pet = create({...miso,ears,tail,build,muzzle,marks:[]})
          for (const state of [{},{sleep:1,breath:1,blink:1},{held:1,step:-1},{happy:1,blink:1},
            {lookX:-1,lookY:1},{squash:1},{blink:.7,sleep:.7,breath:.4}]) {
            for (const part of pose(pet,state)) if (part.opts.geometry) meshes.add(part.opts.geometry)
          }
        }
      }
    }
  }
  assert.equal(meshes.size,2)
  for (const mesh of meshes) {
    assert.ok(mesh.cols*(mesh.rows+1)<=65535)
    for (let y=0;y<=mesh.rows;y++) {
      for (let x=0;x<mesh.cols;x++) {
        assert.ok(mesh.point(2*Math.PI*x/mesh.cols,y/mesh.rows).every(Number.isFinite))
      }
    }
  }
})

test('left and right follow the unmirrored front view, including during sleep', () => {
  const pet = create({...miso,marks:[
    {spot:'leftEar',color:'#ABCDEF'},{spot:'rightPaw',color:'#123456'}
  ]})
  for (const state of [{},{sleep:1,blink:1},{held:1}]) {
    const parts = pose(pet,state)
    assert.ok(parts.find(x=>x.color==='#ABCDEF').position[0]<0)
    assert.ok(parts.find(x=>x.color==='#123456').position[0]>0)
  }
})
