const canvas = document.getElementById("canvas");
const c = canvas.getContext("2d", { willReadFrequently: true });

const btnClear = document.querySelector(".btn-clear");
const btnUndo = document.querySelector(".btn-undo");
const btnDownload = document.querySelector(".btn-download");
const colorButtons = document.querySelectorAll(".color");
const lineWidthInput = document.getElementById("line-width");
const widthValueText = document.getElementById("width-value");

canvas.width = 800;
canvas.height = 500;

canvas.addEventListener("pointerdown", start); // tangan/mouse mulai menekan
canvas.addEventListener("pointermove", draw); // tangan/mouse bergerak
addEventListener("pointerup", end); // tangan/mouse dilepas
addEventListener("pointercancel", end); // tangan/mouse keluar layar

let isDrawing = false;
let color = "black";
let lineWidth = 3;
let historyDrawing = []; // array penampung "snapshot" gambar kita

c.fillStyle = "#eaeaea";
c.fillRect(0, 0, canvas.width, canvas.height);
historyDrawing.push(c.getImageData(0, 0, canvas.width, canvas.height));

function resizeCanvas() {
  // 1. Simpan snapshot gambar terakhir sebelum kanvas ter-reset
  const tempCanvas = document.createElement("canvas");
  const tempCtx = tempCanvas.getContext("2d");
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  tempCtx.drawImage(canvas, 0, 0);

  // 2. Ubah ukuran kanvas sesuai jendela terbaru
  canvas.width = Math.min(800, innerWidth - 32);
  canvas.height = Math.max(300, innerHeight - 180);

  // 3. Gambar ulang isi kanvas lama ke kanvas ukuran baru
  c.drawImage(tempCanvas, 0, 0);
}

addEventListener("resize", () => {
  resizeCanvas();
  historyDrawing[historyDrawing.length - 1] = c.getImageData(
    0,
    0,
    canvas.width,
    canvas.height
  );
});

function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}

function start(e) {
  isDrawing = true;
  const pos = getPos(e);
  c.beginPath();
  c.moveTo(pos.x, pos.y);
  draw(e); // ✅ Langsung menggambar titik meskipun cuma diklik sekali
}

function draw(e) {
  if (!isDrawing) return; // Abaikan mouse kalau belum ditekan

  const pos = getPos(e);
  c.lineTo(pos.x, pos.y);
  c.strokeStyle = color;
  c.lineWidth = lineWidth;
  c.lineCap = "round"; // Biar ujung garis mulus
  c.lineJoin = "round";
  c.stroke();
}

function end() {
  if (!isDrawing) return;
  isDrawing = false;
  historyDrawing.push(c.getImageData(0, 0, canvas.width, canvas.height));
}

colorButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".color.active")?.classList.remove("active");
    btn.classList.add("active");
    color = btn.dataset.color;
  });
});

lineWidthInput.addEventListener("input", (e) => {
  lineWidth = Number(e.target.value); // Ubah string menjadi angka
  widthValueText.textContent = `${lineWidth}px`;
});

btnUndo.addEventListener("click", (e) => {
  if (historyDrawing.length > 1) {
    historyDrawing.pop(); // hapus langkah saat ini
    c.putImageData(historyDrawing[historyDrawing.length - 1], 0, 0); // ambil langkah sebelumnya
  }
});

btnClear.addEventListener("click", (e) => {
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = "#eaeaea";
  c.fillRect(0, 0, canvas.width, canvas.height);
  historyDrawing = [c.getImageData(0, 0, canvas.width, canvas.height)];
});

btnDownload.addEventListener("click", () => {
  // Ubah isi kanvas menjadi URL gambar PNG
  const dataURL = canvas.toDataURL("image/png");

  // Buat link unduhan sementara dan klik otomatis
  const link = document.createElement("a");
  link.download = `gambar-${Date.now()}.png`; // Nama file unik
  link.href = dataURL;
  link.click();
});
