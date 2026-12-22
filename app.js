{
const $ = (s, r = document) => r.querySelector(s), tela = $('#tela');
const SOLTAS = { 1: 64, 2: 59, 3: 55, 4: 50, 5: 45, 6: 40 };
const NOMES = { 1: 'Mi', 2: 'Si', 3: 'Sol', 4: 'Ré', 5: 'Lá', 6: 'Mi' };
const DEDOS = { 1: 'indicador', 2: 'médio', 3: 'anelar' };
// casas e dedos da 6ª para a 1ª corda; -1 = não toque
const ACORDES = {
  Em: { nome: 'Mi menor', c: [0, 2, 2, 0, 0, 0], d: [0, 1, 2, 0, 0, 0] },
  A: { nome: 'Lá maior', c: [-1, 0, 2, 2, 2, 0], d: [0, 0, 1, 2, 3, 0] },
  D: { nome: 'Ré maior', c: [-1, -1, 0, 2, 3, 2], d: [0, 0, 0, 1, 3, 2] },
  G: { nome: 'Sol maior', c: [3, 2, 0, 0, 0, 3], d: [2, 1, 0, 0, 0, 3] },
  E: { nome: 'Mi maior', c: [0, 2, 2, 1, 0, 0], d: [0, 2, 3, 1, 0, 0] },
  Am: { nome: 'Lá menor', c: [-1, 0, 2, 2, 1, 0], d: [0, 0, 2, 3, 1, 0] },
  C: { nome: 'Dó maior', c: [-1, 3, 2, 0, 1, 0], d: [0, 3, 2, 0, 1, 0] },
  Dm: { nome: 'Ré menor', c: [-1, -1, 0, 2, 3, 1], d: [0, 0, 0, 2, 3, 1] },
  A7: { nome: 'Lá com sétima', c: [-1, 0, 2, 0, 2, 0], d: [0, 0, 1, 0, 3, 0] },
};
const COR = { 1: '#c792ff', 2: '#45b8ff', 3: '#3ddc97', 4: '#f5e04a', 5: '#ffae2b', 6: '#ff6b4a' };
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  afinar: '<path d="M3.5 17a8.5 8.5 0 0 1 17 0M12 17l3.5-6"/><circle cx="12" cy="17" r="1.4"/>',
  trilha: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="11" cy="18" r="2" fill="currentColor"/>',
  batida: '<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/>',
  musica: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  troca: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
  som: '<path d="M4 9v6h4l5 4V5L8 9ZM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>',
  saber: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1ZM12 6v14"/>',
  acordes: '<path d="M5 4v16M12 4v16M19 4v16M5 4h14M5 12h14M5 20h14"/>', metronomo: '<path d="M8 3h8l4 18H4ZM12 16l6-10M6 16h12"/>', repete: '<path d="M4 12a7 7 0 0 1 12-5l3 3M19 4v6h-6M20 12a7 7 0 0 1-12 5l-3-3M5 20v-6h6"/>',
  volta: '<path d="M15 5l-7 7 7 7"/>', desce: '<path d="M6 9l6 6 6-6"/>',
};
const cordasDe = a => ACORDES[a].c.map((f, i) => ({ c: 6 - i, f, d: ACORDES[a].d[i], n: SOLTAS[6 - i] + f })).filter(x => x.f >= 0);
const ded = (txt, vezes = 1) => Array.from({ length: vezes }, () => txt.split(' ')).flat().map((x, i) => {
  const [c, f = 0] = x.split('/').map(Number);
  return { c, f, b: i, m: c >= 4 ? 'P' : { 3: 'I', 2: 'M', 1: 'A' }[c] };
});
const ODE = ded('1 1 1/1 1/3 1/3 1/1 1 2/3 2/1 2/1 2/3 1 1 2/3 2/3').map((n, i) => ({ ...n, m: '', b: i === 13 ? 13.5 : i }));
// batidas: p = posição dentro do compasso, d = direção (b baixo, c cima)
// melodia: "corda/casa:duração" com a duração em batidas (1 quando não aparece)
const mel = txt => { let b = 0; return txt.split(' ').map(x => { const [n, d = 1] = x.split(':'), [c, f = 0] = n.split('/').map(Number), o = { c, f, m: '', b }; b += +d; return o; }); };
const BRILHA = mel('3 3 2/3 2/3 1 1 2/3:2 2/1 2/1 2 2 3/2 3/2 3:2 2/3 2/3 2/1 2/1 2 2 3/2:2 2/3 2/3 2/1 2/1 2 2 3/2:2 3 3 2/3 2/3 1 1 2/3:2 2/1 2/1 2 2 3/2 3/2 3:2');
const FRERE = mel('3 3/2 2 3 3 3/2 2 3 2 2/1 2/3:2 2 2/1 2/3:2 2/3:.5 1:.5 2/3:.5 2/1:.5 2 3 2/3:.5 1:.5 2/3:.5 2/1:.5 2 3 3 4 3:2 3 4 3:2');
const JINGLE = mel('2 2 2:2 2 2 2:2 2 2/3 3:1.5 3/2:.5 2:4 2/1 2/1 2/1:1.5 2/1:.5 2/1 2 2 2:.5 2:.5 2 3/2 3/2 2 3/2:2 2/3:2');
const seta = txt => txt.split(' ').map(x => ({ p: +x.slice(1), d: x[0] }));
const BAIXO4 = seta('b0 b1 b2 b3'), BAIXO3 = seta('b0 b1 b2'), ROCK = seta('b0 b1 c1.5 c2.5 b3 c3.5'), BAIAO = seta('b0 b1 c1.5');
// transforma compassos em toques; o acorde só é conferido na primeira batida dele em cada compasso
const montar = a => a.compassos.flatMap((comp, k) => {
  const ac = comp.split(' ');
  let ant = '';
  return a.padrao.map(({ p, d }) => { const x = ac[Math.min(ac.length - 1, Math.floor(p))], marca = x !== ant; ant = x; return { b: k * a.tempos + p, a: x, d, marca, inicio: p === 0 }; });
});
const AULAS = [
  { id: 'afinar', tipo: 'afinar', nome: 'Afinar o violão', sub: 'As seis cordas no lugar', txt: 'Toque uma corda por vez, sozinha, e gire a tarraxa bem devagar até a agulha entrar no verde. Se a corda ficar dura demais, pare e afrouxe.' },
  { id: 'soltas', tipo: 'trilha', nome: 'Primeiro dedilhado', sub: 'Quatro cordas soltas, sem mão esquerda', notas: ded('6 3 2 1', 4), txt: 'Cada dedo da mão direita cuida de uma corda: polegar (P) na 6ª, indicador (I) na 3ª, médio (M) na 2ª e anelar (A) na 1ª. Toque a corda quando a bolinha chegar na linha amarela.' },
  { id: 'em', tipo: 'acorde', a: 'Em', nome: 'Primeiro acorde: Em', sub: 'Mi menor, com dois dedos', txt: 'Ponha o dedo 1 na 5ª corda e o dedo 2 na 4ª, os dois na segunda casa. Aperte com a ponta do dedo, perto do ferrinho.' },
  { id: 'em-dedilhado', tipo: 'trilha', nome: 'Dedilhar com o Em', sub: 'O polegar passeia pelas cordas graves', notas: ded('6 3 2 1 5/2 3 2 1 4/2 3 2 1 5/2 3 2 1'), txt: 'Deixe o Em montado o tempo todo. O número 2 na bolinha é a casa que sua mão esquerda já está apertando. Só o polegar muda de corda.' },
  { id: 'la', tipo: 'acorde', a: 'A', nome: 'Segundo acorde: A', sub: 'Lá maior, três dedos juntos', txt: 'Os três dedos ficam lado a lado na segunda casa: 1 na 4ª corda, 2 na 3ª e 3 na 2ª. Não toque a 6ª corda.' },
  { id: 'troca-em-a', tipo: 'troca', par: ['Em', 'A'], meta: 15, nome: 'Trocar Em e A', sub: 'Meta: 15 trocas em um minuto', txt: 'Do Em para o A, os dedos 1 e 2 descem juntos uma corda, em direção às finas, e o 3 entra. Monte o acorde, toque uma vez para baixo e vá para o próximo.' },
  { id: 'ode', tipo: 'trilha', nome: 'Primeira melodia', sub: 'Ode à Alegria, em duas cordas', notas: ODE, txt: 'A bolinha mostra a casa: 0 é corda solta, 1 é a primeira casa, 3 é a terceira. Use só as duas cordas mais finas.' },

  { id: 'soltas-2', tipo: 'trilha', nome: 'Vai e volta', sub: 'O dedilhado que sobe e desce', notas: ded('6 3 2 1 2 3', 4), txt: 'Mesmas cordas de antes, só que agora os dedos voltam: P, I, M, A, M, I. Mantenha o tempo igual entre todas as notas.' },
  { id: 'vai-e-volta', tipo: 'trilha', nome: 'Em e A no compasso', sub: 'Quatro batidas em cada acorde', tempos: 4, padrao: BAIXO4, compassos: ['Em', 'Em', 'A', 'A', 'Em', 'A', 'Em'], txt: 'Toque para baixo, uma vez por batida. Na quarta batida, já vá tirando os dedos para o próximo acorde.' },
  { id: 'brilha', tipo: 'trilha', nome: 'Brilha, brilha, estrelinha', sub: 'Melodia tradicional, em três cordas', notas: BRILHA, txt: 'Dedo 1 para a primeira casa, dedo 2 para a segunda e dedo 3 para a terceira. A mão esquerda não sai do lugar.' },
  { id: 'frere', tipo: 'trilha', nome: 'Frère Jacques', sub: 'Canção tradicional francesa', notas: FRERE, txt: 'Cada pedaço aparece duas vezes. No terceiro, as notas são duas vezes mais rápidas: treine esse trecho separado antes.' },
  { id: 'jingle', tipo: 'trilha', nome: 'Jingle Bells', sub: 'O refrão, nota por nota', notas: JINGLE, txt: 'Quase tudo acontece na 2ª corda. Deixe as notas longas soarem até o fim.' },
  { id: 'jingle-acordes', tipo: 'trilha', nome: 'Jingle Bells, acordes', sub: 'O refrão com G, C, A e D', tempos: 4, padrao: BAIXO4, compassos: ['G', 'G', 'G', 'G', 'C', 'G', 'A', 'D', 'G', 'G', 'G', 'G', 'C', 'G', 'D', 'G'], txt: 'Uma batida para baixo em cada tempo. Os acordes duram um compasso inteiro, então dá tempo de preparar a troca.' },
  { id: 'saber-cordas', tipo: 'saber', nome: 'O nome das cordas', sub: 'Seis cordas, seis nomes', txt: 'Da mais grossa para a mais fina: Mi, Lá, Ré, Sol, Si, Mi. A primeira e a última têm o mesmo nome, mas uma é grave e a outra é aguda.', q: [['Qual é a corda mais grossa?', '6ª, Mi', '1ª, Mi', '5ª, Lá'], ['Como se chama a 5ª corda?', 'Lá', 'Ré', 'Sol'], ['Qual corda se chama Sol?', '3ª', '4ª', '2ª'], ['Qual é o nome da 2ª corda?', 'Si', 'Mi', 'Ré'], ['Quais cordas têm o mesmo nome?', '1ª e 6ª', '2ª e 5ª', '3ª e 4ª']] },
  { id: 'saber-cifras', tipo: 'saber', nome: 'Ler cifras', sub: 'As letras que dizem o acorde', txt: 'Cada letra é uma nota: A é Lá, B é Si, C é Dó, D é Ré, E é Mi, F é Fá e G é Sol. Um “m” depois da letra quer dizer menor.', q: [['O que é um G?', 'Sol maior', 'Ré maior', 'Si maior'], ['Como se escreve Lá menor?', 'Am', 'A', 'Lm'], ['Que acorde é C?', 'Dó maior', 'Ré maior', 'Si menor'], ['Como se escreve Mi menor?', 'Em', 'E', 'Mm'], ['Que letra é Ré?', 'D', 'R', 'B']] },
  { id: 'saber-casas', tipo: 'saber', nome: 'Tom e semitom', sub: 'A distância entre as casas', txt: 'Andar uma casa no braço é um semitom. Duas casas são um tom. Por isso a 5ª casa da 6ª corda soa igual à 5ª corda solta: são cinco semitons, de Mi até Lá.', q: [['Uma casa é…', 'Um semitom', 'Um tom', 'Uma oitava'], ['Um tom são quantas casas?', 'Duas', 'Uma', 'Três'], ['A 5ª casa da 6ª corda soa igual a…', '5ª corda solta', '4ª corda solta', '1ª corda solta'], ['De Mi para Fá é…', 'Um semitom', 'Um tom', 'Dois tons'], ['Subir casas em direção ao corpo do violão deixa o som…', 'Mais agudo', 'Mais grave', 'Igual']] },

  { id: 're', tipo: 'acorde', a: 'D', nome: 'Terceiro acorde: D', sub: 'Ré maior, um triângulo nas cordas finas', txt: 'Dedo 1 na 3ª corda e dedo 2 na 1ª, os dois na segunda casa. Dedo 3 na 2ª corda, terceira casa. Toque só da 4ª corda para baixo.' },
  { id: 'batida-1', tipo: 'trilha', nome: 'Primeira batida', sub: 'Só para baixo, com Em, A e D', tempos: 4, padrao: BAIXO4, compassos: ['Em', 'Em', 'A', 'A', 'D', 'D', 'Em'], txt: 'Passe a mão por todas as cordas do acorde, de cima para baixo, uma vez por batida. A seta mostra a direção. Conte 1, 2, 3, 4 em voz baixa.' },
  { id: 'troca-a-d', tipo: 'troca', par: ['A', 'D'], meta: 15, nome: 'Trocar A e D', sub: 'Meta: 15 trocas em um minuto', txt: 'Tire a mão inteira e monte o próximo acorde no ar antes de encostar nas cordas. Devagar e limpo vale mais que rápido.' },
  { id: 'sol', tipo: 'acorde', a: 'G', nome: 'Quarto acorde: G', sub: 'Sol maior, com a mão bem aberta', txt: 'Dedo 1 na 5ª corda, segunda casa. Dedo 2 na 6ª e dedo 3 na 1ª, os dois na terceira casa. As três cordas do meio ficam soltas.' },
  { id: 'troca-d-g', tipo: 'troca', par: ['D', 'G'], meta: 15, nome: 'Trocar D e G', sub: 'Meta: 15 trocas em um minuto', txt: 'É a troca mais difícil até aqui. No G, ponha primeiro os dedos 2 e 1 nas cordas grossas e depois o 3.' },
  { id: 'parabens', tipo: 'trilha', nome: 'Parabéns pra você', sub: 'Sua primeira música inteira, com D, A e G', tempos: 3, padrao: BAIXO3, compassos: ['D', 'A', 'A', 'D', 'D', 'G', 'D D A', 'D'], txt: 'É uma valsa: conte 1, 2, 3. O começo da letra, “para”, vem antes da primeira batida. No penúltimo compasso, o A entra só na última batida.' },
  { id: 'batida-2', tipo: 'trilha', nome: 'Batida com subida', sub: 'A batida que serve para muita música', tempos: 4, padrao: ROCK, compassos: ['Em', 'Em', 'Em', 'Em'], txt: 'Baixo, baixo, cima, cima, baixo, cima. A mão não para de balançar: às vezes ela passa sem tocar nas cordas. Na subida, pegue só as cordas finas.' },
  { id: 'asa-branca', tipo: 'trilha', nome: 'Asa Branca', sub: 'De Luiz Gonzaga, com D, G e A', tempos: 2, padrao: BAIAO, compassos: ['D', 'D', 'D', 'G', 'G', 'D', 'A', 'D', 'D', 'D', 'D', 'G', 'G', 'A', 'A', 'D'], txt: 'Acompanhamento simplificado, para você cantar por cima. Cada compasso tem duas batidas: uma para baixo, depois baixo e cima mais rápidos.' },

  { id: 'mi', tipo: 'acorde', a: 'E', nome: 'Quinto acorde: E', sub: 'Mi maior', txt: 'Dedo 1 na 3ª corda, primeira casa. Dedo 2 na 5ª e dedo 3 na 4ª, os dois na segunda casa. Pode tocar as seis cordas.' },
  { id: 'la-menor', tipo: 'acorde', a: 'Am', nome: 'Sexto acorde: Am', sub: 'O mesmo desenho do E, uma corda abaixo', txt: 'Dedo 1 na 2ª corda, primeira casa. Dedo 2 na 4ª e dedo 3 na 3ª, os dois na segunda casa. Não toque a 6ª corda.' },
  { id: 'troca-e-am', tipo: 'troca', par: ['E', 'Am'], meta: 25, nome: 'Trocar E e Am', sub: 'Meta: 25 trocas em um minuto', txt: 'A mão não muda de forma. Mova os três dedos juntos, uma corda em direção às finas.' },
  { id: 'do', tipo: 'acorde', a: 'C', nome: 'Sétimo acorde: C', sub: 'Dó maior, um dedo em cada casa', txt: 'Dedo 1 na 2ª corda, primeira casa. Dedo 2 na 4ª, segunda casa. Dedo 3 na 5ª, terceira casa. Não toque a 6ª corda.' },
  { id: 'troca-am-c', tipo: 'troca', par: ['Am', 'C'], meta: 20, nome: 'Trocar Am e C', sub: 'Meta: 20 trocas em um minuto', txt: 'Os dedos 1 e 2 ficam parados. Só o dedo 3 anda.' },
  { id: 'quatro-acordes', tipo: 'trilha', nome: 'Quatro acordes sem parar', sub: 'G, D, Em e C, base de muita música', tempos: 4, padrao: ROCK, compassos: ['G', 'D', 'Em', 'C', 'G', 'D', 'Em', 'C', 'G'], txt: 'Se um acorde sair feio, siga em frente: a mão direita não para. Baixe a velocidade até conseguir ir do começo ao fim.' },
];

