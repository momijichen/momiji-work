const SUITS = ["♠", "♥", "♦", "♣"];
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const PLAYER_PROFILES = [
  { name: "布丁", avatar: "./assets/avatar-buding.png" },
  { name: "小光", avatar: "./assets/avatar-xiaoguang.png" },
  { name: "獺獺", avatar: "./assets/avatar-tata.png" },
  { name: "咖咖", avatar: "./assets/avatar-kaka.png" },
];
const MAX_ROUNDS = 7;
const MAX_PLAYED = 5;
const MIN_PLAYERS = 2;
const MAX_PLAYERS = 4;

const audioPlugin = (() => {
  let ctx;
  let bgmTimer;
  let bgmOn = false;
  let musicButton;
  const sfxVolume = 2.35;
  const bgmVolume = 0.52;

  function context() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(start, freq, duration = 0.12, gain = 0.05, type = "triangle") {
    const audio = context();
    if (!audio) return;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain * sfxVolume, start + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp).connect(audio.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function slide(start, from, to, duration = 0.18, gain = 0.045, type = "sine") {
    const audio = context();
    if (!audio) return;
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + duration);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain * sfxVolume, start + 0.018);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp).connect(audio.destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  function noise(start, duration = 0.08, gain = 0.035) {
    const audio = context();
    if (!audio) return;
    const buffer = audio.createBuffer(1, audio.sampleRate * duration, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const amp = audio.createGain();
    source.buffer = buffer;
    filter.type = "highpass";
    filter.frequency.value = 900;
    amp.gain.setValueAtTime(gain * sfxVolume, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter).connect(amp).connect(audio.destination);
    source.start(start);
  }

  function pop(start, freq = 760, gain = 0.04) {
    noise(start, 0.035, gain * 0.55);
    slide(start, freq * 0.72, freq, 0.055, gain, "square");
    tone(start + 0.038, freq * 1.5, 0.05, gain * 0.42, "triangle");
  }

  function sparkle(start, freqs, step = 0.05, gain = 0.035) {
    freqs.forEach((freq, index) => {
      tone(start + index * step, freq, 0.13, gain, "triangle");
      tone(start + index * step + 0.012, freq * 2, 0.08, gain * 0.34, "sine");
    });
  }

  function play(name) {
    const audio = context();
    if (!audio) return;
    const now = audio.currentTime;
    const sounds = {
      deal: () => {
        [0, 0.035, 0.07, 0.105, 0.14, 0.175].forEach((offset, index) => {
          noise(now + offset, 0.038, 0.03);
          pop(now + offset, 520 + index * 55, 0.028);
        });
        sparkle(now + 0.2, [988, 1319, 1568], 0.045, 0.026);
      },
      hit: () => {
        pop(now, 740, 0.052);
        slide(now + 0.04, 1040, 1320, 0.11, 0.032, "triangle");
        tone(now + 0.12, 1760, 0.07, 0.026);
      },
      stand: () => {
        slide(now, 520, 390, 0.16, 0.035, "sine");
        tone(now + 0.11, 330, 0.13, 0.026, "triangle");
        tone(now + 0.18, 262, 0.12, 0.018, "sine");
      },
      turn: () => {
        pop(now, 820, 0.034);
        sparkle(now + 0.04, [659, 880, 1175], 0.055, 0.028);
      },
      bust: () => {
        noise(now, 0.18, 0.072);
        slide(now, 880, 145, 0.32, 0.066, "sawtooth");
        pop(now + 0.18, 170, 0.052);
        tone(now + 0.28, 98, 0.16, 0.035, "square");
      },
      special: () => {
        sparkle(now, [784, 988, 1175, 1568, 1976, 2349], 0.048, 0.044);
        sparkle(now + 0.16, [1319, 1760, 2637], 0.06, 0.032);
        pop(now + 0.33, 1480, 0.038);
      },
      five: () => {
        sparkle(now, [523, 659, 784, 988, 1319], 0.065, 0.04);
        tone(now + 0.34, 1568, 0.22, 0.046, "triangle");
        tone(now + 0.4, 2093, 0.16, 0.026, "sine");
      },
      settle: () => {
        [0, 0.04, 0.08, 0.13, 0.18].forEach((offset, index) => pop(now + offset, 620 + index * 90, 0.034));
        sparkle(now + 0.2, [880, 1047, 1319, 1760], 0.05, 0.03);
        noise(now + 0.34, 0.12, 0.03);
      },
      win: () => {
        sparkle(now, [523, 659, 784, 1047], 0.06, 0.048);
        sparkle(now + 0.22, [784, 1047, 1319, 1760, 2093], 0.055, 0.046);
        slide(now + 0.42, 1320, 1760, 0.2, 0.045, "triangle");
        noise(now + 0.48, 0.08, 0.025);
      },
      next: () => {
        pop(now, 680, 0.032);
        slide(now + 0.04, 540, 820, 0.12, 0.026, "triangle");
      },
    };
    sounds[name]?.();
  }

  function musicBar(start, notes, baseGain = 0.018) {
    notes.forEach(([offset, freq, duration]) => {
      tone(start + offset, freq, duration, baseGain * bgmVolume, "sine");
      tone(start + offset, freq * 2, duration * 0.68, baseGain * 0.34 * bgmVolume, "triangle");
    });
  }

  function scheduleMusic() {
    const audio = context();
    if (!audio || !bgmOn) return;
    const now = audio.currentTime + 0.02;
    musicBar(now, [
      [0, 392, 0.22],
      [0.28, 494, 0.18],
      [0.56, 587, 0.22],
      [0.9, 784, 0.18],
      [1.18, 659, 0.24],
      [1.54, 523, 0.18],
      [1.82, 587, 0.18],
      [2.12, 659, 0.24],
      [2.52, 784, 0.2],
      [2.82, 988, 0.22],
      [3.16, 880, 0.32],
    ]);
    tone(now + 0.08, 196, 0.18, 0.014 * bgmVolume, "triangle");
    tone(now + 1.28, 262, 0.18, 0.014 * bgmVolume, "triangle");
    tone(now + 2.44, 294, 0.18, 0.014 * bgmVolume, "triangle");
    bgmTimer = window.setTimeout(scheduleMusic, 3600);
  }

  function setButton() {
    if (!musicButton) return;
    musicButton.textContent = bgmOn ? "音樂 ON" : "音樂 OFF";
    musicButton.setAttribute("aria-pressed", String(bgmOn));
  }

  function toggleMusic(button) {
    musicButton = button || musicButton;
    bgmOn = !bgmOn;
    if (bgmOn) {
      play("special");
      scheduleMusic();
    } else {
      window.clearTimeout(bgmTimer);
      bgmTimer = undefined;
      play("stand");
    }
    setButton();
  }

  return { play, toggleMusic };
})();

const els = {
  roundNumber: document.querySelector("#roundNumber"),
  deckCount: document.querySelector("#deckCount"),
  playerCountBtns: document.querySelectorAll("[data-player-count]"),
  phaseBadge: document.querySelector("#phaseBadge"),
  playersList: document.querySelector("#playersList"),
  bearSpeech: document.querySelector("#bearSpeech"),
  dealerHint: document.querySelector("#dealerHint"),
  potCards: document.querySelector("#potCards"),
  playedGrid: document.querySelector("#playedGrid"),
  activePlayerName: document.querySelector("#activePlayerName"),
  activeTotal: document.querySelector("#activeTotal"),
  activeTotalLabel: document.querySelector("#activeTotalLabel"),
  activeHandCount: document.querySelector("#activeHandCount"),
  activeHand: document.querySelector("#activeHand"),
  rankingList: document.querySelector("#rankingList"),
  eventLog: document.querySelector("#eventLog"),
  drawBaseBtn: document.querySelector("#drawBaseBtn"),
  hitBtn: document.querySelector("#hitBtn"),
  standBtn: document.querySelector("#standBtn"),
  settleBtn: document.querySelector("#settleBtn"),
  newGameBtn: document.querySelector("#newGameBtn"),
  musicBtn: document.querySelector("#musicBtn"),
  roundDialog: document.querySelector("#roundDialog"),
  roundResultKicker: document.querySelector("#roundResultKicker"),
  roundResultTitle: document.querySelector("#roundResultTitle"),
  roundResultSubtitle: document.querySelector("#roundResultSubtitle"),
  roundHighlights: document.querySelector("#roundHighlights"),
  roundResultRows: document.querySelector("#roundResultRows"),
  nextRoundBtn: document.querySelector("#nextRoundBtn"),
  scoreDialog: document.querySelector("#scoreDialog"),
  finalScores: document.querySelector("#finalScores"),
  closeScoreBtn: document.querySelector("#closeScoreBtn"),
  dialogNewGameBtn: document.querySelector("#dialogNewGameBtn"),
};

let state;
let selectedPlayerCount = MIN_PLAYERS;

function makeDeck() {
  return SUITS.flatMap((suit) =>
    RANKS.map((rank) => ({
      id: `${rank}${suit}-${crypto.randomUUID()}`,
      rank,
      suit,
      color: suit === "♥" || suit === "♦" ? "red" : "black",
    })),
  );
}

function shuffle(cards) {
  const next = [...cards];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function gameValue(card) {
  if (card.rank === "A") return 1;
  if (["J", "Q", "K"].includes(card.rank)) return 0.5;
  return Number(card.rank);
}

function scoreValue(card) {
  if (card.rank === "A" || ["J", "Q", "K"].includes(card.rank)) return 1;
  return Number(card.rank);
}

function specialStealValue(card) {
  return scoreValue(card);
}

function newPlayer(profile, index) {
  return {
    id: `p${index}`,
    name: profile.name,
    avatar: profile.avatar,
    hand: [],
    played: [],
    stood: false,
    bust: false,
    status: "等待",
  };
}

function startNewGame(playerCount = selectedPlayerCount) {
  selectedPlayerCount = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Number(playerCount) || MIN_PLAYERS));
  const deck = shuffle(makeDeck());
  const players = PLAYER_PROFILES.slice(0, selectedPlayerCount).map(newPlayer);
  for (let i = 0; i < 7; i += 1) {
    players.forEach((player) => player.hand.push(deck.pop()));
  }

  state = {
    deck,
    players,
    playerCount: selectedPlayerCount,
    round: 1,
    activeIndex: 0,
    phase: "ready",
    pot: [],
    log: [`${selectedPlayerCount} 人遊戲開始。每位玩家起手 7 張。`],
    rankings: [],
    roundSummary: null,
  };
  render();
}

