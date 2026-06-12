// Sample playlist with emoji as album art
const songs = [
    {
        title: 'Midnight Dreams',
        artist: 'The Night Owls',
        duration: 213,
        emoji: '🌙'
    },
    {
        title: 'Summer Vibes',
        artist: 'Sunny Days',
        duration: 245,
        emoji: '☀️'
    },
    {
        title: 'Ocean Waves',
        artist: 'Coast to Coast',
        duration: 198,
        emoji: '🌊'
    },
    {
        title: 'Forest Echo',
        artist: 'Nature Sounds',
        duration: 267,
        emoji: '🌲'
    },
    {
        title: 'City Lights',
        artist: 'Urban Beats',
        duration: 221,
        emoji: '🌃'
    }
];

let currentSongIndex = 0;
let isPlaying = false;
let autoplay = true;

const audio = document.getElementById('audio');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const progressBar = document.getElementById('progressBar');
const progress = document.getElementById('progress');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const songTitle = document.getElementById('songTitle');
const songArtist = document.getElementById('songArtist');
const volumeSlider = document.getElementById('volumeSlider');
const volumeValue = document.getElementById('volumeValue');
const albumArt = document.getElementById('albumArt');
const playlist = document.getElementById('playlist');
const autoplayToggle = document.getElementById('autoplayToggle');

// Create a simple data URL for audio (using Web Audio API to generate tone)
function generateAudioDataUrl(frequency, duration) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const sampleRate = audioContext.sampleRate;
    const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < sampleRate * duration; i++) {
        data[i] = Math.sin(2 * Math.PI * frequency * i / sampleRate) * 0.3;
    }

    return new Promise(resolve => {
        buffer.getChannelData(0).set(data);
        audioContext.startRendering().then(renderedBuffer => {
            const blob = new Blob([renderedBuffer], { type: 'audio/wav' });
            resolve(URL.createObjectURL(blob));
        });
    });
}

// Initialize playlist
function initPlaylist() {
    playlist.innerHTML = '';
    songs.forEach((song, index) => {
        const li = document.createElement('li');
        li.className = 'playlist-item' + (index === 0 ? ' active' : '');
        li.innerHTML = `
            <div class="playlist-item-info">${song.emoji} ${song.title}</div>
            <div class="playlist-item-artist">${song.artist}</div>
        `;
        li.addEventListener('click', () => {
            currentSongIndex = index;
            loadSong();
            play();
        });
        playlist.appendChild(li);
    });
}

// Load song
async function loadSong() {
    const song = songs[currentSongIndex];
    songTitle.textContent = song.title;
    songArtist.textContent = song.artist;
    albumArt.textContent = song.emoji;
    durationEl.textContent = formatTime(song.duration);

    // Generate a simple audio tone for demonstration
    audio.src = await generateAudioDataUrl(440 + currentSongIndex * 50, song.duration / 1000);

    updatePlaylistUI();
}

// Format time
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// Play
function play() {
    audio.play();
    isPlaying = true;
    playBtn.textContent = '⏸';
}

// Pause
function pause() {
    audio.pause();
    isPlaying = false;
    playBtn.textContent = '▶';
}

// Toggle play/pause
playBtn.addEventListener('click', () => {
    if (isPlaying) {
        pause();
    } else {
        play();
    }
});

// Next song
nextBtn.addEventListener('click', () => {
    currentSongIndex = (currentSongIndex + 1) % songs.length;
    loadSong();
    play();
});

// Previous song
prevBtn.addEventListener('click', () => {
    currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
    loadSong();
    play();
});

// Update progress bar
audio.addEventListener('timeupdate', () => {
    const percent = (audio.currentTime / audio.duration) * 100;
    progress.style.width = percent + '%';
    currentTimeEl.textContent = formatTime(audio.currentTime);
});

// Click on progress bar to seek
progressBar.addEventListener('click', (e) => {
    const rect = progressBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audio.currentTime = percent * audio.duration;
});

// Volume control
volumeSlider.addEventListener('input', (e) => {
    audio.volume = e.target.value / 100;
    volumeValue.textContent = e.target.value + '%';
});

// Autoplay toggle
autoplayToggle.addEventListener('click', () => {
    autoplay = !autoplay;
    autoplayToggle.classList.toggle('active');
});

// When song ends
audio.addEventListener('ended', () => {
    if (autoplay) {
        nextBtn.click();
    } else {
        pause();
    }
});

// Update playlist UI
function updatePlaylistUI() {
    document.querySelectorAll('.playlist-item').forEach((item, index) => {
        item.classList.toggle('active', index === currentSongIndex);
    });
}

// Initialize
audio.volume = 0.7;
autoplayToggle.classList.add('active');
initPlaylist();
loadSong();