// cada missão: aprender, treinar e fechar com algo que soa como música
const CAMINHOS = [
  { id: 'ritmo', nome: 'Ritmo', missoes: [
    ['Primeiro acorde', ['afinar', 'em', 'em-dedilhado']], ['Dois acordes', ['la', 'troca-em-a', 'vai-e-volta']], ['Três acordes', ['re', 'troca-a-d', 'batida-1']],
    ['A valsa', ['sol', 'troca-d-g', 'parabens']], ['O balanço', ['batida-2', 'asa-branca']], ['Mão que não erra', ['mi', 'la-menor', 'troca-e-am']], ['Quatro acordes', ['do', 'troca-am-c', 'quatro-acordes', 'jingle-acordes']]] },
  { id: 'melodia', nome: 'Melodia', missoes: [['Dedos soltos', ['soltas', 'soltas-2']], ['Duas cordas', ['ode']], ['Três cordas', ['brilha', 'frere']], ['Refrão', ['jingle']]] },
  { id: 'teoria', nome: 'Teoria', missoes: [['O básico em cinco minutos', ['saber-cordas', 'saber-cifras', 'saber-casas']]] },
];
const MUSICAS = [['ode', 1], ['brilha', 1], ['parabens', 1], ['frere', 2], ['jingle', 2], ['asa-branca', 2], ['jingle-acordes', 3]];
const DESAFIOS = [['soltas-2', 70], ['ode', 70], ['brilha', 70], ['parabens', 60], ['jingle', 80], ['asa-branca', 60]];
const aulaDe = id => AULAS.find(a => a.id === id);
const idsDe = c => c.missoes.flatMap(m => m[1]);

