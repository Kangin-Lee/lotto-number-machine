export const getLottoNumbers = () => {
  const picked = new Set();
  while (picked.size < 6) picked.add(Math.floor(Math.random() * 45) + 1);
  const main = [...picked].sort((a, b) => a - b);
  let bonus;
  do {
    bonus = Math.floor(Math.random() * 45) + 1;
  } while (picked.has(bonus));
  return { main, bonus };
};

export const getLottoSets = (count) =>
  Array.from({ length: count }, () => getLottoNumbers());

// 누적 가중치 기반 인덱스 추첨
const weightedPickIndex = (pool) => {
  const total = pool.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= pool[i].weight;
    if (r <= 0) return i;
  }
  return pool.length - 1;
};

// frequency: { 1: n, 2: n, ..., 45: n } 형태. weight = (freq + 1) ** WEIGHT_EXPONENT.
// 실제 빈도 편차(141~182)가 좁아 선형으론 티가 안 나서 8제곱으로 증폭.
// 0회여도 +1 스무딩으로 확률이 완전히 0이 되지는 않음.
const WEIGHT_EXPONENT = 8;

export const getWeightedLottoNumbers = (frequency) => {
  const pool = [];
  for (let n = 1; n <= 45; n++) {
    const f = (frequency?.[n] ?? 0) + 1;
    pool.push({ num: n, weight: f ** WEIGHT_EXPONENT });
  }
  const picked = [];
  for (let i = 0; i < 6; i++) {
    const idx = weightedPickIndex(pool);
    picked.push(pool[idx].num);
    pool.splice(idx, 1);
  }
  const main = picked.sort((a, b) => a - b);
  const bonusIdx = weightedPickIndex(pool);
  return { main, bonus: pool[bonusIdx].num };
};

export const getWeightedLottoSets = (count, frequency) =>
  Array.from({ length: count }, () => getWeightedLottoNumbers(frequency));
