const AudioContextClass = window.AudioContext || window.webkitAudioContext;
let audioContext = null;
let musicMaster = null;
let effectsMaster = null;
let engineOscillator = null;
let engineGain = null;
let musicTimer = null;
let musicStep = 0;
let musicMuted = localStorage.getItem("taxiRushMusicMuted") === "true";
let soundEffectsMuted = localStorage.getItem("taxiRushSoundEffectsMuted") === "true";

function ensureAudioContext() {
    if (!AudioContextClass) return false;

    if (!audioContext) {
        audioContext = new AudioContextClass();
        musicMaster = audioContext.createGain();
        effectsMaster = audioContext.createGain();
        musicMaster.connect(audioContext.destination);
        effectsMaster.connect(audioContext.destination);
        musicMaster.gain.value = musicMuted ? 0 : 0.12;
        effectsMaster.gain.value = soundEffectsMuted ? 0 : 0.65;
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
    return true;
}

function playTone(frequency, duration, destination, waveform = "sine", volume = 0.25, delay = 0) {
    if (!audioContext || !destination) return;

    const startTime = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, startTime);
    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    oscillator.connect(envelope);
    envelope.connect(destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
}

function playMusicStep() {
    const melody = [392, 494, 587, 494, 440, 523, 659, 523, 349, 440, 523, 440, 330, 392, 494, 392];
    const note = melody[musicStep % melody.length];
    playTone(note, 0.24, musicMaster, "triangle", 0.22);
    if (musicStep % 4 === 0) {
        playTone(note / 2, 0.34, musicMaster, "sine", 0.14);
    }
    musicStep += 1;
}

function startBackgroundMusic() {
    if (!ensureAudioContext() || musicTimer !== null) return;

    playMusicStep();
    musicTimer = window.setInterval(playMusicStep, 280);
}

function setMusicMuted(muted) {
    musicMuted = muted;
    localStorage.setItem("taxiRushMusicMuted", String(musicMuted));
    if (musicMaster && audioContext) {
        musicMaster.gain.setTargetAtTime(musicMuted ? 0 : 0.12, audioContext.currentTime, 0.03);
    }
}

function toggleMusicMuted() {
    setMusicMuted(!musicMuted);
    return musicMuted;
}

function setSoundEffectsMuted(muted) {
    soundEffectsMuted = muted;
    localStorage.setItem("taxiRushSoundEffectsMuted", String(soundEffectsMuted));
    if (effectsMaster && audioContext) {
        effectsMaster.gain.setTargetAtTime(soundEffectsMuted ? 0 : 0.65, audioContext.currentTime, 0.03);
    }
    if (engineGain && audioContext) {
        engineGain.gain.setTargetAtTime(
            soundEffectsMuted ? 0.0001 : Math.min(0.075, Math.abs(player.speed) / 240 * 0.075),
            audioContext.currentTime,
            0.03
        );
    }
}

function toggleSoundEffectsMuted() {
    setSoundEffectsMuted(!soundEffectsMuted);
    return soundEffectsMuted;
}

function playPassengerPickupSound() {
    if (soundEffectsMuted || !ensureAudioContext()) return;
    playTone(659, 0.1, effectsMaster, "triangle", 0.35);
    playTone(880, 0.14, effectsMaster, "triangle", 0.32, 0.08);
}

function playDeliverySuccessSound() {
    if (soundEffectsMuted || !ensureAudioContext()) return;
    playTone(523, 0.13, effectsMaster, "triangle", 0.32);
    playTone(659, 0.13, effectsMaster, "triangle", 0.32, 0.11);
    playTone(784, 0.24, effectsMaster, "triangle", 0.34, 0.22);
}

function playTrafficCollisionSound() {
    if (soundEffectsMuted || !ensureAudioContext()) return;
    playTone(130, 0.16, effectsMaster, "sawtooth", 0.45);
    playTone(82, 0.24, effectsMaster, "square", 0.3, 0.08);
}

function updateEngineSound(speed) {
    if (Math.abs(speed) < 1 && !engineOscillator) return;
    if (!ensureAudioContext()) return;

    if (!engineOscillator) {
        engineOscillator = audioContext.createOscillator();
        engineGain = audioContext.createGain();
        engineOscillator.type = "sawtooth";
        engineOscillator.frequency.value = 58;
        engineGain.gain.value = 0.0001;
        engineOscillator.connect(engineGain);
        engineGain.connect(effectsMaster);
        engineOscillator.start();
    }

    const throttle = Math.min(1, Math.abs(speed) / 240);
    engineOscillator.frequency.setTargetAtTime(55 + throttle * 95, audioContext.currentTime, 0.08);
    engineGain.gain.setTargetAtTime(
        soundEffectsMuted || throttle < 0.02 ? 0.0001 : 0.012 + throttle * 0.055,
        audioContext.currentTime,
        0.08
    );
}