// ---------- memória: neste aparelho e, quando disponível, no app ----------
let mem = { licoes: {}, dias: [], min: {}, perfil: null, caminho: 'ritmo', desafio: {}, bpm: 50, modo: 'espera' }, db = null;
try { mem = { ...mem, ...JSON.parse(localStorage.getItem('violao-v1') || '{}') }; } catch { /* sem memória local */ }
const guardar = () => { try { localStorage.setItem('violao-v1', JSON.stringify(mem)); } catch { /* segue sem guardar */ } };
const limpa = x => ({ e: Math.min(3, Math.max(0, Number(x?.e) || 0)), melhor: Number(x?.melhor) || 0, pts: Number(x?.pts) || 0 });
async function ligarDb() {
  try {
    db = await window.claude?.use?.('db');
    if (!db) return;
    const [s, ds] = await Promise.all([db.collection('licoes').get(), db.collection('dias').get()]);
    let mudou = false;
    ds.docs.forEach(d => { const x = d.data(), m = Number(x.min) || 0; if (x.treinou && !mem.dias.includes(d.id)) { mem.dias.push(d.id); mudou = true; } if (m > (mem.min[d.id] || 0)) { mem.min[d.id] = m; mudou = true; } });
    const pf = await db.doc('perfil/eu').get();
    if (pf.exists && !mem.perfil) { const x = pf.data(); mem.perfil = { nivel: +x.nivel || 0, alvo: String(x.alvo), meta: +x.meta || 10, canhoto: !!x.canhoto }; mudou = true; }
    s.docs.forEach(d => {
      const v = limpa(d.data()), meu = mem.licoes[d.id];
      if (!meu || v.e > meu.e || v.melhor > meu.melhor) { mem.licoes[d.id] = { e: Math.max(v.e, meu?.e || 0), melhor: Math.max(v.melhor, meu?.melhor || 0), pts: Math.max(v.pts, meu?.pts || 0) }; mudou = true; }
    });
    if (mudou) { guardar(); if (rota() === 'aulas' && !entrando) abrir(); }
  } catch { db = null; }
}
const dia = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hojeId = () => dia(new Date());
const gravarDia = () => db?.doc('dias/' + hojeId()).set({ treinou: mem.dias.includes(hojeId()), min: Math.round((mem.min[hojeId()] || 0) * 10) / 10 }).catch(() => {});
// tempo de treino: só conta dentro de uma aula, com a tela à vista e mexida ou som no último minuto
let vivo = 0, conta = 0;
['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { vivo = performance.now(); }, true));
setInterval(() => {
  if (!document.body.classList.contains('aulando') || document.hidden || performance.now() - vivo > 60000) return;
  mem.min[hojeId()] = (mem.min[hojeId()] || 0) + 5 / 60; guardar();
  if (++conta % 12 === 0) gravarDia();
}, 5000);
const semana = () => { const d = new Date(); return dia(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7)); };
function registrar(id, e, melhor, comMic, pts = 0) {
  const v = limpa(mem.licoes[id]);
  mem.licoes[id] = { e: Math.max(v.e, e), melhor: Math.max(v.melhor, melhor), pts: Math.max(v.pts, pts) };
  const h = dia(new Date());
  if (!mem.dias.includes(h)) { mem.dias.push(h); gravarDia(); }
  guardar();
  db?.doc('licoes/' + id).set({ ...mem.licoes[id], ultimo: melhor, comMic, quando: new Date().toISOString() }).catch(() => {});
}

// ---------- som ----------
let ctx = null, fluxo = null, analise = null, laco = 0, surdoAte = 0, aoOuvir = null, aoSoar = null, ouvido = null;
const audio = () => { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); return ctx; };
const tons = new Map();
let tocando = [];
let saida = null;
function tocar(notas) { // [{n, s: segundos, g: volume, d: duração}]
  const a = audio();
  if (!saida) { saida = a.createDynamicsCompressor(); saida.connect(a.destination); }
  const t0 = a.currentTime + 0.06;
  let fim = 0;
  notas.forEach(({ n, s = 0, g = 0.5, d = 0 }) => {
    if (!tons.has(n)) { const y = Motor.corda(n, a.sampleRate, 2.4), b = a.createBuffer(1, y.length, a.sampleRate); b.copyToChannel(y, 0); tons.set(n, b); }
    const f = a.createBufferSource(), v = a.createGain();
    f.buffer = tons.get(n); v.gain.value = g; f.connect(v).connect(saida); f.start(t0 + s);
    if (d) v.gain.setTargetAtTime(0, t0 + s + d, 0.03);
    tocando.push(f); fim = Math.max(fim, s);
  });
  surdoAte = performance.now() + (fim + 1.6) * 1000; // não ouvir a si mesmo
}
const calar = () => { tocando.forEach(f => { try { f.stop(); } catch { /* já parou */ } }); tocando = []; surdoAte = Math.min(surdoAte, performance.now() + 250); };
const bater = a => tocar(cordasDe(a).map((x, i) => ({ n: x.n, s: i * 0.03, g: 0.3 })));

function avisar(t) { const p = $('#aviso'); p.textContent = t || ''; p.hidden = !t; }
function pintarMic() {
  const b = $('#mic'); b.setAttribute('aria-pressed', String(!!fluxo));
  $('span', b).textContent = fluxo ? 'Ouvindo você' : 'Ligar microfone';
}
function desligar() { clearInterval(laco); fluxo?.getTracks().forEach(t => t.stop()); fluxo = null; pintarMic(); }
async function ligar() {
  if (fluxo) return true;
  avisar('');
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', 'NotAllowedError');
    fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (e) {
    fluxo = null; pintarMic();
    avisar(e.name === 'NotFoundError' ? 'Não achei um microfone neste aparelho.' : SITE ? 'O microfone não abriu. Toque no cadeado ao lado do endereço, permita o microfone e tente de novo. Dá para treinar sem ele, marcando você mesmo.' : 'O microfone não abriu. No aplicativo do Claude ele não funciona: abra este link no Chrome do celular. Se você acabou de permitir no Chrome, espere a página recarregar e toque de novo. Dá para treinar sem ele, marcando você mesmo.');
    return false;
  }
  const a = audio();
  analise = a.createAnalyser(); analise.fftSize = Motor.N;
  a.createMediaStreamSource(fluxo).connect(analise);
  fluxo.getTracks()[0].onended = () => { desligar(); abrir(); };
  ouvido = new Motor.Ouvido(a.sampleRate);
  const buf = new Float32Array(Motor.N);
  laco = setInterval(() => {
    const t = performance.now();
    if (t < surdoAte) { ouvido = new Motor.Ouvido(a.sampleRate); return; }
    analise.getFloatTimeDomainData(buf);
    if (aoSoar) { aoSoar(Motor.altura(buf, a.sampleRate)); $('#mic').style.setProperty('--v', Math.min(8, Motor.volume(buf) * 90) + 'px'); return; }
    const r = ouvido.ouvir(buf, t);
    $('#mic').style.setProperty('--v', Math.min(8, ouvido.vol * 90) + 'px');
    if (r) vivo = t;
    if (r && aoOuvir) aoOuvir(r, (ops, esperada) => Motor.classificar(r.subida, ops, a.sampleRate, esperada));
  }, 25);
  pintarMic();
  return true;
}
$('#mic').onclick = async () => { if (fluxo) desligar(); else await ligar(); abrir(); };