function resetRoundState() {
  state.players.forEach((player) => {
    player.played = [];
    player.stood = false;
    player.bust = false;
    player.status = "等待";
  });
  state.pot = [];
  state.activeIndex = 0;
  state.rankings = [];
  state.roundSummary = null;
}

function totalFor(player) {
  return player.played.reduce((sum, card) => sum + gameValue(card), 0);
}

function visiblePlayed(player) {
  const revealAll = state.phase === "settle" || state.phase === "roundResult" || state.phase === "finished";
  return player.played.map((card, index) => ({ card, hidden: !revealAll && (index === 0 || index === 1 || index === 3) }));
}

function knownTotalFor(player) {
  return visiblePlayed(player)
    .filter(({ hidden }) => !hidden)
    .reduce((sum, { card }) => sum + gameValue(card), 0);
}

function log(message) {
  state.log.unshift(message);
  state.log = state.log.slice(0, 12);
}

function drawFromHand(player) {
  if (!player.hand.length) return null;
  const index = Math.floor(Math.random() * player.hand.length);
  return player.hand.splice(index, 1)[0];
}

function drawBaseCards() {
  if (state.phase !== "ready") return;
  audioPlugin.play("deal");
  resetRoundState();
  state.players.forEach((player) => {
    const card = drawFromHand(player);
    if (card) {
      player.played.push(card);
      state.pot.push(card);
      player.status = "進行中";
    } else {
      player.stood = true;
      player.status = "無手牌";
    }
  });
  state.phase = "playing";
  state.activeIndex = nextPlayableIndex(-1);
  log(`第 ${state.round} 局開始：所有玩家暗抽底牌。`);
  updateAllStatuses();
  if (!hasPlayablePlayer()) {
    state.phase = "settle";
    updateAllStatuses();
    buildRankings();
    log("這局沒有人能繼續行動，直接進入翻牌分牌。");
  }
  render();
}

