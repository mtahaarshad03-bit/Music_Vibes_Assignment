const tracks = [
  {
    title: "Midnight City", artist: "Neon Dreams",
    cover: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=300&q=80",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    title: "Soft Focus", artist: "June & The Waves",
    cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=300&q=80",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    title: "Blue Hour", artist: "Atlas Avenue",
    cover: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=300&q=80",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  },
  {
    title: "Golden State", artist: "Sol Summer",
    cover: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=300&q=80",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"
  }
];

const audio = document.getElementById("audio");
const player = document.getElementById("playerBar");
const playButton = document.getElementById("playButton");
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");
const seekSlider = document.getElementById("seekSlider");
const seekFill = document.getElementById("seekFill");
const volumeSlider = document.getElementById("volumeSlider");
const currentTitle = document.getElementById("currentTitle");
const currentArtist = document.getElementById("currentArtist");
const playerCover = document.getElementById("playerCover");
const currentTimeLabel = document.getElementById("currentTime");
const durationLabel = document.getElementById("duration");
const toast = document.getElementById("toast");
let currentTrack = 0;
let isShuffle = false;
let isRepeat = false;
let toastTimer;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function loadTrack(index, autoplay = false) {
  currentTrack = (index + tracks.length) % tracks.length;
  const track = tracks[currentTrack];
  audio.src = track.src;
  currentTitle.textContent = track.title;
  currentArtist.textContent = track.artist;
  playerCover.style.backgroundImage = `url("${track.cover}")`;
  document.querySelectorAll(".album-card").forEach(card => {
    card.classList.toggle("selected-track", Number(card.dataset.track) === currentTrack);
  });
  if (autoplay) playTrack();
}

async function playTrack() {
  try {
    await audio.play();
  } catch (error) {
    showToast("Audio could not start. Check your connection and try again.");
  }
}

function pauseTrack() {
  audio.pause();
}

function togglePlay() {
  if (audio.paused) playTrack();
  else pauseTrack();
}

function nextTrack() {
  const next = isShuffle ? Math.floor(Math.random() * tracks.length) : currentTrack + 1;
  loadTrack(next, true);
}

function previousTrack() {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
  } else {
    loadTrack(currentTrack - 1, true);
  }
}

playButton.addEventListener("click", togglePlay);
prevButton.addEventListener("click", previousTrack);
nextButton.addEventListener("click", nextTrack);
document.getElementById("heroPlay").addEventListener("click", () => loadTrack(0, true));
document.getElementById("mixButton").addEventListener("click", () => {
  isShuffle = true;
  document.getElementById("shuffleButton").classList.add("selected");
  loadTrack(Math.floor(Math.random() * tracks.length), true);
  showToast("Your random mix is ready");
});

document.querySelectorAll(".album-card").forEach(card => {
  card.addEventListener("click", event => {
    if (event.target.closest(".more-button")) return;
    loadTrack(Number(card.dataset.track), true);
  });
});

document.querySelectorAll(".playlist-tile").forEach(tile => {
  tile.addEventListener("click", () => {
    const playlistIndex = Number(tile.dataset.playlist);
    const start = playlistIndex === 0 ? 0 : playlistIndex === 1 ? 3 : 1;
    loadTrack(start, true);
    showToast(`${tile.querySelector("strong").textContent} playlist playing`);
  });
});

audio.addEventListener("play", () => {
  playButton.textContent = "Ⅱ";
  playButton.setAttribute("aria-label", "Pause");
  player.classList.add("playing");
});
audio.addEventListener("pause", () => {
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", "Play");
  player.classList.remove("playing");
});

// HTML5 Audio API: loadedmetadata provides the duration once media metadata is ready.
audio.addEventListener("loadedmetadata", () => {
  durationLabel.textContent = formatTime(audio.duration);
  seekSlider.max = audio.duration || 100;
});

// HTML5 Audio API: timeupdate keeps the custom seek bar and timer synchronized.
audio.addEventListener("timeupdate", () => {
  currentTimeLabel.textContent = formatTime(audio.currentTime);
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    const progress = (audio.currentTime / audio.duration) * 100;
    seekSlider.value = progress;
    seekFill.style.width = `${progress}%`;
  }
});

// HTML5 Audio API: ended advances the queue or repeats the current track.
audio.addEventListener("ended", () => {
  if (isRepeat) {
    audio.currentTime = 0;
    playTrack();
  } else {
    nextTrack();
  }
});

seekSlider.addEventListener("input", () => {
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = (Number(seekSlider.value) / 100) * audio.duration;
    seekFill.style.width = `${seekSlider.value}%`;
  }
});
volumeSlider.addEventListener("input", () => {
  audio.volume = Number(volumeSlider.value);
});
audio.volume = Number(volumeSlider.value);

document.getElementById("shuffleButton").addEventListener("click", event => {
  isShuffle = !isShuffle;
  event.currentTarget.classList.toggle("selected", isShuffle);
  showToast(isShuffle ? "Shuffle is on" : "Shuffle is off");
});
document.getElementById("repeatButton").addEventListener("click", event => {
  isRepeat = !isRepeat;
  event.currentTarget.classList.toggle("selected", isRepeat);
  showToast(isRepeat ? "Repeat current track is on" : "Repeat is off");
});
document.getElementById("likeButton").addEventListener("click", event => {
  event.currentTarget.classList.toggle("liked");
  event.currentTarget.textContent = event.currentTarget.classList.contains("liked") ? "♥" : "♡";
  showToast(event.currentTarget.classList.contains("liked") ? "Added to your likes" : "Removed from likes");
});

document.querySelectorAll(".follow-button").forEach(button => {
  button.addEventListener("click", () => {
    const following = button.classList.toggle("following");
    button.textContent = following ? "✓ Following" : "＋ Follow";
  });
});

const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;
  document.querySelectorAll(".album-card").forEach(card => {
    const matches = `${card.dataset.search} ${card.innerText}`.toLowerCase().includes(query);
    card.style.display = matches ? "" : "none";
    if (matches) visibleCount++;
  });
  document.getElementById("emptyState").style.display = visibleCount ? "none" : "block";
});
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.code === "Space" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    togglePlay();
  }
});

document.getElementById("mobileMenu").addEventListener("click", () => {
  document.querySelector(".main-nav").classList.toggle("open");
});
document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
    document.querySelector(".main-nav").classList.remove("open");
  });
});

// Simulated waveform bars (visual only; actual playback is handled by HTMLAudioElement).
const waveform = document.getElementById("waveform");
for (let i = 0; i < 54; i++) {
  const bar = document.createElement("span");
  bar.style.height = `${3 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * .31)) * 11}px`;
  bar.style.animationDelay = `${(i % 9) * 0.07}s`;
  waveform.appendChild(bar);
}

loadTrack(0);
