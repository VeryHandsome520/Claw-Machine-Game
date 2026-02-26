// ===== Audio & Settings =====
const audioSettings = {
  musicVolume: 50,
  sfxVolume: 70,
  ...JSON.parse(localStorage.getItem('clawAudioSettings') || '{}'),
}

const saveAudioSettings = () => {
  localStorage.setItem('clawAudioSettings', JSON.stringify({
    musicVolume: audioSettings.musicVolume,
    sfxVolume: audioSettings.sfxVolume,
  }))
}

// BGM
const bgmTracks = ['Claw Crane Café.mp3', 'Claw Crane Café 2.mp3']
const bgm = new Audio()
bgm.loop = true
bgm.volume = audioSettings.musicVolume / 100

let bgmStarted = false
const startBGM = () => {
  if (bgmStarted) return
  bgmStarted = true
  // Only play if volume > 0
  if (audioSettings.musicVolume > 0) {
    bgm.src = bgmTracks[0]
    bgm.play().catch(() => { })
  }
}
// Start BGM on first user interaction
document.addEventListener('click', startBGM, { once: true })

const switchBGMTrack = (levelIndex) => {
  const trackIndex = levelIndex === 1 ? 1 : 0
  bgm.src = bgmTracks[trackIndex]
  if (audioSettings.musicVolume > 0 && bgmStarted) {
    bgm.play().catch(() => { })
  }
}

// SFX — synthesized pop using Web Audio API
let audioCtx = null
const playSFX = () => {
  if (audioSettings.sfxVolume <= 0) return
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  osc.connect(gain)
  gain.connect(audioCtx.destination)

  // Base volume factor (0.35 was original fixed volume)
  // Scale it by sfxVolume/100
  const vol = (audioSettings.sfxVolume / 100) * 0.5

  osc.type = 'sine'
  osc.frequency.setValueAtTime(880, audioCtx.currentTime)
  osc.frequency.exponentialRampToValueAtTime(1760, audioCtx.currentTime + 0.08)
  osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.2)

  gain.gain.setValueAtTime(vol, audioCtx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3)

  osc.start(audioCtx.currentTime)
  osc.stop(audioCtx.currentTime + 0.3)
}

// ===== Settings Panel =====
const settingsBtn = document.getElementById('settings-btn')
const settingsPanel = document.getElementById('settings-panel')
const volMusic = document.getElementById('volume-music')
const volSfx = document.getElementById('volume-sfx')
const valMusic = document.getElementById('music-val')
const valSfx = document.getElementById('sfx-val')
const closeSettingsBtn = document.getElementById('close-settings')

// Initialize UI
volMusic.value = audioSettings.musicVolume
valMusic.textContent = `${audioSettings.musicVolume}%`
volSfx.value = audioSettings.sfxVolume
valSfx.textContent = `${audioSettings.sfxVolume}%`

settingsBtn.addEventListener('click', e => {
  e.stopPropagation()
  settingsPanel.classList.toggle('hidden')
})
closeSettingsBtn.addEventListener('click', () => {
  settingsPanel.classList.add('hidden')
})
settingsPanel.addEventListener('click', e => {
  if (e.target === settingsPanel) settingsPanel.classList.add('hidden')
})

volMusic.addEventListener('input', () => {
  const val = parseInt(volMusic.value)
  audioSettings.musicVolume = val
  valMusic.textContent = `${val}%`
  bgm.volume = val / 100

  if (val > 0 && bgmStarted && bgm.paused) {
    bgm.play().catch(() => { })
  } else if (val === 0) {
    bgm.pause()
  }
  saveAudioSettings()
})

volSfx.addEventListener('input', () => {
  const val = parseInt(volSfx.value)
  audioSettings.sfxVolume = val
  valSfx.textContent = `${val}%`
  saveAudioSettings()
})

// ===== Collection Cabinet (localStorage) =====
const CABINET_KEY = 'clawCabinetHistory'
let collectionHistory = JSON.parse(localStorage.getItem(CABINET_KEY) || '[]')

const saveCabinet = () => {
  localStorage.setItem(CABINET_KEY, JSON.stringify(collectionHistory))
}

const addToCabinet = (toyType, level) => {
  collectionHistory.push({ toyType, level, ts: Date.now() })
  saveCabinet()
}

