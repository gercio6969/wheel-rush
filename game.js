const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const db = SUPABASE_URL ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null; // bez danych gra dziala bez wynikow

let W, H, road, lane, carW, carH, carY;
let x, obstacles, ticks, speed, lines, playing = false;
let best = Number(localStorage.getItem("best")) || 0;

// obrazki aut i pacholka
function img(src) {
  const i = new Image();
  i.src = src;
  return i;
}
const IMG = {
  player: img("img/player.png"),
  cone: img("img/cone.png"),
  cars: ["blue", "yellow", "green", "purple"].map(c => img(`img/car-${c}.png`))
};

// rozmiar liczony od ekranu, zeby dzialalo na telefonie i tablecie
function resize() {
  W = canvas.width = innerWidth;
  H = canvas.height = innerHeight;
  const roadW = Math.min(W * 0.9, H * 0.6);
  road = (W - roadW) / 2;
  lane = roadW / 3;
  carW = lane * 0.6;
  carH = carW * 200 / 120; // proporcje obrazka auta
  carY = H - carH - 20;
}
addEventListener("resize", resize);
resize();

// ===== STEROWANIE: obrot telefonu jak kierownica =====
let steer = 0, zero = null;
const keys = {};
onkeydown = e => keys[e.key] = true;
onkeyup = e => keys[e.key] = false;

addEventListener("devicemotion", e => {
  const g = e.accelerationIncludingGravity;
  if (!g || g.x === null) return;
  const angle = Math.atan2(g.x, g.y); // kat grawitacji na plaszczyznie ekranu
  if (zero === null) zero = angle;    // pozycja przy starcie = prosto
  let d = angle - zero;
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  steer = Math.max(-1, Math.min(1, -d / 0.5)); // ok. 30 stopni = pelny skret
});

function getSteer() {
  if (keys.ArrowLeft) return -1;
  if (keys.ArrowRight) return 1;
  return steer;
}

// ===== GRA =====
function start() {
  // iPhone pyta o zgode na czujniki, tylko po kliknieciu
  if (window.DeviceMotionEvent && DeviceMotionEvent.requestPermission) DeviceMotionEvent.requestPermission();
  zero = null;
  x = W / 2;
  obstacles = [];
  ticks = 0;
  speed = H * 0.008;
  lines = 0;
  playing = true;
  document.getElementById("panel").hidden = true;
}

function score() {
  return Math.floor(ticks / 6);
}

function update() {
  if (!playing) return;
  ticks++;
  speed += H * 0.000005;
  lines = (lines + speed) % 80;
  x += getSteer() * lane * 0.07;
  x = Math.max(road + carW / 2, Math.min(road + lane * 3 - carW / 2, x));

  if (ticks % 45 === 0) {
    const cone = Math.random() < 0.3;
    const w = cone ? lane * 0.45 : carW, h = cone ? w : carH;
    const cx = road + lane * Math.floor(Math.random() * 3) + lane / 2;
    const pic = cone ? IMG.cone : IMG.cars[Math.floor(Math.random() * IMG.cars.length)];
    obstacles.push({ pic, x: cx - w / 2, y: -h, w, h });
  }
  for (const o of obstacles) o.y += speed;
  obstacles = obstacles.filter(o => o.y < H);

  for (const o of obstacles) {
    const m = 5; // troche luzu, zeby otarcie nie konczylo gry
    if (x - carW / 2 + m < o.x + o.w && x + carW / 2 - m > o.x && carY + m < o.y + o.h && carY + carH - m > o.y) gameOver();
  }
}
setInterval(update, 1000 / 60);

function draw() {
  ctx.fillStyle = "#2e7d32";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#444";
  ctx.fillRect(road, 0, lane * 3, H);
  ctx.fillStyle = "#fff";
  for (let i = 1; i < 3; i++)
    for (let y = lines - 80; y < H; y += 80) ctx.fillRect(road + lane * i - 2, y, 4, 40);

  if (obstacles) {
    for (const o of obstacles) ctx.drawImage(o.pic, o.x, o.y, o.w, o.h);
    ctx.drawImage(IMG.player, x - carW / 2, carY, carW, carH);
  }

  ctx.fillStyle = "#fff";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("Score: " + (obstacles ? score() : 0), 12, 30);
  ctx.fillText("Best: " + best, 12, 58);
  requestAnimationFrame(draw);
}
draw();

// ===== KONIEC GRY I WYNIKI W SUPABASE =====
async function showTop() {
  if (!db) return;
  const { data } = await db.from("scores").select("name, score").order("score", { ascending: false }).limit(10);
  document.getElementById("topBox").hidden = false;
  const list = document.getElementById("top");
  list.innerHTML = "";
  for (const r of data || []) {
    const li = document.createElement("li");
    li.textContent = r.name + " - " + r.score; // textContent, zeby nikt nie wstrzyknal html
    list.append(li);
  }
}

function gameOver() {
  playing = false;
  if (score() > best) {
    best = score();
    localStorage.setItem("best", best);
  }
  document.getElementById("info").textContent = "Crash! Score: " + score();
  document.getElementById("save").hidden = !db;
  document.getElementById("startBtn").textContent = "Drive again";
  document.getElementById("panel").hidden = false;
  showTop();
}

document.getElementById("saveBtn").onclick = async () => {
  const name = document.getElementById("name").value.trim();
  if (!name) return;
  document.getElementById("save").hidden = true;
  await db.from("scores").insert({ name, score: score() });
  showTop();
};
document.getElementById("startBtn").onclick = start;
showTop();

// PWA - dziala tylko przez https (GitHub Pages)
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
