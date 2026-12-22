// Motor de áudio: reconhece cordas e acordes do violão e gera sons de exemplo.
// Sem dependências; roda no navegador e no Node (para testes).
const Motor = (() => {
  const N = 4096;            // tamanho da janela analisada
  const MIN = 38, MAX = 88;  // semitons MIDI observados (Ré2 a Mi6)
  const freq = m => 440 * 2 ** ((m - 69) / 12);

  // Um banco de cossenos e senos por taxa de amostragem.
  const bancos = new Map();
  function banco(sr) {
    if (bancos.has(sr)) return bancos.get(sr);
    const linhas = [];
    for (let m = MIN; m <= MAX; m++) {
      const c = new Float32Array(N), s = new Float32Array(N), w = 2 * Math.PI * freq(m) / sr;
      for (let i = 0; i < N; i++) {
        const janela = (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)) * 4 / N;
        c[i] = Math.cos(w * i) * janela;
        s[i] = Math.sin(w * i) * janela;
      }
      linhas.push([c, s]);
    }
    const b = { sr, linhas, moldes: new Map() };
    bancos.set(sr, b);
    return b;
  }

  // Energia em cada semitom.
  function espectro(buf, sr) {
    return Float32Array.from(banco(sr).linhas, ([c, s]) => {
      let a = 0, b = 0;
      for (let i = 0; i < N; i++) { a += buf[i] * c[i]; b += buf[i] * s[i]; }
      return Math.hypot(a, b);
    });
  }

  function volume(buf) {
    let e = 0;
    for (const x of buf) e += x * x;
    return Math.sqrt(e / buf.length);
  }

  const raiz = v => Float32Array.from(v, x => Math.sqrt(Math.max(0, x)));
  function cosseno(a, b) {
    let ab = 0, aa = 0, bb = 0;
    for (let i = 0; i < a.length; i++) { ab += a[i] * b[i]; aa += a[i] ** 2; bb += b[i] ** 2; }
    return aa && bb ? ab / Math.sqrt(aa * bb) : 0;
  }

  // Molde esperado de um conjunto de notas: a soma dos primeiros harmônicos.
  function molde(notas, sr) {
    const b = banco(sr), chave = notas.join();
    if (b.moldes.has(chave)) return b.moldes.get(chave);
    const total = new Float32Array(MAX - MIN + 1);
    for (const n of notas) {
      const buf = new Float32Array(N), f = freq(n);
      [f < 130 ? 0.5 : 1, 0.8, 0.55, 0.35, 0.22, 0.15].forEach((peso, k) => {
        const w = 2 * Math.PI * f * (k + 1) / sr;
        if (f * (k + 1) < 1500) for (let i = 0; i < N; i++) buf[i] += peso * Math.sin(w * i + k);
      });
      espectro(buf, sr).forEach((x, i) => { total[i] += x; });
    }
    const r = raiz(total);
    b.moldes.set(chave, r);
    return r;
  }

  // opcoes: [{id, notas:[midi…]}]. Devolve a mais parecida com o som novo.
  // Se a esperada quase empata com a melhor, fica com ela: na dúvida, a favor do aluno.
  function classificar(subida, opcoes, sr, esperada) {
    const r = raiz(subida);
    const notas = opcoes.map(o => ({ id: o.id, nota: cosseno(r, molde(o.notas, sr)) })).sort((a, b) => b.nota - a.nota);
    const e = notas.findIndex(x => x.id === esperada);
    if (e > 0 && notas[e].nota > 0.45 && notas[0].nota - notas[e].nota < 0.14) notas.unshift(...notas.splice(e, 1));
    return { id: notas[0].id, nota: notas[0].nota, folga: notas[0].nota - (notas[1]?.nota ?? 0) };
  }

  // Observa o som e avisa cada toque novo, já descontando o que ainda está soando.
  class Ouvido {
    constructor(sr) { this.sr = sr; this.hist = []; this.pend = null; this.livre = 0; }
    // buf: últimas N amostras; t: milissegundos. Devolve {t, subida, opcoes→classificar} ou null.
    ouvir(buf, t) {
      const e = espectro(buf, this.sr), vol = volume(buf);
      this.vol = vol;
      this.hist.push({ t, e });
      while (this.hist.length > 2 && t - this.hist[1].t > 110) this.hist.shift();
      const antes = this.hist[0].e;
      let sobe = 0, soma = 1e-9;
      for (let i = 0; i < e.length; i++) { sobe += Math.max(0, e[i] - antes[i]); soma += e[i]; }
      if (!this.pend && t > this.livre && vol > 0.003 && sobe / soma > 0.2) this.pend = { t, antes };
      if (this.pend && t - this.pend.t >= 85) {
        const p = this.pend;
        this.pend = null;
        this.livre = t + 45;
        this.hist = [{ t, e }]; // o próximo toque é comparado com o som de agora
        const subida = e.map((x, i) => Math.max(0, x - p.antes[i]));
        // Ruído de fundo sobe por igual; corda sobe em poucos pontos.
        if (Math.max(...subida) < 3.2 * (e.slice().sort()[15] + 1e-7)) return null;
        return { t: p.t - 45, subida };
      }
      return null;
    }
  }

  // Altura exata de uma corda só, para o afinador (método YIN).
  function altura(buf, sr) {
    if (volume(buf) < 0.003) return null;
    const max = Math.floor(sr / 65), min = Math.floor(sr / 420), W = N - max;
    const d = new Float32Array(max + 1);
    let acum = 0;
    d[0] = 1;
    for (let tau = 1; tau <= max; tau++) {
      let s = 0;
      for (let i = 0; i < W; i++) { const x = buf[i] - buf[i + tau]; s += x * x; }
      acum += s;
      d[tau] = acum ? s * tau / acum : 1;
    }
    for (let tau = min; tau < max; tau++) {
      if (d[tau] < 0.15) {
        while (tau + 1 < max && d[tau + 1] < d[tau]) tau++;
        const a = d[tau - 1], b = d[tau], c = d[tau + 1], q = a - 2 * b + c;
        return sr / (tau + (q ? (a - c) / (2 * q) : 0));
      }
    }
    return null;
  }

  // Som de corda dedilhada (Karplus-Strong), para os exemplos.
  function corda(midi, sr, seg = 2, forca = 0.5, semente = 7) {
    const f = freq(midi), P = sr / f - 0.5, L = Math.floor(P), frac = P - L;
    const n = Math.floor(sr * seg), y = new Float32Array(n);
    let r = semente, ant = 0;
    for (let i = 0; i <= L; i++) {
      r = (r * 16807) % 2147483647;
      ant = 0.5 * ant + 0.5 * (r / 1073741823.5 - 1);
      y[i] = ant * forca;
    }
    for (let i = L + 2; i < n; i++) {
      const a = y[i - L] * (1 - frac) + y[i - L - 1] * frac, b = y[i - L - 1] * (1 - frac) + y[i - L - 2] * frac;
      y[i] = 0.4985 * (a + (b || 0));
    }
    return y;
  }

  return { N, freq, espectro, volume, classificar, molde, Ouvido, altura, corda };
})();
if (typeof module !== 'undefined') module.exports = Motor;
