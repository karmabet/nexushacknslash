// Active play time only; both routes reach the same bounded threat tier.
export function difficultyFor(seconds, score) {
 const tier = Math.min(6, Math.max(0, Math.floor(seconds / 55), Math.floor(score / 18)));
 return { tier, enemies:5+tier*2, speed:0.8+tier*0.14, chaseRange:38+tier*5 };
}
