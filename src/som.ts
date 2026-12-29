let audio: AudioContext | undefined

/** Bipe curto quando deu certo e dois graves quando algo precisa de atenção. */
export function apitar(certo: boolean) {
  navigator.vibrate?.(certo ? 40 : [60, 60, 60])
  try {
    audio ??= new AudioContext()
    for (const [atraso, nota] of certo ? [[0, 1760]] : [[0, 330], [0.16, 262]]) {
      const inicio = audio.currentTime + atraso!
      const som = new OscillatorNode(audio, { type: 'square', frequency: nota })
      const volume = new GainNode(audio, { gain: 0.05 })
      volume.gain.setTargetAtTime(0, inicio + 0.07, 0.015)
      som.connect(volume).connect(audio.destination)
      som.start(inicio)
      som.stop(inicio + 0.16)
    }
  } catch {
    // Navegador sem áudio: a tela já mostra o resultado.
  }
}