function hit() {
  if (state.phase !== "playing") return;
  const player = activePlayer();
  if (!player || player.stood || player.played.length >= MAX_PLAYED) return;
  const card = state.deck.pop();
  if (!card) {
    log(`公共牌堆已空，${player.name} 不能再續牌。`);
    render();
    return;
  }
  audioPlugin.play("hit");
  player.played.push(card);
  state.pot.push(card);
  updatePlayerStatus(player);
  const nth = player.played.length - 1;
  const visibility = nth % 2 === 0 ? "明牌" : "暗牌";
  log(`${player.name} 從公共牌堆續第 ${nth} 張，這張是${visibility}。`);
  if (player.played.length >= MAX_PLAYED) {
    player.stood = true;
    player.status = "五張待開牌";
    log(`${player.name} 已拿滿五張，等結算時判定是否過五關。`);
    audioPlugin.play("five");
    advanceTurn();
  }
  render();
}

function stand() {
  if (state.phase !== "playing") return;
  const player = activePlayer();
  if (!player) return;
  audioPlugin.play("stand");
  player.stood = true;
  updatePlayerStatus(player);
  log(`${player.name} 停牌。`);
  advanceTurn();
  render();
}

function advanceTurn() {
  if (state.players.every((player) => player.stood || player.played.length >= MAX_PLAYED)) {
    state.phase = "settle";
    updateAllStatuses();
    buildRankings();
    log("所有玩家行動結束，可以分牌了。");
    return;
  }
  state.activeIndex = nextPlayableIndex(state.activeIndex);
  audioPlugin.play("turn");
}