const levelNames = ['เริ่มต้น', 'ป่า', 'กลางคืน']

const cabinetBtn = document.getElementById('cabinet-btn')
const cabinetOverlay = document.getElementById('cabinet-overlay')
const cabinetGrid = document.getElementById('cabinet-grid')
const cabinetCount = document.getElementById('cabinet-count')
const closeCabinetBtn = document.getElementById('close-cabinet')

const renderCabinet = () => {
  cabinetGrid.innerHTML = ''
  if (collectionHistory.length === 0) {
    cabinetGrid.innerHTML = '<div class="cabinet-empty">ยังไม่มีตุ๊กตา — ไปคีบเลย!</div>'
  } else {
    collectionHistory.forEach(item => {
      const el = document.createElement('div')
      el.className = 'cabinet-item'
      el.innerHTML = `
        <div class="toy pix ${item.toyType}"></div>
        <span class="level-badge">${levelNames[item.level] || '?'}</span>
      `
      cabinetGrid.appendChild(el)
    })
  }
  cabinetCount.textContent = `รวม: ${collectionHistory.length} ตัว`
}

cabinetBtn.addEventListener('click', e => {
  e.stopPropagation()
  renderCabinet()
  cabinetOverlay.classList.remove('hidden')
})
closeCabinetBtn.addEventListener('click', () => {
  cabinetOverlay.classList.add('hidden')
})
cabinetOverlay.addEventListener('click', e => {
  if (e.target === cabinetOverlay) cabinetOverlay.classList.add('hidden')
})

// ===== Original Game Code =====

const elements = {
  clawMachine: document.querySelector('.claw-machine'),
  box: document.querySelector('.box'),
  collectionBox: document.querySelector('.collection-box'),
  collectionArrow: document.querySelector('.collection-arrow'),
  toys: [],
  modalOverlay: document.querySelector('.modal-overlay'),
  modalTitle: document.querySelector('.modal-title'),
  modalMessage: document.querySelector('.modal-message'),
  modalBtn: document.querySelector('.modal-btn'),
}

const settings = {
  targetToy: null,
  collectedNumber: 0,
  currentLevel: 0,
  toysPerLevel: [6, 9, 12],
}

const m = 2
const toys = {
  bear: {
    w: 20 * m,
    h: 27 * m,
  },
  bunny: {
    w: 20 * m,
    h: 29 * m,
  },
  golem: {
    w: 20 * m,
    h: 27 * m,
  },
  cucumber: {
    w: 16 * m,
    h: 28 * m,
  },
  penguin: {
    w: 24 * m,
    h: 22 * m,
  },
  robot: {
    w: 20 * m,
    h: 30 * m,
  },
}

// Toy types for each level
const levelToyTypes = [
  ['bear', 'bunny', 'robot', 'penguin', 'golem', 'cucumber'], // Level 0 (All)
  ['golem', 'cucumber', 'bear'], // Level 1 (Forest)
  ['robot', 'penguin', 'golem']  // Level 2 (Night)
]

let sortedToys = [] // Will be populated per level

const cornerBuffer = 16

const machineBuffer = {
  x: 36,
  y: 16,
}

const radToDeg = rad => Math.round(rad * (180 / Math.PI))
const calcX = (i, n) => i % n
const calcY = (i, n) => Math.floor(i / n)

const {
  width: machineWidth,
  height: machineHeight,
  top: machineTop,
} = document.querySelector('.claw-machine').getBoundingClientRect()

const { height: machineTopHeight } = document
  .querySelector('.machine-top')
  .getBoundingClientRect()

const { height: machineBottomHeight, top: machineBottomTop } = document
  .querySelector('.machine-bottom')
  .getBoundingClientRect()

const maxArmLength = machineBottomTop - machineTop - machineBuffer.y

const adjustAngle = angle => {
  const adjustedAngle = angle % 360
  return adjustedAngle < 0 ? adjustedAngle + 360 : adjustedAngle
}

const randomN = (min, max) => {
  return Math.round(min - 0.5 + Math.random() * (max - min + 1))
}

//* classes *//