// ---------- desenhos ----------
const estrelas = n => `<span class="est" role="img" aria-label="${n} de 3 estrelas">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}"><path d="M12 2.5l2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.4-6 3.4 1.3-6.7-5-4.6 6.8-.8z"/></svg>`).join('')}</span>`;
function desenho(a, foco = 0, prontas = []) {
  const { c, d, nome } = ACORDES[a], X = i => mem.perfil?.canhoto ? 134 - i * 22 : 24 + i * 22;
  return `<svg class="ac" viewBox="0 0 158 184" role="img" aria-label="Acorde ${a}, ${nome}"><text x="79" y="26" text-anchor="middle" font-size="28" font-weight="800" fill="#fff">${a}</text>
  <rect x="24" y="54" width="110" height="114" fill="#ffffff0d"/>
  ${[1, 2, 3].map(k => `<path d="M24 ${54 + k * 38}H134" stroke="#ffffff30" stroke-width="1.5"/>`).join('')}
  ${c.map((f, i) => { const k = 6 - i, on = !foco || k === foco || prontas.includes(k); return `<path d="M${X(i)} 54V168" stroke="${f < 0 ? '#ffffff26' : COR[k]}" stroke-opacity="${on ? 1 : 0.3}" stroke-width="${k === foco ? 5 : 3.2 - i * 0.35}"/>${f <= 0 ? `<text x="${X(i)}" y="46" text-anchor="middle" font-size="15" font-weight="600" fill="${f ? '#8e879d' : '#fff'}">${f ? '×' : 'o'}</text>` : ''}`; }).join('')}
  <path d="M22 54H136" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  ${c.map((f, i) => { const k = 6 - i; return f > 0 ? `<circle cx="${X(i)}" cy="${35 + f * 38}" r="12.5" fill="${prontas.includes(k) ? '#fff' : COR[k]}"/><text x="${X(i)}" y="${40.5 + f * 38}" text-anchor="middle" font-size="16" font-weight="800" fill="#17131d">${d[i]}</text>` : ''; }).join('')}</svg>`;
}
const CAPA = `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Violão"><g transform="rotate(-24 200 150)">
<path d="M-120 176C-124 70-40 22 44 50C96 68 112 60 158 58C226 55 254 96 254 160C254 226 226 266 158 262C112 260 96 250 44 270C-40 300-116 276-120 176Z" fill="#2a0b12"/>
<path d="M-108 176C-112 80-36 36 40 62C96 80 112 72 158 70C216 67 242 104 242 160C242 216 216 254 158 250C112 248 96 238 40 258C-36 284-104 264-108 176Z" fill="#7a1a22"/>
<path d="M-108 176C-112 80-36 36 40 62C96 80 112 72 158 70C216 67 242 104 242 160C160 150 20 170-108 176Z" fill="#96252a"/>
<circle cx="150" cy="160" r="50" fill="#ffc93d"/><circle cx="150" cy="160" r="43" fill="#2a0b12"/><circle cx="150" cy="160" r="37" fill="#12060a"/>
<path d="M186 130H620V190H186Z" fill="#1d1420"/><path d="M186 182H620V190H186Z" fill="#0d080f"/>
${[222, 262, 300, 336, 370, 402, 432, 460, 486].map(x => `<path d="M${x} 130V190" stroke="#ffffff59" stroke-width="2.5"/>`).join('')}${[281, 353, 416].map(x => `<circle cx="${x}" cy="160" r="4" fill="#fff"/>`).join('')}
<rect x="-34" y="112" width="24" height="96" rx="8" fill="#2a0b12"/>
${[6, 5, 4, 3, 2, 1].map((k, i) => `<path d="M-24 ${136 + i * 9.6}H620" stroke="${COR[k]}" stroke-width="${3.8 - i * 0.4}"/>`).join('')}</g></svg>`;

// ---------- telas ----------
let sair = null, parte = 0, entrando = false;
const rota = () => location.hash.slice(1) || 'aulas';
function abrir() {
  sair?.(); sair = null; entrando = false; aoOuvir = aoSoar = null; calar();
  const r = rota(), aula = AULAS.find(a => 'aula-' + a.id === r), ac = Object.keys(ACORDES).find(a => 'acorde-' + a === r);
  document.querySelectorAll('nav a').forEach(a => { const k = a.hash.slice(1); if (k === r || (k === 'ferramentas' && ['afinador', 'acordes', 'metronomo'].includes(r))) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.body.classList.toggle('aulando', !!(aula || ac));
  if (aula) TIPOS[aula.tipo](aula);
  else if (ac) TIPOS.acorde({ a: ac, nome: `${ac}, ${ACORDES[ac].nome}`, volta: 'acordes', txt: cordasDe(ac).filter(x => x.f).map(x => `Dedo ${x.d} (${DEDOS[x.d]}) na ${x.c}ª corda, casa ${x.f}`).join('. ') + '.' });
  else if (r === 'afinador') TIPOS.afinar({ nome: 'Afinador', volta: 'ferramentas', txt: 'Toque uma corda por vez. Se o app confundir a corda, toque no nome dela para fixar.' });
  else if (r === 'acordes') telaAcordes();
  else if (TELAS[r]) TELAS[r]();
  else if (!mem.perfil && !Object.keys(mem.licoes).length) entrada();
  else telaAulas();
}
addEventListener('hashchange', () => { avisar(''); parte = 0; abrir(); scrollTo(0, 0); });

const tipoDe = a => a.tipo !== 'trilha' ? a.tipo : MUSICAS.some(m => m[0] === a.id) ? 'musica' : a.compassos ? 'batida' : 'trilha';
const feita = id => !!mem.licoes[id]?.e;
const caminhoDe = id => CAMINHOS.find(c => idsDe(c).includes(id));
const seguinte = id => { const c = caminhoDe(id), l = c ? idsDe(c) : []; return aulaDe(l[l.indexOf(id) + 1]); };
// quem já toca começa mais adiante; nada fica trancado
function proxima(c) {
  const ini = c.id === 'ritmo' ? [0, 2, 4][mem.perfil?.nivel || 0] : c.id === 'melodia' ? [0, 1, 2][mem.perfil?.nivel || 0] : 0;
  const l = c.missoes.slice(ini).flatMap(m => m[1]);
  return aulaDe(l.find(x => !feita(x)) || idsDe(c).find(x => !feita(x)) || idsDe(c).at(-1));
}
const TOCA = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8Z" fill="currentColor"/></svg>';
function desafioDaSemana() { const s = semana(), n = Math.round(Date.parse(s + 'T12:00:00Z') / 6048e5), [id, bpm] = DESAFIOS[n % DESAFIOS.length]; return { s, id, bpm, a: aulaDe(id), rec: mem.desafio.s === s ? mem.desafio.pts : 0 }; }
// versão do site: instala como aplicativo e abre sem internet
const SITE = document.documentElement.hasAttribute('data-site');
let convite = null;
if (SITE) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; if (rota() === 'voce') abrir(); });
  addEventListener('appinstalled', () => { convite = null; if (rota() === 'voce') abrir(); });
  navigator.serviceWorker?.register('sw.js').catch(() => {});
}
const lado = t => mem.perfil?.canhoto ? t.replace(/esquerda|direita/g, x => x === 'direita' ? 'esquerda' : 'direita') : t; // canhoto troca as mãos
function telaAulas() {
  const c = CAMINHOS.find(x => x.id === mem.caminho) || CAMINHOS[0], prox = proxima(c), n = idsDe(c).filter(feita).length, hoje = new Date();
  const seg = semana().split('-').map(Number), meta = mem.perfil?.meta || 10, min = Math.floor(mem.min[hojeId()] || 0), f = Math.min(1, (mem.min[hojeId()] || 0) / meta);
  const dias = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((l, i) => { const d = dia(new Date(seg[0], seg[1] - 1, seg[2] + i)); return { l, foi: mem.dias.includes(d), hoje: d === dia(hoje) }; });
  const PASSO = 116, X = i => [15, 85][i % 2], des = desafioDaSemana(), livre = c.id !== 'teoria' || MUSICAS.filter(m => feita(m[0])).length >= 3;
  tela.innerHTML = `<section class="capa"><div><p>${n === idsDe(c).length ? 'Caminho completo. Repita e ganhe estrelas' : n ? 'Continue de onde parou' : 'Comece por aqui'}</p><h1>${prox.nome}</h1></div>${CAPA}<a class="bt claro" href="#aula-${prox.id}">${TOCA}${n ? 'Continuar' : 'Começar'}</a></section>
  <section class="semana"><div class="anel" role="img" aria-label="${min} de ${meta} minutos hoje"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/><circle cx="40" cy="40" r="34" pathLength="100" stroke-dasharray="${f * 100} 100" class="on"/></svg><b>${min}</b></div><div><p>${f >= 1 ? 'Meta de hoje cumprida' : `Meta de hoje: ${meta} minutos`}</p><div class="dias">${dias.map(d => `<span class="${d.foi ? 'foi ' : ''}${d.hoje ? 'hoje' : ''}"><i></i>${d.l}</span>`).join('')}</div></div></section>
  <a class="desafio" href="#aula-${des.id}" data-des="1"><span><small>Desafio da semana</small><b>${des.a.nome}</b><small>${des.rec ? `Seu recorde: ${des.rec} pontos` : `No ritmo, a ${des.bpm} batidas por minuto`}</small></span>${ic(IC.musica)}</a>
  <div class="caminhos" role="group" aria-label="Caminhos">${CAMINHOS.map(x => `<button data-cam="${x.id}" aria-pressed="${x === c}">${x.nome}</button>`).join('')}</div>
  ${livre ? '' : '<p class="nota">A teoria combina melhor depois de três músicas tocadas. Se quiser espiar agora, fique à vontade.</p>'}
  ${c.missoes.map(([nome, ids], bi) => { const as = ids.map(aulaDe), k = as.filter(a => feita(a.id)).length; return `<section class="bloco"><div><h2>${nome}</h2><span>${k === as.length ? 'Missão completa' : `${k} de ${as.length}`}</span></div><div class="trilha lista" style="height:${as.length * PASSO}px"><svg viewBox="0 0 100 ${as.length * PASSO}" preserveAspectRatio="none" aria-hidden="true">${as.slice(1).map((a, i) => { const y = PASSO * (i + 0.5); return `<path d="M${X(i)} ${y}C${X(i)} ${y + 62} ${X(i + 1)} ${y + 54} ${X(i + 1)} ${y + PASSO}" stroke="${feita(as[i].id) ? '#ff5a36' : '#35303f'}" stroke-width="7" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`; }).join('')}</svg>
  ${as.map((a, i) => `<a class="no ${i % 2 ? 'dir' : ''} ${feita(a.id) ? 'feita' : a === prox ? 'agora' : ''}" style="--k:${COR[6 - (bi + i) % 6]};top:${PASSO * (i + 0.5)}px;${i % 2 ? 'right' : 'left'}:calc(15% - 37px);max-width:calc(85% + 8px)" href="#aula-${a.id}"><em>${a.tipo === 'acorde' ? a.a : ic(IC[tipoDe(a)])}</em><span><b>${a.nome}</b>${feita(a.id) ? estrelas(limpa(mem.licoes[a.id]).e) : `<small>${lado(a.sub)}</small>`}</span></a>`).join('')}</div></section>`; }).join('')}`;
  tela.onclick = e => {
    const k = e.target.closest('[data-cam]')?.dataset.cam;
    if (k) { mem.caminho = k; guardar(); const y = scrollY; abrir(); scrollTo(0, y); }
    if (e.target.closest('[data-des]')) { mem.modo = 'ritmo'; mem.bpm = des.bpm; guardar(); }
  };
  sair = () => { tela.onclick = null; };
}
const grava = () => { guardar(); db?.doc('perfil/eu').set({ ...mem.perfil }).catch(() => {}); };
function entrada() { // cinco perguntas curtas e já começa a tocar
  entrando = true;
  document.body.classList.add('aulando');
  const pf = { nivel: 0, alvo: 'ritmo', meta: 10, canhoto: false }, P = [
    ['nivel', 'Você já toca alguma coisa?', [[0, 'Nunca toquei', 'Começamos pela primeira corda'], [1, 'Sei uns acordes', 'Pulamos os dois primeiros'], [2, 'Já toco músicas', 'Vamos direto para as batidas']]],
    ['alvo', 'O que você quer fazer primeiro?', [['ritmo', 'Acompanhar músicas', 'Acordes e batidas'], ['melodia', 'Tocar melodias', 'Dedilhado, nota por nota']]],
    ['meta', 'Quanto tempo por dia?', [[5, '5 minutos', 'Para dias corridos'], [10, '10 minutos', 'Um bom começo'], [20, '20 minutos', 'Para avançar mais rápido']]],
    ['canhoto', 'Como você segura o violão?', [[false, 'Destro', 'Mão esquerda no braço'], [true, 'Canhoto', 'Mão direita no braço']]],
  ];
  let k = -1;
  const mostra = () => {
    if (k < 0) tela.innerHTML = `<section class="ola">${CAPA}<div><h1>Do zero à primeira música</h1><p>Quatro perguntas rápidas e você já começa a tocar.</p><button class="claro" id="vai">Vamos lá</button></div></section>`;
    else if (k < P.length) { const [c, t, ops] = P[k]; tela.innerHTML = `<section class="aula pergunta"><div class="topo"><button class="volta" id="tras" aria-label="Voltar">${ic(IC.volta)}</button><div class="barra" role="img" aria-label="Pergunta ${k + 1} de ${P.length}"><i style="width:${(k + 1) / P.length * 100}%"></i></div></div><h1>${t}</h1>${ops.map((o, i) => `<button class="opcao" data-i="${i}"><b>${o[1]}</b><small>${o[2]}</small></button>`).join('')}</section>`; }
    else {
      mem.perfil = pf; mem.caminho = pf.alvo; grava();
      const c = CAMINHOS.find(x => x.id === pf.alvo), p = proxima(c);
      tela.innerHTML = `<section class="aula pergunta"><h1>Seu plano está pronto</h1><p>${pf.meta} minutos por dia, no caminho ${c.nome}. Você pode mudar tudo depois.</p><a class="bt cheio" href="#aula-afinar">Afinar o violão agora</a><a class="bt" href="#aula-${p.id === 'afinar' ? 'em' : p.id}">Já está afinado</a><button id="depois2">Estou sem o violão, quero só olhar</button></section>`;
      $('#depois2').onclick = abrir;
    }
    if ($('#vai')) $('#vai').onclick = () => { k = 0; mostra(); };
    if ($('#tras')) $('#tras').onclick = () => { k--; mostra(); };
    document.querySelectorAll('.opcao').forEach(b => { b.onclick = () => { pf[P[k][0]] = P[k][2][b.dataset.i][0]; k++; mostra(); }; });
    scrollTo(0, 0);
  };
  mostra();
}
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const TELAS = {
  musicas() {
    let nivel = 0, busca = '';
    tela.innerHTML = `<section class="aula"><h1>Músicas</h1><input id="busca" type="search" placeholder="Buscar música" aria-label="Buscar música" autocomplete="off"><div class="caminhos junto" role="group" aria-label="Nível">${['Todas', 'Fácil', 'Média', 'Difícil'].map((t, i) => `<button data-n="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div><div id="achadas" class="faixas"></div>${SITE ? '' : '<p class="nota">Quer tocar outra? Peça ao Claude na conversa do projeto: ele monta o acompanhamento e coloca aqui.</p>'}</section>`;
    const lista = () => {
      const l = MUSICAS.map(([id, n]) => ({ a: aulaDe(id), n })).filter(x => (!nivel || x.n === nivel) && semAcento(x.a.nome).includes(semAcento(busca.trim())));
      $('#achadas').innerHTML = l.map(({ a, n }) => `<a href="#aula-${a.id}" style="--k:${COR[[5, 3, 2, 6][n]]}"><em>${ic(IC[a.compassos ? 'batida' : 'musica'])}</em><span><b>${a.nome}</b><small>${a.compassos ? 'Acordes' : 'Melodia'}, ${['', 'fácil', 'média', 'difícil'][n]}${mem.licoes[a.id]?.pts ? `, recorde de ${mem.licoes[a.id].pts} pontos` : ''}</small></span>${estrelas(limpa(mem.licoes[a.id]).e)}</a>`).join('') || '<p>Nenhuma música com esse nome ainda.</p>';
    };
    lista();
    $('#busca').oninput = e => { busca = e.target.value; lista(); };
    $('.caminhos').onclick = e => { const b = e.target.closest('button'); if (!b) return; nivel = +b.dataset.n; document.querySelectorAll('.caminhos button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); lista(); };
  },
  ferramentas() {
    tela.innerHTML = `<section class="aula"><h1>Ferramentas</h1><div class="faixas grandes">${[['afinador', 'Afinador', 'Seis cordas, com o ponteiro', 'afinar', 3], ['acordes', 'Acordes', 'Nove desenhos, com som', 'acordes', 5], ['metronomo', 'Metrônomo', 'Para manter o tempo', 'metronomo', 2]].map(([h, n, t, i, c]) => `<a href="#${h}" style="--k:${COR[c]}"><em>${ic(IC[i])}</em><span><b>${n}</b><small>${t}</small></span></a>`).join('')}</div></section>`;
  },
  metronomo() {
    moldura({ nome: 'Metrônomo', volta: 'ferramentas', txt: 'Comece devagar. Só aumente a velocidade quando conseguir tocar três vezes seguidas sem errar.' }, `<div class="palco metro"><strong id="bat">${mem.bpm}</strong><span>batidas por minuto</span><div id="luzes"></div></div><div class="comando"><button id="menos" aria-label="Mais devagar">−5</button><button class="cheio redondo" id="ir" aria-label="Começar"></button><button id="mais" aria-label="Mais rápido">+5</button></div><div class="linha"><div class="seg" id="comp" role="group" aria-label="Tempos por compasso">${[2, 3, 4].map(n => `<button data-t="${n}" aria-pressed="${n === 4}">${n} tempos</button>`).join('')}</div></div>`);
    let tempos = 4, k = 0, t = 0, rel = 0;
    const luzes = on => { $('#luzes').innerHTML = Array.from({ length: tempos }, (_, i) => `<i class="${i === on ? 'on' : ''}"></i>`).join(''); };
    const para = () => { clearInterval(rel); rel = 0; luzes(-1); $('#ir').classList.remove('parar'); $('#ir').setAttribute('aria-label', 'Começar'); };
    const muda = d => { mem.bpm = Math.max(30, Math.min(200, mem.bpm + d)); guardar(); $('#bat').textContent = mem.bpm; };
    luzes(-1);
    $('#menos').onclick = () => muda(-5); $('#mais').onclick = () => muda(5);
    $('#comp').onclick = e => { const n = +e.target.dataset.t; if (!n) return; tempos = n; k = 0; luzes(-1); document.querySelectorAll('#comp button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.t === n))); };
    $('#ir').onclick = () => {
      if (rel) { para(); return; }
      const a = audio(); t = a.currentTime + 0.1; k = 0; $('#ir').classList.add('parar'); $('#ir').setAttribute('aria-label', 'Parar');
      rel = setInterval(() => {
        while (t < a.currentTime + 0.12) {
          const o = a.createOscillator(), g = a.createGain(), forte = k % tempos === 0, q = k % tempos;
          o.frequency.value = forte ? 1600 : 1000; g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
          o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.07); setTimeout(() => { if (rel) luzes(q); }, Math.max(0, (t - a.currentTime) * 1000));
          t += 60 / mem.bpm; k++;
        }
      }, 30);
    };
    sair = () => clearInterval(rel);
  },
  voce() {
    const l = Object.values(mem.licoes).map(limpa), pf = mem.perfil || { nivel: 0, meta: 10, canhoto: false }, tot = Math.round(Object.values(mem.min).reduce((a, b) => a + b, 0));
    const op = (c, t, os) => `<div class="ajuste"><span>${t}</span><div class="seg">${os.map(([v, n]) => `<button data-c="${c}" data-v="${v}" aria-pressed="${String(pf[c]) === String(v)}">${n}</button>`).join('')}</div></div>`;
    tela.innerHTML = `<section class="aula"><h1>Você</h1><div class="numeros"><div><b>${tot}</b>minutos tocados</div><div><b>${mem.dias.length}</b>${mem.dias.length === 1 ? "dia" : "dias"} de treino</div><div><b>${l.reduce((a, x) => a + x.e, 0)}</b>estrelas</div><div><b>${l.reduce((a, x) => a + x.pts, 0)}</b>pontos</div></div>
    <h2>Seu plano</h2>${op('meta', 'Minutos por dia', [[5, '5'], [10, '10'], [20, '20']])}${op('nivel', 'Seu nível', [[0, 'Zero'], [1, 'Acordes'], [2, 'Músicas']])}${op('canhoto', 'Violão de', [[false, 'Destro'], [true, 'Canhoto']])}
    <h2>Usar como aplicativo</h2>${SITE && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches ? '<p>Já está instalado neste aparelho.</p>' : `${convite ? '<button id="instalar" class="cheio">Instalar no celular</button>' : ''}<ol class="passos"><li>Abra esta página no Chrome do celular.</li><li>Toque nos três pontinhos do Chrome.</li><li>Escolha “Adicionar à tela inicial” ${SITE ? ' ou “Instalar”' : ''} e confirme.</li></ol>`}<button id="cheia" class="claro">Tela cheia</button></section>`;
    tela.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; mem.perfil = { alvo: 'ritmo', ...pf, [b.dataset.c]: b.dataset.c === 'canhoto' ? b.dataset.v === 'true' : +b.dataset.v }; grava(); abrir(); };
    if ($('#instalar')) $('#instalar').onclick = async () => { const c = convite; convite = null; await c.prompt(); abrir(); };
    $('#cheia').onclick = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { avisar('Este navegador não abriu a tela cheia.'); } };
    sair = () => { tela.onclick = null; };
  },
};
function telaAcordes() {
  tela.innerHTML = `<section class="aula"><div class="topo"><a class="volta" href="#ferramentas" aria-label="Voltar">${ic(IC.volta)}</a><h1>Acordes</h1></div><p>${lado('O número é o dedo da mão esquerda. Na corda com × você não toca. A corda mais grossa fica à esquerda.')}</p><div class="grade">${Object.keys(ACORDES).map(a => `<article>${desenho(a)}<div><button data-a="${a}" aria-label="Ouvir ${a}">${ic(IC.som)}</button><a class="bt claro" href="#acorde-${a}">Treinar</a></div></article>`).join('')}</div></section>`;
  tela.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a) { calar(); bater(a); } };
  sair = () => { tela.onclick = null; };
}
const moldura = (a, dentro) => {
  const dentroDe = a.id || a.volta;
  tela.innerHTML = `<section class="aula">${dentroDe ? `<div class="topo"><a class="volta" href="#${a.volta || 'aulas'}" aria-label="Voltar">${ic(IC.volta)}</a><h1>${a.nome}</h1></div>` : `<h1>${a.nome}</h1>`}<details class="como" ${mem.licoes[a.id]?.e ? '' : 'open'}><summary>Como fazer ${ic(IC.desce)}</summary><p>${lado(a.txt)}</p></details>${dentro}</section>`;
};
const recolher = () => { const d = $('.como'); if (d) d.open = false; };
function terminar(a, e, frase, valor, pts = 0) {
  const m = a.id && CAMINHOS.flatMap(c => c.missoes).find(x => x[1].includes(a.id)), antes = m && m[1].every(feita);
  if (a.id) registrar(a.id, e, valor, !!fluxo, pts);
  const fechou = m && !antes && m[1].every(feita), des = desafioDaSemana(), prox = a.id && seguinte(a.id);
  const recorde = pts && a.id === des.id && mem.modo === 'ritmo' && mem.bpm >= des.bpm && pts > des.rec;
  if (recorde) { mem.desafio = { s: des.s, pts }; guardar(); }
  const d = document.createElement('div'); d.className = 'fim';
  d.innerHTML = `${estrelas(e)}<h2>${fechou ? `Missão “${m[0]}” completa!` : frase}</h2>${fechou || pts ? `<p>${[fechou && frase, pts && `${pts} pontos.`, recorde && 'Novo recorde no desafio da semana.'].filter(Boolean).join(' ')}</p>` : ''}<div class="linha">${prox ? `<a class="bt cheio" href="#aula-${prox.id}">Próxima: ${prox.nome}</a>` : ''}<button id="denovo" type="button">Fazer de novo</button></div>`;
  $('.aula').append(d); $('#denovo').onclick = abrir; $('#denovo').focus({ preventScroll: true });
}