function hasPlayablePlayer() {
  return state.players.some((player) => !player.stood && player.played.length > 0 && player.played.length < MAX_PLAYED);
}

function nextPlayableIndex(from) {
  for (let step = 1; step <= state.players.length; step += 1) {
    const index = (from + step + state.players.length) % state.players.length;
    const player = state.players[index];
    if (!player.stood && player.played.length > 0 && player.played.length < MAX_PLAYED) return index;
  }
  return 0;
}

function activePlayer() {
  return state.players[state.activeIndex];
}

function updateAllStatuses() {
  state.players.forEach(updatePlayerStatus);
}

function updatePlayerStatus(player) {
  if (state.phase !== "settle" && state.phase !== "roundResult" && state.phase !== "finished") {
    player.bust = false;
    if (!player.played.length) {
      player.status = "等待";
    } else if (player.played.length >= MAX_PLAYED) {
      player.status = "五張待開牌";
    } else if (player.stood) {
      player.status = "已停牌";
    } else {
      player.status = "進行中";
    }
    return;
  }

  const total = totalFor(player);
  player.bust = total > 12;
  if (!player.played.length) {
    player.status = "等待";
  } else if (player.bust) {
    player.status = "爆牌";
  } else if (player.played.length >= MAX_PLAYED) {
    player.status = "過五關";
  } else if (total === 12) {
    player.status = "Special Point";
  } else if (player.stood) {
    player.status = "安全";
  } else {
    player.status = "進行中";
  }
}

function rankScore(player) {
  const total = totalFor(player);
  if (player.bust) return { tier: 0, total };
  if (player.played.length >= MAX_PLAYED) return { tier: 4, total };
  if (total === 12) return { tier: 3, total };
  return { tier: 2, total };
}