class Button {
  constructor({ className, action, isLocked, pressAction, releaseAction }) {
    Object.assign(this, {
      el: document.querySelector(`.${className}`),
      isLocked,
    })
    this.el.addEventListener('click', action)
      ;['mousedown', 'touchstart'].forEach(action =>
        this.el.addEventListener(action, pressAction),
      )
      ;['mouseup', 'touchend'].forEach(action =>
        this.el.addEventListener(action, releaseAction),
      )

    if (!isLocked) this.activate()
  }
  activate() {
    this.isLocked = false
    this.el.classList.add('active')
  }
  deactivate() {
    this.isLocked = true
    this.el.classList.remove('active')
  }
}

class WorldObject {
  constructor(props) {
    Object.assign(this, {
      x: 0,
      y: 0,
      z: 0,
      angle: 0,
      transformOrigin: { x: 0, y: 0 },
      interval: null,
      default: {},
      moveWith: [],
      el: props.className && document.querySelector(`.${props.className}`),
      ...props,
    })
    this.setStyles()
    if (props.className) {
      const { width, height } = this.el.getBoundingClientRect()
      this.w = width
      this.h = height
    }
    ;['x', 'y', 'w', 'h'].forEach(key => {
      this.default[key] = this[key]
    })
  }
  setStyles() {
    Object.assign(this.el.style, {
      left: `${this.x}px`,
      top: !this.bottom && `${this.y}px`,
      bottom: this.bottom,
      width: `${this.w}px`,
      height: `${this.h}px`,
      transformOrigin: this.transformOrigin,
    })
    this.el.style.zIndex = this.z
  }
  setClawPos(clawPos) {
    this.clawPos = clawPos
  }
  setTransformOrigin(transformOrigin) {
    this.transformOrigin =
      transformOrigin === 'center'
        ? 'center'
        : `${transformOrigin.x}px ${transformOrigin.y}px`
    this.setStyles()
  }
  handleNext(next) {
    clearInterval(this.interval)
    if (next) next()
  }
  resumeMove({ moveKey, target, moveTime, next }) {
    this.interval = null
    this.move({ moveKey, target, moveTime, next })
  }
  resizeShadow() {
    elements.box.style.setProperty('--scale', 0.5 + this.h / maxArmLength / 2)
  }
  move({ moveKey, target, moveTime, next }) {
    if (this.interval) {
      this.handleNext(next)
    } else {
      const moveTarget = target || this.default[moveKey]
      this.interval = setInterval(() => {
        const distance =
          Math.abs(this[moveKey] - moveTarget) < 10
            ? Math.abs(this[moveKey] - moveTarget)
            : 10
        const increment = this[moveKey] > moveTarget ? -distance : distance
        if (
          increment > 0
            ? this[moveKey] < moveTarget
            : this[moveKey] > moveTarget
        ) {
          this[moveKey] += increment
          this.setStyles()
          if (moveKey === 'h') this.resizeShadow()
          if (this.moveWith.length) {
            this.moveWith.forEach(obj => {
              if (!obj) return
              obj[moveKey === 'h' ? 'y' : moveKey] += increment
              obj.setStyles()
            })
          }
        } else {
          this.handleNext(next)
        }
      }, moveTime || 100)
    }
  }
  distanceBetween(target) {
    return Math.round(
      Math.sqrt(
        Math.pow(this.x - target.x, 2) + Math.pow(this.y - target.y, 2),
      ),
    )
  }
}

