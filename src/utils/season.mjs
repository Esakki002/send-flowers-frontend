/** December 20 through 31 in India. Automatically resets on January 1 IST. */
export function isChristmasSeason(instant = new Date()) {
  const ist = new Date(instant.getTime() + 330 * 60 * 1000);
  return ist.getUTCMonth() === 11 && ist.getUTCDate() >= 20;
}