function buildRankings() {
  updateAllStatuses();
  state.rankings = [...state.players].sort((a, b) => {
    const ar = rankScore(a);
    const br = rankScore(b);
    if (br.tier !== ar.tier) return br.tier - ar.tier;
    if (br.total !== ar.total) return br.total - ar.total;
    return a.played.length - b.played.length;
  });
}

function settleRound() {
  if (state.phase !== "settle") return;
  audioPlugin.play("settle");
  buildRankings();
  const specialEvents = applySpecialPoints();
  const gains = splitPot();
  state.roundSummary = buildRoundSummary(specialEvents, gains);
  state.phase = "roundResult";
  render();
  playRoundResultSound(state.roundSummary);
  showRoundResult();
}

function goNextRound() {
  audioPlugin.play("next");
  if (state.round >= MAX_ROUNDS) {
    state.phase = "finished";
    els.roundDialog.close();
    render();
    showScores();
    return;
  }
  state.round += 1;
  resetRoundState();
  state.phase = "ready";
  els.roundDialog.close();
  log(`進入第 ${state.round} 局。`);
  render();
}

function applySpecialPoints() {
  const events = [];
  const specialPlayers = state.rankings.filter((player) => totalFor(player) === 12 && !player.bust && player.played.length < MAX_PLAYED);
  specialPlayers.sort((a, b) => specialStealValue(b.played[0]) - specialStealValue(a.played[0]));
  specialPlayers.forEach((winner) => {
    const amount = specialStealValue(winner.played[0]);
    const losers = state.players.filter((player) => player !== winner && rankScore(player).tier < 3);
    losers.forEach((loser) => {
      let taken = 0;
      while (taken < amount) {
        const card = drawFromHand(loser) || state.deck.pop();
        if (!card) break;
        winner.hand.push(card);
        taken += 1;
      }
      if (taken) {
        const message = `${winner.name} Special Point，從 ${loser.name} 抽走 ${taken} 張。`;
        events.push({ winner: winner.name, loser: loser.name, taken, amount });
        log(message);
      }
    });
  });
  return events;
}

function splitPot() {
  const pot = shuffle([...state.pot]);
  const nonBust = state.rankings.filter((player) => !player.bust);
  const busts = state.rankings.filter((player) => player.bust);
  const gains = Object.fromEntries(state.players.map((player) => [player.id, 0]));

  const give = (player) => {
    if (!player || !pot.length) return;
    player.hand.push(pot.pop());
    gains[player.id] += 1;
  };

  give(nonBust[0]);
  [...nonBust, ...busts].forEach(give);

  let index = 0;
  while (pot.length && nonBust.length) {
    give(nonBust[index % nonBust.length]);
    index += 1;
  }

  log(`本局牌池分完：${state.rankings.map((player, i) => `${i + 1}. ${player.name}`).join("，")}。`);
  return gains;
}

function buildRoundSummary(specialEvents, gains) {
  const winner = state.rankings[0];
  const winnerRank = rankScore(winner);
  return {
    round: state.round,
    winnerId: winner?.id,
    winnerName: winner?.name ?? "無人",
    winnerStatus: winner?.status ?? "無結果",
    winnerTotal: winner ? totalFor(winner) : 0,
    winnerTier: winnerRank?.tier ?? 0,
    specialEvents,
    gains,
    potSize: state.pot.length,
    rows: state.rankings.map((player, index) => ({
      id: player.id,
      rank: index + 1,
      name: player.name,
      status: player.status,
      total: totalFor(player),
      gain: gains[player.id] ?? 0,
      hand: player.hand.length,
    })),
  };
}

