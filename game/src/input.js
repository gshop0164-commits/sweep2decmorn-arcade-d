// Orbit Guard — keyboard and mouse input. One job: turn keys and the
// pointer into a clean state the world reads every frame.
const Input = {
  keys: {},
  mouseX: CFG.width / 2,
  mouseY: 120,
  mouseDown: false,
  pressed: {},

  init(canvas) {
    window.addEventListener('keydown', (e) => {
      if (e.key === ' ') e.preventDefault();
      if (!this.keys[e.key]) this.pressed[e.key] = true;
      this.keys[e.key] = true;
    });
    window.addEventListener('keyup', (e) => { this.keys[e.key] = false; });
    window.addEventListener('blur', () => { this.keys = {}; this.mouseDown = false; });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) * (CFG.width / r.width);
      this.mouseY = (e.clientY - r.top) * (CFG.height / r.height);
    });
    canvas.addEventListener('mousedown', (e) => {
      e.preventDefault();
      this.mouseDown = true;
      this.pressed['Mouse'] = true;
    });
    window.addEventListener('mouseup', () => { this.mouseDown = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  },

  firing() { return this.keys[' '] || this.mouseDown; },

  consume(key) {
    if (this.pressed[key]) { this.pressed[key] = false; return true; }
    return false;
  },

  endFrame() { this.pressed = {}; },
};