class Toy extends WorldObject {
  constructor(props) {
    const toyType = sortedToys[props.index]
    const size = toys[toyType]
    super({
      el: Object.assign(document.createElement('div'), {
        className: `toy pix ${toyType}`,
      }),
      x:
        cornerBuffer +
        calcX(props.index, 4) * ((machineWidth - cornerBuffer * 3) / 4) +
        size.w / 2 +
        randomN(-6, 6),
      y:
        machineBottomTop -
        machineTop +
        cornerBuffer +
        calcY(props.index, 4) *
        ((machineBottomHeight - cornerBuffer * 2) / 3) -
        size.h / 2 +
        randomN(-2, 2),
      z: 0,
      toyType,
      ...size,
      ...props,
    })
    elements.box.append(this.el)
    const toy = this

    this.el.addEventListener('click', () => this.collectToy(toy))
    elements.toys.push(this)
  }
  collectToy(toy) {
    // Play SFX
    playSFX()

    toy.el.classList.remove('selected')
    toy.x = machineWidth / 2 - toy.w / 2
    toy.y = machineHeight / 2 - toy.h / 2
    toy.z = 7
    toy.el.style.setProperty('--rotate-angle', '0deg')
    toy.setTransformOrigin('center')
    toy.el.classList.add('display')
    elements.clawMachine.classList.add('show-overlay')
    settings.collectedNumber++

    // Save to cabinet
    addToCabinet(toy.toyType, settings.currentLevel)

    elements.collectionBox.appendChild(
      Object.assign(document.createElement('div'), {
        className: `toy-wrapper ${settings.collectedNumber > 6 ? 'squeeze-in' : ''
          }`,
        innerHTML: `<div class="toy pix ${toy.toyType}"></div>`,
      }),
    )
    setTimeout(() => {
      elements.clawMachine.classList.remove('show-overlay')
      if (!document.querySelector('.selected'))
        elements.collectionArrow.classList.remove('active')
      checkWinCondition()
    }, 1000)
  }
  setRotateAngle() {
    const angle =
      radToDeg(
        Math.atan2(
          this.y + this.h / 2 - this.clawPos.y,
          this.x + this.w / 2 - this.clawPos.x,
        ),
      ) - 90
    const adjustedAngle = Math.round(adjustAngle(angle))
    this.angle =
      adjustedAngle < 180 ? adjustedAngle * -1 : 360 - adjustedAngle
    this.el.style.setProperty('--rotate-angle', `${this.angle}deg`)
  }
}

//* set up *//
elements.box.style.setProperty('--shadow-pos', `${maxArmLength}px`)

const armJoint = new WorldObject({
  className: 'arm-joint',
})

const vertRail = new WorldObject({
  className: 'vert',
  moveWith: [null, armJoint],
})

const arm = new WorldObject({
  className: 'arm',
})

armJoint.resizeShadow()

armJoint.move({
  moveKey: 'y',
  target: machineTopHeight - machineBuffer.y,
  moveTime: 50,
  next: () =>
    vertRail.resumeMove({
      moveKey: 'x',
      target: machineBuffer.x,
      moveTime: 50,
      next: () => {
        Object.assign(armJoint.default, {
          y: machineTopHeight - machineBuffer.y,
          x: machineBuffer.x,
        })
        Object.assign(vertRail.default, {
          x: machineBuffer.x,
        })
        activateHoriBtn()
      },
    }),
})

const doOverlap = (a, b) => {
  return b.x > a.x && b.x < a.x + a.w && b.y > a.y && b.y < a.y + a.h
}

const getClosestToy = () => {
  const claw = {
    y: armJoint.y + maxArmLength + machineBuffer.y + 7,
    x: armJoint.x + 7,
    w: 40,
    h: 32,
  }
  const overlappedToys = elements.toys.filter(t => {
    return doOverlap(t, claw)
  })

  if (overlappedToys.length) {
    const toy = overlappedToys.sort((a, b) => b.index - a.index)[0]
    toy.setTransformOrigin({
      x: claw.x - toy.x,
      y: claw.y - toy.y,
    })
    toy.setClawPos({
      x: claw.x,
      y: claw.y,
    })
    settings.targetToy = toy
  }
}

const checkWinCondition = () => {
  if (settings.collectedNumber === settings.toysPerLevel[settings.currentLevel]) {
    setTimeout(() => {
      if (settings.currentLevel < 2) {
        showModal('ผ่านด่านแล้ว!', 'เยี่ยมมาก! พร้อมสำหรับด่านต่อไปหรือยัง?', 'ด่านถัดไป', nextLevel)
      } else {
        showModal('จบเกมแล้ว!', 'คุณคีบตุ๊กตาครบหมดแล้ว! เก่งมาก!', 'เล่นอีกครั้ง', restartGame)
      }
    }, 500)
  }
}