function showRoundResult() {
  const summary = state.roundSummary;
  if (!summary) return;
  const titleByTier = {
    4: `過五關制霸！${summary.winnerName}`,
    3: `SPECIAL POINT！${summary.winnerName}`,
    2: `本局勝利！${summary.winnerName}`,
    0: "大家都爆得很精彩！",
  };
  els.roundResultKicker.textContent = `第 ${summary.round} 局結果`;
  els.roundResultTitle.textContent = titleByTier[summary.winnerTier] ?? `${summary.winnerName} 贏下本局！`;
  els.roundResultSubtitle.textContent = `${summary.winnerStatus} · ${formatTotal(summary.winnerTotal)} 點 · 從 ${summary.potSize} 張牌池分牌`;
  els.roundHighlights.innerHTML = roundHighlightHtml(summary);
  els.roundResultRows.innerHTML = summary.rows.map(roundRowHtml).join("");
  els.nextRoundBtn.textContent = state.round >= MAX_ROUNDS ? "查看總分" : "下一局";
  els.roundDialog.showModal();
}

function roundHighlightHtml(summary) {
  const highlights = [];
  if (summary.winnerTier === 4) highlights.push(`<div class="highlight five">過五關最大！${summary.winnerName} 直接壓過所有牌型。</div>`);
  if (summary.specialEvents.length) {
    const text = summary.specialEvents.map((event) => `${event.winner} 從 ${event.loser} 抽 ${event.taken} 張`).join("，");
    highlights.push(`<div class="highlight special">Special Point 觸發：${text}。</div>`);
  }
  const busts = summary.rows.filter((row) => row.status === "爆牌");
  if (busts.length) highlights.push(`<div class="highlight bust">${busts.map((row) => row.name).join("、")} 爆牌，只能拿 1 張。</div>`);
  if (!highlights.length) highlights.push(`<div class="highlight">本局由最接近 12 點的玩家拿下，贏家先分更多牌。</div>`);
  return highlights.join("");
}

function roundRowHtml(row) {
  return `
    <div class="round-result-row ${row.rank === 1 ? "winner" : ""}">
      <span>${row.rank}. ${row.name}</span>
      <strong>${row.status} · ${formatTotal(row.total)} 點</strong>
      <em>分到 ${row.gain} 張 · 手牌 ${row.hand} 張</em>
    </div>
  `;
}

function showScores() {
  const rows = state.players
    .map((player) => ({
      player,
      score: player.hand.reduce((sum, card) => sum + scoreValue(card), 0),
    }))
    .sort((a, b) => b.score - a.score);
  els.finalScores.innerHTML = rows
    .map(
      ({ player, score }, index) => `
        <div class="score-row">
          <span>${index + 1}. ${player.name}</span>
          <strong>${score} 分</strong>
        </div>
      `,
    )
    .join("");
  els.scoreDialog.showModal();
  audioPlugin.play("win");
  log(`遊戲結束，${rows[0].player.name} 以 ${rows[0].score} 分獲勝。`);
}

function playRoundResultSound(summary) {
  if (!summary) return;
  if (summary.specialEvents.length) {
    audioPlugin.play("special");
    return;
  }
  if (summary.winnerTier === 4) {
    audioPlugin.play("five");
    return;
  }
  if (summary.rows.some((row) => row.status === "爆牌")) {
    audioPlugin.play("bust");
    return;
  }
  audioPlugin.play("win");
}

function cardHtml(card, hidden = false) {
  if (!card || hidden) return `<div class="card back" aria-label="暗牌"></div>`;
  return `
    <div class="card ${card.color === "red" ? "red" : ""}" aria-label="${card.rank}${card.suit}">
      <span>${card.rank}</span>
      <span class="center">卡</span>
      <span class="bottom">${card.suit}</span>
    </div>
  `;
}

