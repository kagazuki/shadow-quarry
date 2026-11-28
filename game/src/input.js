// Keyboard & Mouse Input handler
export class InputManager {
  constructor() {
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      jump: false
    };

    this.slot = 1;
    this.mouseLeft = false;
    this.mouseRight = false;

    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));
    window.addEventListener('mousedown', (e) => this.onMouseDown(e));
  }

  onKeyDown(e) {
    if (e.code === 'KeyW') this.keys.forward = true;
    if (e.code === 'KeyS') this.keys.backward = true;
    if (e.code === 'KeyA') this.keys.left = true;
    if (e.code === 'KeyD') this.keys.right = true;
    if (e.code === 'Space') this.keys.jump = true;

    if (e.code === 'Digit1') this.selectSlot(1);
    if (e.code === 'Digit2') this.selectSlot(2);
    if (e.code === 'Digit3') this.selectSlot(3);
    if (e.code === 'Digit4') this.selectSlot(4);
  }

  onKeyUp(e) {
    if (e.code === 'KeyW') this.keys.forward = false;
    if (e.code === 'KeyS') this.keys.backward = false;
    if (e.code === 'KeyA') this.keys.left = false;
    if (e.code === 'KeyD') this.keys.right = false;
    if (e.code === 'Space') this.keys.jump = false;
  }

  onMouseDown(e) {
    if (e.button === 0) this.mouseLeft = true;
    if (e.button === 2) this.mouseRight = true;
  }

  selectSlot(idx) {
    this.slot = idx;
    for (let i = 1; i <= 4; i++) {
      const el = document.getElementById(`slot-${i}`);
      if (el) el.classList.toggle('active', i === idx);
    }
  }

  consumeClicks() {
    const res = { left: this.mouseLeft, right: this.mouseRight };
    this.mouseLeft = false;
    this.mouseRight = false;
    return res;
  }
}