/* Fixed Model Button Logic */
const showModal = (title, message, btnText, action) => {
  elements.modalTitle.textContent = title
  elements.modalMessage.textContent = message
  elements.modalBtn.textContent = btnText
  // Remove old event listener if exists to prevent stacking
  const newBtn = elements.modalBtn.cloneNode(true);
  elements.modalBtn.parentNode.replaceChild(newBtn, elements.modalBtn);
  elements.modalBtn = newBtn;

  elements.modalBtn.addEventListener('click', action);
  elements.modalOverlay.classList.remove('hidden')
}

const hideModal = () => {
  elements.modalOverlay.classList.add('hidden')
}

const nextLevel = () => {
  settings.currentLevel++
  loadLevel()
  hideModal()
}

const restartGame = () => {
  settings.currentLevel = 0
  loadLevel()
  hideModal()
}

const loadLevel = () => {
  // Clear existing toys
  elements.toys.forEach(t => t.el.remove())
  elements.toys = []
  settings.collectedNumber = 0
  elements.collectionBox.innerHTML = ''
  document.body.className = `level-${settings.currentLevel}`

  // Switch BGM track based on level
  switchBGMTrack(settings.currentLevel)

  // Populate sortedToys for this level
  const types = levelToyTypes[settings.currentLevel]
  const toyCount = settings.toysPerLevel[settings.currentLevel]

  // Fill array ensuring we have enough for toyCount, then shuffle
  const pool = []
  while (pool.length < toyCount) {
    pool.push(...types)
  }
  sortedToys = pool.slice(0, toyCount).sort(() => 0.5 - Math.random())

  // Populate new toys
  new Array(toyCount).fill('').forEach((_, i) => {
    new Toy({ index: i })
  })
}

// Initial Load
loadLevel()

const stopHoriBtnAndActivateVertBtn = () => {
  armJoint.interval = null
  horiBtn.deactivate()
  vertBtn.activate()
}

const activateHoriBtn = () => {
  horiBtn.activate()
    ;[vertRail, armJoint, arm].forEach(c => (c.interval = null))
}

const dropToy = () => {
  arm.el.classList.add('open')
  if (settings.targetToy) {
    settings.targetToy.z = 3
    settings.targetToy.move({
      moveKey: 'y',
      target: machineHeight - settings.targetToy.h - 30,
      moveTime: 50,
    })
      ;[vertRail, armJoint, arm].forEach(obj => (obj.moveWith[0] = null))
  }
  setTimeout(() => {
    arm.el.classList.remove('open')
    activateHoriBtn()
    if (settings.targetToy) {
      settings.targetToy.el.classList.add('selected')
      elements.collectionArrow.classList.add('active')
      settings.targetToy = null
    }
  }, 700)
}

const grabToy = () => {
  if (settings.targetToy) {
    ;[vertRail, armJoint, arm].forEach(
      obj => (obj.moveWith[0] = settings.targetToy),
    )
    settings.targetToy.setRotateAngle()
    settings.targetToy.el.classList.add('grabbed')
  } else {
    arm.el.classList.add('missed')
  }
}

const horiBtn = new Button({
  className: 'hori-btn',
  isLocked: true,
  pressAction: () => {
    arm.el.classList.remove('missed')
    vertRail.move({
      moveKey: 'x',
      target: machineWidth - armJoint.w - machineBuffer.x,
      next: stopHoriBtnAndActivateVertBtn,
    })
  },
  releaseAction: () => {
    clearInterval(vertRail.interval)
    stopHoriBtnAndActivateVertBtn()
  },
})

const vertBtn = new Button({
  className: 'vert-btn',
  isLocked: true,
  pressAction: () => {
    if (vertBtn.isLocked) return
    armJoint.move({
      moveKey: 'y',
      target: machineBuffer.y,
    })
  },
  releaseAction: () => {
    clearInterval(armJoint.interval)
    vertBtn.deactivate()
    getClosestToy()
    setTimeout(() => {
      arm.el.classList.add('open')
      arm.move({
        moveKey: 'h',
        target: maxArmLength,
        next: () =>
          setTimeout(() => {
            arm.el.classList.remove('open')
            grabToy()
            arm.resumeMove({
              moveKey: 'h',
              next: () => {
                vertRail.resumeMove({
                  moveKey: 'x',
                  next: () => {
                    armJoint.resumeMove({
                      moveKey: 'y',
                      next: dropToy,
                    })
                  },
                })
              },
            })
          }, 500),
      })
    }, 500)
  },
})