function render() {
  const active = activePlayer();
  els.roundNumber.textContent = state.round;
  els.deckCount.textContent = state.deck.length;
  els.playerCountBtns.forEach((button) => {
    const isActive = Number(button.dataset.playerCount) === state.playerCount;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  els.phaseBadge.textContent = phaseLabel();
  els.activePlayerName.textContent = active?.name ?? "無";
  els.activeTotalLabel.textContent = state.phase === "settle" || state.phase === "roundResult" || state.phase === "finished" ? "總點數" : "已知點數";
  els.activeTotal.textContent = active ? pointDisplay(active, true) : "0";
  els.activeHandCount.textContent = active?.hand.length ?? 0;
  els.dealerHint.textContent = hintText();
  els.bearSpeech.textContent = speechText();

  els.playersList.innerHTML = state.players.map(playerRowHtml).join("");
  els.potCards.innerHTML = state.pot.slice(-12).map((card) => cardHtml(card, true)).join("");
  els.playedGrid.innerHTML = state.players.map(playedAreaHtml).join("");
  els.activeHand.innerHTML = (active?.hand ?? []).map((card) => cardHtml(card, true)).join("");
  els.eventLog.innerHTML = state.log.slice(0, 4).map((item) => `<div class="log-line">${item}</div>`).join("");
  els.rankingList.innerHTML = rankingHtml();

  els.drawBaseBtn.disabled = state.phase !== "ready";
  els.hitBtn.disabled = state.phase !== "playing" || !canHit(active);
  els.standBtn.disabled = state.phase !== "playing" || !canStand(active);
  els.settleBtn.disabled = state.phase !== "settle";
}

function canStand(player) {
  return player && !player.stood && player.played.length > 0 && player.played.length < MAX_PLAYED;
}

function canHit(player) {
  return canStand(player) && state.deck.length > 0;
}

function playerRowHtml(player, index) {
  const statusClass = player.status === "爆牌" ? "bust" : player.status === "過五關" ? "five" : player.status === "Special Point" ? "special" : "";
  const roundInfo = roundInfoFor(player);
  return `
    <article class="player-row ${index === state.activeIndex && state.phase === "playing" ? "active" : ""} ${roundInfo.className}">
      <div class="avatar"><img src="${player.avatar}" alt="${player.name} 頭像" /></div>
      <div>
        <div class="player-name">${player.name}</div>
        <div class="player-stats">手牌 ${player.hand.length} 張 · ${playerPointSummary(player, index)}</div>
        ${roundInfo.text ? `<div class="inline-result">${roundInfo.text}</div>` : ""}
      </div>
      <span class="status ${statusClass}">${player.status}</span>
    </article>
  `;
}

function playedAreaHtml(player, index) {
  const cards = visiblePlayed(player).map(({ card, hidden }) => cardHtml(card, hidden)).join("");
  const roundInfo = roundInfoFor(player);
  return `
    <article class="played-area ${index === state.activeIndex && state.phase === "playing" ? "active" : ""} ${roundInfo.className}">
      <div class="played-character">
        <span class="played-avatar"><img src="${player.avatar}" alt="${player.name} 頭像" /></span>
        <div>
          <div class="played-role">${player.name}</div>
          <div class="played-hand-count">手牌 ${player.hand.length} 張</div>
        </div>
        <div class="played-score">
          <strong>${pointDisplay(player, index === state.activeIndex)}</strong>
          <span>本局點數</span>
        </div>
      </div>
      <div class="played-title"></div>
      ${roundInfo.text ? `<div class="table-result-badge">${roundInfo.text}</div>` : ""}
      <div class="played-cards">${cards}</div>
    </article>
  `;
}

function roundInfoFor(player) {
  if (!(state.phase === "settle" || state.phase === "roundResult" || state.phase === "finished")) {
    return { className: "", text: "" };
  }
  const rankingIndex = state.rankings.findIndex((ranked) => ranked.id === player.id);
  if (rankingIndex < 0) return { className: "", text: "" };
  const rank = rankingIndex + 1;
  const isWinner = rank === 1;
  const gain = state.roundSummary?.gains?.[player.id];
  const gainText = gain === undefined ? "" : ` · 分到 ${gain} 張`;
  const statusText = isWinner ? winnerLabel(player) : player.status;
  const className = [
    isWinner ? "round-winner" : "",
    player.status === "爆牌" ? "round-bust" : "",
    player.status === "Special Point" ? "round-special" : "",
    player.status === "過五關" ? "round-five" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return {
    className,
    text: `第 ${rank} 名 · ${statusText}${gainText}`,
  };
}

function winnerLabel(player) {
  if (player.status === "Special Point") return "本局勝利 · Special Point";
  if (player.status === "過五關") return "本局勝利 · 過五關";
  return "本局勝利";
}

function rankingHtml() {
  const rankings = state.phase === "settle" || state.phase === "roundResult" || state.phase === "finished" ? state.rankings : state.players;
  return rankings
    .map(
      (player, index) => `
        <div class="rank-row">
          <span>${index + 1}. ${player.name}</span>
          <strong>${player.status} · ${pointDisplay(player, false)} 點</strong>
        </div>
      `,
    )
    .join("");
}

function phaseLabel() {
  return {
    ready: "抽底牌",
    playing: "行動中",
    settle: "待分牌",
    roundResult: "本局結果",
    finished: "已結束",
  }[state.phase];
}

function hintText() {
  if (state.phase === "ready") return "按下抽底牌，所有玩家從手牌暗抽 1 張。";
  if (state.phase === "playing") {
    const player = activePlayer();
    if (!state.deck.length) return `公共牌堆已空，${player.name} 不能再續牌，可以停牌。`;
    return `${player.name} 的回合：續牌會從公共牌堆抽，最多湊到 5 張。`;
  }
  if (state.phase === "settle") return "本局已翻牌結束，按分牌重新分配牌池。";
  if (state.phase === "roundResult") return "本局分牌完成，確認結果後進入下一局。";
  return "七局完成，請查看最後分數。";
}

function speechText() {
  if (state.phase === "ready") return `第 ${state.round} 局準備好囉，抽底牌！`;
  if (state.phase === "playing") return `輪到 ${activePlayer().name}，暗牌保密，只有明牌會算進已知點數。`;
  if (state.phase === "settle") return "全部翻開囉，牌池準備分配，爆牌的人只能拿一張。";
  if (state.phase === "roundResult") return `${state.roundSummary?.winnerName ?? "本局贏家"} 得手了！看清楚這局怎麼分牌。`;
  return "勝負出爐，看看誰收集到最多分數。";
}

function formatTotal(value) {
  return Number.isInteger(value) ? `${value}` : `${value}`;
}

function pointDisplay(player, isActive) {
  if (state.phase === "settle" || state.phase === "roundResult" || state.phase === "finished") return formatTotal(totalFor(player));
  if (state.phase === "playing" && isActive) return formatTotal(knownTotalFor(player));
  if (state.phase === "ready") return "0";
  return "?";
}

function playerPointSummary(player, index) {
  if (state.phase === "settle" || state.phase === "roundResult" || state.phase === "finished") return `本局 ${formatTotal(totalFor(player))} 點`;
  if (state.phase === "playing" && index === state.activeIndex) return `已知 ${formatTotal(knownTotalFor(player))} 點`;
  if (state.phase === "playing") return "本局點數未知";
  return "尚未開牌";
}

els.drawBaseBtn.addEventListener("click", drawBaseCards);
els.hitBtn.addEventListener("click", hit);
els.standBtn.addEventListener("click", stand);
els.settleBtn.addEventListener("click", settleRound);
els.nextRoundBtn.addEventListener("click", goNextRound);
els.newGameBtn.addEventListener("click", startNewGame);
els.musicBtn.addEventListener("click", () => audioPlugin.toggleMusic(els.musicBtn));
els.playerCountBtns.forEach((button) => {
  button.addEventListener("click", () => {
    const nextCount = Number(button.dataset.playerCount);
    if (nextCount === selectedPlayerCount && state?.phase === "ready") return;
    if (els.roundDialog.open) els.roundDialog.close();
    if (els.scoreDialog.open) els.scoreDialog.close();
    audioPlugin.play("next");
    startNewGame(nextCount);
  });
});
els.dialogNewGameBtn.addEventListener("click", () => {
  els.scoreDialog.close();
  startNewGame();
});
els.closeScoreBtn.addEventListener("click", () => els.scoreDialog.close());

startNewGame();
