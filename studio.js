'use strict'
;(() => {
  const $ = selector => document.querySelector(selector)
  const host = window.petHost
  const key = 'deskling.studio.v1'
  let saved = {}
  try { saved = JSON.parse(localStorage.getItem(key)) || {} } catch {}
  const labels = {
    zh:{
      calico:'三花猫', corgi:'柯基', lop:'垂耳兔',
      pikachu:'大侦探皮卡丘', lamb:'懒羊羊',
      volt:'十万伏特', flashes:'含闪光', stopVolt:'点击或按 Esc 停止',
      language:'English', size:'桌面尺寸', switch:'切换形象', live:'互动', front:'正面',
      side:'朝右', back:'背面', other:'朝左', pat:'摸摸头', turn:'转个圈', sleep:'睡一觉', wake:'叫醒它',
      diy:'造型工坊', heading:'用照片做一只桌宠', photos:'选几张宠物照片',
      photoHint:'推荐 3–6 张，带上正脸、侧身和背影。手头只有一张也能试。',
      prompt:'交给你常用的 AI', promptHint:'把照片和提示词一起发给能看图的 AI。它会给你一段描述外形的 JSON。',
      copy:'复制提示词', copied:'已复制，和照片一起发给 AI 吧', manual:'选中下面的提示词，手动复制给 AI。',
      try:'看看像不像', tryHint:'粘贴 AI 回复，转到侧面和背面检查花纹。满意后导出到桌面版。',
      import:'导入 JSON', save:'导出 JSON', example:'先试试垂耳小狗 Toast', browse:'选择文件', apply:'使用这个形象',
      hint:'左右轻扫额头，或按住桌宠拖动。', offline:'本地预览 · 无需上传照片到 Deskling',
      paste:'粘贴 JSON 或选择 .json 文件，最大 16 KiB。', replace:'导入会替换上一个自定义形象，请先导出留存。',
      invalid:'请检查配置。', imported:'已导入', temp:'仅本次有效，建议导出 JSON。', close:'关闭',
      backup:'请先导出当前形象，或直接替换。', custom:'自定义', bean:'小奶豆', fileError:'请选择不超过 16 KiB 的 UTF-8 .json 文件。'
    },
    en:{
      calico:'Calico cat', corgi:'Corgi', lop:'Lop rabbit',
      pikachu:'Detective Pikachu', lamb:'Lazy Goat',
      volt:'Thunderbolt', flashes:'Flashes', stopVolt:'Click or press Esc to stop',
      language:'简体中文', size:'Desktop size', switch:'Switch pet', live:'Live', front:'Front',
      side:'Face right', back:'Back', other:'Face left', pat:'Pet', turn:'Spin', sleep:'Sleep', wake:'Wake up',
      diy:'Pet studio', heading:'From photos to a pet', photos:'Pick a few photos',
      photoHint:'Try 3–6 views, including the face, side and back. A single photo works too.',
      prompt:'Ask your favorite AI', promptHint:'Send the prompt and photos to a vision assistant. It will describe your pet in JSON.',
      copy:'Copy prompt', copied:'Prompt copied. Send it with your photos.', manual:'Copy the selected text and send it to your assistant.',
      try:'Meet your pet', tryHint:'Paste the reply, check the markings from each angle and export for the desktop.',
      import:'Import JSON', save:'Export JSON', example:'Try Toast, the floppy-eared pup', browse:'Choose file', apply:'Use this pet',
      hint:'Stroke the forehead or drag your pet.', offline:'Local preview · Photos stay out of Deskling',
      paste:'Paste JSON or choose a .json file, up to 16 KiB.', replace:'This replaces your custom pet. Export the previous one first to keep it.',
      invalid:'Check the profile.', imported:'Imported', temp:'Session only. Export JSON to keep it.', close:'Close',
      backup:'Export the current pet first if you want to keep it.', custom:'Custom', bean:'Milk Bean', fileError:'Choose a UTF-8 .json file up to 16 KiB.'
    }
  }
  let lang = saved.lang === 'zh' || saved.lang === 'en' ? saved.lang : navigator.language.startsWith('zh') ? 'zh' : 'en'
  const t = key => labels[lang][key]
  const dialog = $('#editor'), field = $('#json'), picker = $('#character')
  let custom = null, current, player, asleep = false, toastTimer
  function message(text) {
    clearTimeout(toastTimer)
    $('#message').textContent = text
    $('#message').hidden = false
    toastTimer = setTimeout(() => { $('#message').hidden = true }, 3600)
  }
  function problem(text) {
    $('#problem').textContent = text
    $('#problem').hidden = false
  }
  function store() {
    try {
      localStorage.setItem(key, JSON.stringify({current, lang, custom}))
      return true
    } catch { return false }
  }
  function sleepLabel(value) {
    asleep = value
    $('#sleep span').textContent = t(value ? 'wake' : 'sleep')
  }
  const profiles = {miso:DesklingKit.miso, ...DesklingKit.cases}
  const models = {}
  try {
    if (!pet.name || typeof pet.model !== 'function' ||
        ![pet.head,pet.sleepyHead].every(a => Array.isArray(a) && a.length === 4 && a.every(Number.isFinite) && a[2]>0 && a[3]>0)) {
      throw Error('Check name, model, head and sleepyHead')
    }
    models.pet = pet
  } catch (e) { problem('pet.js · ' + e.message) }
  for (const [id, profile] of Object.entries(profiles)) {
    models[id] = DesklingProfile.create(profile)
  }
  // Only allocate the detailed meshes and paint canvases on first selection.
  const characters = { pikachu: createPikachu, lamb: createLamb }
  for (const id of Object.keys(characters)) models[id] = null
  function modelFor(id) {
    return models[id] ??= characters[id]()
  }
  if (saved.custom) {
    try {
      custom = DesklingProfile.parse(JSON.stringify(saved.custom))
      models.custom = DesklingProfile.create(custom)
    } catch { custom = null }
  }
  function displayNames() {
    const name = models.pet?.name === '小奶豆' ? t('bean') : models.pet?.name
    picker.replaceChildren()
    function displayName(id) {
      if (id === 'pet') return name
      return Object.hasOwn(characters, id) ? t(id) : models[id].name
    }
    for (const id of Object.keys(models)) {
      const label = displayName(id)
      const detail = Object.hasOwn(DesklingKit.cases, id) ? ' · ' + t(id) : ''
      picker.add(new Option(label + detail, id))
    }
    picker.value = current
    const selected = displayName(current)
    $('#pet-name').textContent = selected
    $('canvas').setAttribute('aria-label', selected)
    document.title = 'Deskling · ' + selected
    $('#save').hidden = current !== 'custom' && !Object.hasOwn(profiles, current)
    $('#volt').hidden = !!host || current !== 'pikachu'
    host?.setCharacter(current, name || '', custom?.name || '')
  }
  function translate() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
    for (const el of document.querySelectorAll('[data-label]')) el.textContent = t(el.dataset.label)
    $('#language').textContent = t('language')
    picker.setAttribute('aria-label',t('switch'))
    $('#cancel').setAttribute('aria-label',t('close'))
    sleepLabel(asleep)
    displayNames()
  }
  function select(id) {
    if (!Object.hasOwn(models, id)) return
    $('#problem').hidden = true
    current = id
    player.choose(modelFor(id))
    displayNames()
    return store()
  }
  function apply(text) {
    const cleaned = text.trim().replace(/^```(?:json)?\s*([\s\S]+?)\s*```$/i, '$1')
    const profile = DesklingProfile.parse(cleaned)
    const model = DesklingProfile.create(profile)
    custom = profile
    models.custom = model
    const persisted = select('custom')
    message(persisted ? t('imported') + ' · ' + profile.name : t('temp'))
    if (dialog.open) dialog.close()
    field.value = ''
  }
  function openEditor(manual, text) {
    $('#dialogTitle').textContent = t(manual ? 'copy' : 'import')
    $('#instructions').textContent = manual ? t('manual') : t('paste') + (custom ? ' '+t('replace') : '')
    $('#error').hidden = true
    $('#browse').hidden = $('#apply').hidden = field.readOnly = manual
    field.value = text
    dialog.showModal()
    field.focus()
    field.select()
  }
  function error(text) {
    $('#error').textContent = text
    $('#error').hidden = false
  }
  $('#copyPrompt').onclick = async () => {
    const text = DesklingKit.prompts[lang]
    try {
      await navigator.clipboard.writeText(text)
      message(t('copied'))
    } catch { openEditor(true, text) }
  }
  $('#open').onclick = () => openEditor(false, custom ? JSON.stringify(custom,null,2) : '')
  $('#cancel').onclick = () => dialog.close()
  $('#apply').onclick = () => {
    try { apply(field.value) } catch(e) { error(t('invalid')+' '+e.message) }
  }
  $('#browse').onclick = () => $('#file').click()
  $('#file').onchange = async event => {
    const file = event.currentTarget.files[0]
    event.currentTarget.value = ''
    if (!file) return
    try {
      if (!/\.json$/i.test(file.name) || !file.size || file.size > 16384) throw Error()
      field.value = new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
      $('#error').hidden = true
    } catch { error(t('fileError')) }
  }
  $('#example').onclick = () => {
    const text = JSON.stringify(DesklingKit.toast, null, 2)
    if (custom) openEditor(false,text)
    else apply(text)
  }
  $('#save').onclick = () => {
    const data = current === 'custom' ? custom : profiles[current]
    if (!data) return
    const a = document.createElement('a')
    a.download = 'my-pet.json'
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  $('#language').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; translate(); store() }
  picker.onchange = () => select(picker.value)
  current = Object.hasOwn(models,saved.current) ? saved.current : (models.pet ? 'pet' : 'miso')
  translate()
  try {
    player = createPlayer(modelFor(current), sleepLabel, problem)
    host?.onCharacter(select)
    host?.onImport(text => {
      try { apply(text) } catch (e) { message(t('invalid')+' '+e.message) }
    })
  } catch (e) { problem(e.message) }
})()
