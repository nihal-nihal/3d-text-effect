// Relative orientation avoids assuming the phone is lying flat.
const tilt = { x: 0, y: 0 };
let origin = null,
  enabled = false;
function orient(e) {
  if (!enabled || pointer.down || e.beta == null || e.gamma == null) return;
  if (!origin) origin = [e.gamma, e.beta];
  const a =
    ((screen.orientation?.angle || window.orientation || 0) * Math.PI) / 180;
  const x = (e.gamma - origin[0]) / 30,
    y = (e.beta - origin[1]) / 30;
  tilt.x = clamp(x * cos(a) + y * sin(a), -1, 1);
  tilt.y = clamp(y * cos(a) - x * sin(a), -1, 1);
}
window.addEventListener("deviceorientation", orient);
if (window.DeviceOrientationEvent)
  action("Tilt", async (btn) => {
    if (!enabled) {
      try {
        if (
          DeviceOrientationEvent.requestPermission &&
          (await DeviceOrientationEvent.requestPermission()) !== "granted"
        )
          throw Error();
      } catch {
        btn.textContent = "Use drag";
        return;
      }
    }
    enabled = !enabled;
    origin = null;
    tilt.x = tilt.y = 0;
    btn.setAttribute("aria-pressed", enabled);
  });
function pan(event, x, y) {
  if (event === "end") {
    origin = null;
    tilt.x = tilt.y = 0;
    return;
  }
  tilt.x = clamp((x - 190) / 150, -1, 1);
  tilt.y = clamp((y - 250) / 180, -1, 1);
}
// Draw actual variable glyphs in the DOM, above the instrument readout.
const face = new FontFace("TiltPrism", "url(./TiltPrism.ttf)");
document.fonts.add(face);
face.load();
const word = document.createElement("div");
word.textContent = "3D";
Object.assign(word.style, {
  position: "absolute",
  left: "50%",
  top: "48%",
  pointerEvents: "none",
  transform: "translate(-50%,-50%)",
  fontFamily: "TiltPrism,system-ui",
  color: "#ffcf36",
  filter: "drop-shadow(0 0 5px #ffbd2138)",
  letterSpacing: "-.055em",
  lineHeight: "1.1",
  userSelect: "none",
});
canvas.parentElement.append(word);
new ResizeObserver(() => {
  word.style.fontSize =
    min(canvas.clientWidth * 0.41, canvas.clientHeight * 0.32, 254) + "px";
}).observe(canvas);
let x = 0,
  y = 0;
run(
  380,
  500,
  (dt) => {
    x = mix(x, tilt.x, 1 - exp(-12 * dt));
    y = mix(y, tilt.y, 1 - exp(-12 * dt));
    word.style.fontVariationSettings =
      '"XROT" ' + round(y * 45) + ', "YROT" ' + round(-x * 45);
    for (let i = 0; i < 100; i++) {
      dot((i * 131) % 380, (i * i * 113) % 500, 0.65, "#ffc34545");
    }
  },
  pan,
);