const TIPOS = {
  saber(a) {
    moldura(a, '<div id="quiz"></div>');
    let k = 0, certas = 0;
    const mostra = () => {
      if (k >= a.q.length) { $('#quiz').innerHTML = ''; terminar(a, certas === a.q.length ? 3 : certas > 2 ? 2 : certas ? 1 : 0, `${certas} de ${a.q.length} certas.`, certas); return; }
      const [p, ...ops] = a.q[k], ord = ops.map((t, i) => ({ t, ok: !i })).sort((x, y) => x.t.localeCompare(y.t, 'pt'));
      $('#quiz').innerHTML = `<div class="barra"><i style="width:${k / a.q.length * 100}%"></i></div><h2>${p}</h2>${ord.map((o, i) => `<button class="opcao" data-ok="${o.ok ? 1 : ''}"><b>${o.t}</b></button>`).join('')}<p class="diz" id="diz" aria-live="polite"></p><button class="cheio" id="segue" hidden>Continuar</button>`;
      let livre = true;
      document.querySelectorAll('.opcao').forEach(b => { b.onclick = () => {
        if (!livre) return; livre = false; const ok = !!b.dataset.ok; if (ok) certas++; k++;
        document.querySelectorAll('.opcao').forEach(x => x.classList.add(x.dataset.ok ? 'sim' : x === b ? 'nao' : 'fora'));
        $('#diz').textContent = ok ? 'Isso mesmo.' : `Quase. A resposta é ${ops[0]}.`; $('#segue').hidden = false; $('#segue').focus({ preventScroll: true });
      }; });
      $('#segue').onclick = mostra;
    };
    mostra();
  },
  afinar(a) {
    moldura(a, `<div class="palco agulha"><svg viewBox="0 0 400 214" aria-hidden="true">${Array.from({ length: 41 }, (_, i) => { const g = i - 20, r1 = g % 5 ? 172 : 160, t = (g * 3.6 - 90) * Math.PI / 180, p = r => `${(200 + r * Math.cos(t)).toFixed(1)} ${(200 + r * Math.sin(t)).toFixed(1)}`; return `<path d="M${p(r1)}L${p(188)}" stroke="${Math.abs(g) <= 2 ? '#3ddc97' : '#5a5368'}" stroke-width="${Math.abs(g) <= 2 ? 6 : 4}" stroke-linecap="round"/>`; }).join('')}<path id="ponteiro" d="M200 62V26" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg><strong id="nota">–</strong><small id="qual"></small><p class="diz" id="diz" aria-live="polite"></p></div>
    <div class="cordas">${[6, 5, 4, 3, 2, 1].map(c => `<button data-c="${c}" style="--k:${COR[c]}" aria-pressed="false"><b>${NOMES[c]}</b><small>${c}ª</small></button>`).join('')}</div>
    <div class="linha"><button id="ref">${ic(IC.som)}Ouvir a nota</button>${fluxo ? '' : '<button class="cheio" id="on">Ligar microfone</button>'}${a.id && !fluxo ? '<button id="feito">Já afinei com outro app</button>' : ''}</div>`);
    let fixa = 0, atual = 6, ok = new Set(), desde = 0, ult = [], mudo = 0, acabou = false;
    const diz = $('#diz'); diz.textContent = fluxo ? 'Toque a 6ª corda, a mais grossa.' : 'Ligue o microfone, ou toque em uma corda abaixo e compare de ouvido.';
    const marcas = () => document.querySelectorAll('.cordas button').forEach(b => { b.setAttribute('aria-pressed', String(+b.dataset.c === fixa)); b.classList.toggle('ok', ok.has(+b.dataset.c)); });
    $('.cordas').onclick = e => { const b = e.target.closest('button'); if (!b) return; const c = +b.dataset.c; fixa = fixa === c ? 0 : c; atual = c; ult = []; marcas(); if (!fluxo) { calar(); tocar([{ n: SOLTAS[c] }]); } };
    $('#ref').onclick = () => { calar(); tocar([{ n: SOLTAS[fixa || atual] }]); };
    if ($('#on')) $('#on').onclick = async () => { if (await ligar()) abrir(); };
    if ($('#feito')) $('#feito').onclick = e => { e.target.disabled = true; terminar(a, 1, 'Violão pronto para tocar.', 6); };
    aoSoar = f => {
      if (!f) { if (++mudo > 8) { ult = []; desde = 0; } return; }
      mudo = 0; ult.push(f); if (ult.length > 5) ult.shift(); if (ult.length < 3) return;
      const m = [...ult].sort((x, y) => x - y)[ult.length >> 1], cents = c => 1200 * Math.log2(m / Motor.freq(SOLTAS[c]));
      const c = fixa || [1, 2, 3, 4, 5, 6].reduce((x, y) => Math.abs(cents(y)) < Math.abs(cents(x)) ? y : x), d = cents(c);
      if (c !== atual) { atual = c; desde = 0; }
      $('#nota').textContent = NOMES[c]; $('#qual').textContent = `${c}ª corda`; $('#ponteiro').style.transform = `rotate(${Math.max(-72, Math.min(72, d * 1.44))}deg)`; $('.agulha').classList.toggle('certa', Math.abs(d) <= 6);
      if (Math.abs(d) <= 6) {
        diz.textContent = 'Afinada. Pode ir para a próxima.'; desde ||= performance.now();
        if (performance.now() - desde > 500 && !ok.has(c)) { ok.add(c); marcas(); if (ok.size === 6 && a.id && !acabou) { acabou = true; terminar(a, 3, 'As seis cordas estão afinadas.', 6); } }
      } else { desde = 0; if (Math.abs(d) > 30) ok.delete(c); marcas(); diz.textContent = d < 0 ? 'Está baixa. Aperte a tarraxa devagar.' : 'Está alta. Afrouxe a tarraxa devagar.'; }
    };
  },

  acorde(a) {
    const alvo = cordasDe(a.a);
    moldura(a, `<div class="palco dois"><div id="des"></div><p class="diz" id="diz" aria-live="polite"></p></div>
    <div class="linha">${fluxo ? '' : '<button class="cheio" id="on">Ligar microfone</button>'}<button id="ex">${ic(IC.som)}Ouvir como soa</button><button id="nada">Não sai som</button><button id="boa">${fluxo ? 'Pular esta corda' : 'Esta soou limpa'}</button></div>`);
    let i = 0, erros = 0, pulou = 0, acabou = false;
    const pede = extra => {
      $('#des').innerHTML = desenho(a.a, alvo[i]?.c, alvo.slice(0, i).map(x => x.c));
      if (alvo[i]) $('#diz').textContent = (extra ? extra + ' ' : '') + `Toque só a ${alvo[i].c}ª corda${alvo[i].f ? `, com o dedo ${alvo[i].d} na casa ${alvo[i].f}` : ', solta'}.`;
      else if (!acabou) { acabou = true; $('#diz').textContent = 'Agora toque todas juntas.'; $('#nada').disabled = $('#boa').disabled = true; terminar(a, fluxo && !pulou ? (erros < 2 ? 3 : erros < 6 ? 2 : 1) : 1, `${a.a} limpo, corda por corda.`, alvo.length - pulou); }
    };
    pede();
    if ($('#on')) $('#on').onclick = async () => { if (await ligar()) abrir(); };
    $('#ex').onclick = () => { calar(); bater(a.a); };
    $('#nada').onclick = () => { $('#diz').textContent = alvo[i].f ? 'Aperte com a ponta do dedo, mais perto do ferrinho, e tente de novo.' : 'Algum dedo está encostando nesta corda. Deixe os dedos mais em pé.'; };
    $('#boa').onclick = () => { if (fluxo) pulou++; i++; pede(); };
    aoOuvir = (r, qual) => {
      const x = alvo[i]; if (!x) return;
      const ops = alvo.map(y => ({ id: y.c, notas: [y.n] }));
      if (x.f) ops.push({ id: 'solta', notas: [SOLTAS[x.c]] });
      const o = qual(ops, x.c); if (o.nota < 0.45 || (o.id !== x.c && o.folga < 0.05)) return;
      if (o.id === x.c) { i++; pede('Limpa!'); }
      else { erros++; pede(o.id === 'solta' ? 'A corda soou solta: aperte mais, perto do ferrinho.' : `Ouvi a ${o.id}ª corda.`); }
    };
  },

  troca(a) {
    moldura(a, `<div class="palco dois"><div id="des">${desenho(a.par[0])}</div><div class="conta"><b id="n">0</b><span id="tempo">1 minuto</span></div></div>
    <p class="diz" id="diz" aria-live="polite">${fluxo ? 'Quando estiver com o primeiro acorde montado, comece.' : 'Sem microfone, você mesmo conta: toque em “Troquei” a cada acorde limpo.'}</p>
    <div class="linha"><button class="cheio" id="ir">Começar</button>${fluxo ? '' : '<button id="troquei" disabled>Troquei</button><button id="on">Ligar microfone</button>'}<button id="ex">${ic(IC.som)}Ouvir os dois</button></div>`);
    let n = 0, vez = 0, fim = 0, relogio = 0;
    const certo = () => { n++; vez = 1 - vez; $('#n').textContent = n; $('#des').innerHTML = desenho(a.par[vez]); $('#diz').textContent = `Agora ${a.par[vez]}.`; };
    $('#ex').onclick = () => { calar(); a.par.forEach((p, k) => cordasDe(p).length && tocar(cordasDe(p).map((x, i) => ({ n: x.n, s: k * 1.4 + i * 0.03, g: 0.3 })))); };
    if ($('#on')) $('#on').onclick = async () => { if (await ligar()) abrir(); };
    if ($('#troquei')) $('#troquei').onclick = certo;
    $('#ir').onclick = () => {
      calar(); recolher(); $('#ir').disabled = $('#ex').disabled = true; if ($('#troquei')) $('#troquei').disabled = false;
      fim = performance.now() + 60000; $('#diz').textContent = `Toque ${a.par[0]}.`;
      relogio = setInterval(() => {
        const s = Math.ceil((fim - performance.now()) / 1000); $('#tempo').textContent = s > 0 ? `${s} segundos` : 'Acabou';
        if (s <= 0) { clearInterval(relogio); fim = 0; if ($('#troquei')) $('#troquei').disabled = true; $('#diz').textContent = ''; terminar(a, n >= a.meta ? 3 : n >= a.meta * 0.6 ? 2 : n >= 3 ? 1 : 0, n >= a.meta ? `${n} trocas. Meta cumprida!` : `${n} trocas. A meta é ${a.meta}.`, n); }
      }, 200);
    };
    sair = () => clearInterval(relogio);
    aoOuvir = (r, qual) => {
      if (!fim) return;
      const o = qual(a.par.map(p => ({ id: p, notas: cordasDe(p).map(x => x.n) })));
      if (o.nota > 0.5 && o.folga > 0.03) { if (o.id === a.par[vez]) certo(); else $('#diz').textContent = `Ainda ouvi ${o.id}. Agora é ${a.par[vez]}.`; }
    };
  },

  trilha(a) {
    const batida = !!a.compassos;
    const todas = batida ? montar(a).map(x => ({ ...x, s: '' })) : a.notas.map(x => ({ ...x, n: SOLTAS[x.c] + x.f, s: '' }));
    // trecho 0 = tudo; 1 a 4 = um quarto da música, em repetição; na batida o corte cai no início do compasso
    const tam = (batida ? a.compassos.length * a.tempos : Math.ceil((todas.at(-1).b + 1) / 4) * 4) / 4, corte = k => batida ? Math.round(k * tam / a.tempos) * a.tempos : k * tam;
    const doTrecho = parte ? todas.filter(x => x.b >= corte(parte - 1) && x.b < corte(parte)) : todas, b0 = doTrecho[0].b;
    const notas = doTrecho.map(x => ({ ...x, b: x.b - b0 })), ultimo = notas.at(-1).b;
    const ops = batida ? [...new Set(notas.map(x => x.a))].map(id => ({ id, notas: cordasDe(id).map(x => x.n) })) : [...new Set([...notas.map(x => x.n), ...Object.values(SOLTAS)])].map(n => ({ id: n, notas: [n] }));
    moldura(a, `<div class="palco"><canvas id="pista" role="img" aria-label="${batida ? 'Batidas e acordes correndo' : 'Notas correndo no braço do violão'}"></canvas>${batida ? '<div class="dois"><div id="agora"></div><div id="depois"></div></div>' : ''}</div><div class="placar"><span><b id="pts">0</b> pontos</span><span id="seq"></span></div><p class="diz" id="diz" aria-live="polite"></p>
    <div class="comando"><button id="ex">${ic(IC.som)}Exemplo</button><button class="cheio redondo" id="ir" aria-label="Começar"></button><span><button class="claro" id="toquei" hidden>Toquei</button></span></div>
    <div class="linha"><div class="seg" id="modo"><button data-m="espera">Espera por mim</button><button data-m="ritmo">No ritmo</button></div><label class="vel" for="bpm"><span id="vbpm"></span><input id="bpm" type="range" min="30" max="110" step="5" value="${mem.bpm}"></label></div><div class="trecho"><span>${ic(IC.repete)}Repetir trecho</span><div class="seg" id="trecho" role="group" aria-label="Repetir trecho">${['Tudo', 1, 2, 3, 4].map((t, k) => `<button data-p="${k}" aria-pressed="${k === parte}">${t}</button>`).join('')}</div></div>`);
    const cv = $('#pista'), g = cv.getContext('2d'), diz = $('#diz');
    let estado = 'parado', i = 0, pos = 0, t0 = 0, erros = 0, demo = false, quadro = 0, mostra = '', pts = 0, seq = 0;
    cv.classList.toggle('baixa', batida);
    const placar = () => { const x = Math.min(4, 1 + Math.floor(seq / 8)); $('#pts').textContent = pts; $('#seq').textContent = seq > 2 ? `${seq} seguidas${x > 1 ? `, vale ${x}×` : ''}` : ''; };
    const ponto = () => { if (demo || !fluxo) return; seq++; pts += 10 * Math.min(4, 1 + Math.floor(seq / 8)); placar(); };
    const falha = () => { seq = 0; placar(); };
    $('#trecho').onclick = e => { const p = e.target.dataset.p; if (p) { parte = +p; const y = scrollY; abrir(); scrollTo(0, y); } };
    const passo = () => 60000 / mem.bpm;
    const botao = tocando => { $('#ir').classList.toggle('parar', tocando); $('#ir').setAttribute('aria-label', tocando ? 'Parar' : 'Começar'); };
    const pinta = () => { document.querySelectorAll('#modo button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === mem.modo))); $('#vbpm').textContent = `${mem.bpm} batidas por minuto`; };
    const convite = () => { diz.textContent = mem.modo === 'espera' ? 'A nota espera até você acertar. Sem pressa.' : 'As notas não param. Conte até quatro e entre.'; };
    const fala = () => { const x = notas[i]; if (x && batida) diz.textContent = `${x.a}, ${x.d === 'b' ? 'para baixo' : 'para cima'}.`; else if (x) diz.textContent = `${x.c}ª corda${x.f ? `, casa ${x.f}` : ', solta'}${x.m ? `, com o ${{ P: 'polegar', I: 'indicador', M: 'médio', A: 'anelar' }[x.m]}` : ''}.`; };
    pinta(); convite();
    const zera = () => { estado = 'parado'; demo = false; i = 0; pos = 0; erros = pts = seq = 0; placar(); notas.forEach(x => { x.s = ''; delete x.q; }); botao(false); $('#toquei').hidden = true; $('.fim')?.remove(); calar(); convite(); };
    const fim = () => {
      estado = 'parado'; $('#toquei').hidden = true; botao(false);
      if (demo) { zera(); return; }
      if (parte) { $('#ir').click(); return; } // no trecho, volta ao começo sozinho
      if (!fluxo) { diz.textContent = ''; terminar(a, 1, 'Fim! Se saiu sem parar, vá para a próxima.', 0); return; }
      const certas = notas.filter(x => x.s === 'ok').length, p = Math.round(100 * (mem.modo === 'espera' ? certas / (certas + erros) : certas / notas.length));
      diz.textContent = ''; terminar(a, p >= 90 ? 3 : p >= 70 ? 2 : p >= 40 ? 1 : 0, mem.modo === 'espera' ? `Você tocou tudo, com ${p}% de acerto.` : `${certas} de ${notas.length} ${batida ? 'batidas' : 'notas'} no tempo.`, p, pts);
    };
    const avanca = () => { ponto(); notas[i].s = 'ok'; i++; if (i < notas.length) fala(); else fim(); };
    $('#modo').onclick = e => { const m = e.target.dataset.m; if (m) { mem.modo = m; guardar(); pinta(); zera(); } };
    $('#bpm').oninput = e => { mem.bpm = +e.target.value; guardar(); pinta(); if (estado === 'ritmo') zera(); };
    $('#toquei').onclick = () => { if (estado === 'espera') avanca(); };
    $('#ir').onclick = () => {
      if (estado !== 'parado') { zera(); return; }
      zera(); recolher(); botao(true); estado = mem.modo; t0 = performance.now() + 4 * passo();
      if (estado === 'espera') { fala(); $('#toquei').hidden = !!fluxo; } else { pos = -4; diz.textContent = 'Prepare-se…'; }
    };
    $('#ex').onclick = () => { zera(); demo = true; estado = 'ritmo'; pos = -1; t0 = performance.now() + passo(); botao(true); diz.textContent = 'Escute e acompanhe com os olhos.'; 
      const seg = b => (b + 1) * passo() / 1000;
      tocar(batida ? notas.flatMap((x, k) => { const c = cordasDe(x.a), v = x.d === 'b' ? c : c.slice(-3).reverse(); return v.map((y, j) => ({ n: y.n, s: seg(x.b) + j * 0.012, g: x.inicio ? 0.26 : 0.18, d: notas[k + 1] ? (notas[k + 1].b - x.b) * passo() / 1000 : 2 })); }) : notas.map(x => ({ n: x.n, s: seg(x.b) }))); };
    aoOuvir = (r, qual) => {
      if (demo || estado === 'parado') return;
      const b = (r.t - t0) / passo(), perto = y => Math.abs(y.b - b) * passo();
      const vez = estado === 'espera' ? notas[i] : notas.filter(y => !y.s && perto(y) < (batida ? 200 : 260)).sort((x, y) => perto(x) - perto(y))[0];
      if (batida) {
        if (!vez) return;
        const o = qual(ops, vez.a); if (o.nota < 0.4) return;
        const errado = vez.marca && o.id !== vez.a && o.nota > 0.5 && o.folga > 0.05;
        if (estado === 'espera') { if (errado) { erros++; falha(); diz.textContent = `Soou ${o.id}. Agora é ${vez.a}.`; } else avanca(); return; }
        vez.s = errado ? 'erro' : 'ok'; if (errado) falha(); else ponto();
        diz.textContent = errado ? `No tempo, mas soou ${o.id}. Era ${vez.a}.` : perto(vez) < 110 ? 'No tempo!' : b < vez.b ? 'Um pouco cedo.' : 'Um pouco tarde.';
        return;
      }
      const o = qual(ops, vez?.n); if (o.nota < 0.45 || (o.id !== vez?.n && o.folga < 0.05)) return;
      if (estado === 'espera') {
        if (o.id === notas[i].n) avanca();
        else { erros++; falha(); fala(); const s = Object.keys(SOLTAS).find(k => SOLTAS[k] === o.id); diz.textContent = `${s ? `Ouvi a ${s}ª corda solta` : 'Ouvi outra casa'}. Agora é: ${diz.textContent}`; }
      } else {
        const x = notas.find(y => !y.s && y.n === o.id && perto(y) < 260);
        if (x) { x.s = 'ok'; ponto(); diz.textContent = Math.abs(x.b - b) * passo() < 120 ? 'No tempo!' : b < x.b ? 'Um pouco cedo.' : 'Um pouco tarde.'; }
      }
    };
    const desenha = () => {
      const W = cv.clientWidth, H = cv.clientHeight, dpr = devicePixelRatio || 1;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (estado === 'espera') pos += ((notas[i]?.b ?? ultimo) - pos) * 0.18;
      if (estado === 'ritmo') {
        const antes = pos; pos = (performance.now() - t0) / passo();
        if (!demo && pos < 0 && Math.floor(antes) !== Math.floor(pos)) diz.textContent = String(5 + Math.floor(pos));
        if (!demo && fluxo) notas.forEach(x => { if (!x.s && (pos - x.b) * passo() > 380) { x.s = 'erro'; falha(); } });
        if (pos > ultimo + 1.2) fim();
      }
      const X0 = Math.min(120, W * 0.27), PB = (batida ? 1.35 : 1) * Math.max(64, Math.min(96, W / 5)), Y = c => 33 + (c - 1) * 48;
      const agora = performance.now(), px = b => X0 + (b - pos) * PB, vez = estado === 'espera' ? notas[i] : null;
      const letra = (t, x, y, tam, cor) => { g.fillStyle = cor; g.font = `800 ${tam}px Outfit, sans-serif`; g.fillText(t, x, y); };
      const bola = (x, X, y, r, cor) => {
        if (x.s === 'ok') { // acerto: fica branca e solta um anel da cor
          x.q ??= agora; const f = Math.min(1, (agora - x.q) / 420);
          if (f < 1) { g.globalAlpha = 1 - f; g.strokeStyle = cor; g.lineWidth = 5; g.beginPath(); g.arc(X, y, r + 26 * f, 0, 7); g.stroke(); g.globalAlpha = 1; }
        }
        if (x === vez) { g.fillStyle = cor + '40'; g.beginPath(); g.arc(X, y, r + 9 + 2 * Math.sin(agora / 180), 0, 7); g.fill(); }
        g.fillStyle = x.s === 'ok' ? '#fff' : x.s === 'erro' ? '#4a4456' : cor; g.beginPath(); g.arc(X, y, r, 0, 7); g.fill();
      };
      g.fillStyle = '#0a090d'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#ffffff0b'; g.fillRect(0, 0, X0, H);
      g.strokeStyle = '#ffffff12'; g.lineWidth = 1.5;
      for (let b = Math.floor(pos) - 3; b < pos + W / PB; b++) { const x = px(b + 0.5); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      if (batida) {
        const corDe = a => ({ Em: '#ff6b4a', A: '#ffae2b', D: '#f5e04a', G: '#3ddc97', C: '#45b8ff', E: '#c792ff', Am: '#ff8fc4' })[a] || '#ffffff', y = 120;
        g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(X0, y, 31, 0, 7); g.stroke();
        notas.forEach((x, k) => {
          const cor = corDe(x.a), X = px(x.b);
          if (x.marca) { // faixa com o nome do acorde
            const f = notas.find((n, j) => j > k && n.marca)?.b ?? ultimo + 1, e = X - PB * 0.42, l = (f - x.b) * PB - 6;
            if (e < W && e + l > 0) { g.fillStyle = cor; g.beginPath(); g.roundRect(e, 14, l, 46, 23); g.fill(); letra(x.a, Math.min(e + l - 28, Math.max(e + 30, 30)), 38, 25, '#17131d'); }
          }
          if (X < -40 || X > W + 40) return;
          bola(x, X, y, x.inicio ? 25 : 20, cor);
          const s = x.d === 'b' ? 1 : -1; g.strokeStyle = '#17131d'; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round';
          g.beginPath(); g.moveTo(X, y - 10 * s); g.lineTo(X, y + 10 * s); g.moveTo(X - 7, y + 3 * s); g.lineTo(X, y + 10 * s); g.lineTo(X + 7, y + 3 * s); g.stroke();
        });
        const k = estado === 'espera' ? Math.min(i, notas.length - 1) : Math.max(0, notas.findIndex(x => x.b > pos - 0.4)), at = notas.at(k), pr = notas.find((x, j) => j > k && x.a !== at.a), ch = at.a + (pr?.a || '');
        if (ch !== mostra) { mostra = ch; $('#agora').innerHTML = `<p>Agora</p>${desenho(at.a)}`; $('#depois').innerHTML = pr ? `<p>Depois</p>${desenho(pr.a)}` : ''; }
        quadro = requestAnimationFrame(desenha);
        return;
      }
      for (let c = 1; c <= 6; c++) {
        g.strokeStyle = COR[c] + (vez && vez.c !== c ? '55' : 'cc'); g.lineWidth = 1.2 + c * 0.6; g.beginPath(); g.moveTo(44, Y(c)); g.lineTo(W, Y(c)); g.stroke();
        g.fillStyle = '#0a090d'; g.strokeStyle = COR[c]; g.lineWidth = 3; g.beginPath(); g.arc(X0, Y(c), 12, 0, 7); g.fill(); g.stroke();
      }
      notas.forEach(x => {
        const X = px(x.b), y = Y(x.c); if (X < -40 || X > W + 40) return;
        bola(x, X, y, 21, COR[x.c]); letra(x.m && !x.f ? x.m : x.m + x.f, X, y + 1, 20, '#17131d');
      });
      g.fillStyle = '#0a090d'; g.fillRect(0, 0, 44, H);
      for (let c = 1; c <= 6; c++) letra(c + 'ª', 22, Y(c), 16, COR[c]);
      quadro = requestAnimationFrame(desenha);
    };
    desenha();
    sair = () => cancelAnimationFrame(quadro);
  },
};
abrir(); ligarDb();
}
