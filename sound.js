// All sounds are synthesised in the browser: no audio files, no licensing.
const Sound = (() => {
  let ctx, pad;
  let fx = localStorage.getItem("fx") !== "off";

  function audio() {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, dur, { type="sine", vol=.12, delay=0, to } = {}) {
    if (!fx) return;
    const c = audio(), t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .015);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + .05);
  }

  return {
    get fx() { return fx; },
    toggleFx() { fx = !fx; localStorage.setItem("fx", fx ? "on" : "off"); return fx; },
    hover() { if (ctx) tone(1400, .04, { vol:.015 }); },
    select() { tone(520, .12, { type:"triangle", to:880 }); },
    whoosh() { tone(180, .35, { type:"sawtooth", vol:.025, to:900 }); },
    boom() { tone(110, 1.1, { vol:.35, to:45 }); tone(220, .9, { type:"triangle", vol:.1 }); },
    drumroll() { for (let i = 0; i < 26; i++) tone(120 + i * 6, .07, { type:"triangle", vol:.04 + i * .004, delay:i * .065 }); },
    reveal() {
      this.boom();
      [523, 659, 784, 1047].forEach((f,i) => tone(f, .9, { type:"triangle", vol:.09, delay:.1 + i * .09 }));
    },
    // Soft ambient chord that slowly swells. Off until the user turns it on.
    toggleMusic() {
      if (pad) { pad.gain.gain.setTargetAtTime(0, ctx.currentTime, .3); pad.nodes.forEach(n => n.stop(ctx.currentTime + 1.5)); pad = null; return false; }
      const c = audio(), gain = c.createGain(), filter = c.createBiquadFilter(), lfo = c.createOscillator(), depth = c.createGain();
      filter.type = "lowpass"; filter.frequency.value = 700;
      gain.gain.value = 0; gain.gain.setTargetAtTime(.045, c.currentTime, 1);
      lfo.frequency.value = .08; depth.gain.value = 350;
      lfo.connect(depth).connect(filter.frequency);
      const nodes = [130.81, 196, 246.94, 329.63].map((f,i) => {
        const o = c.createOscillator();
        o.type = "sawtooth"; o.frequency.value = f; o.detune.value = i % 2 ? 7 : -7;
        o.connect(filter); o.start(); return o;
      });
      lfo.start();
      filter.connect(gain).connect(c.destination);
      pad = { gain, nodes:[...nodes, lfo] };
      return true;
    }
  };
})();
