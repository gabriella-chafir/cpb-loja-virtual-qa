/** "Rs. 1500" -> 1500. Aceita negativo ("Rs. -800"), que o site hoje exibe. */
export const parsePrice = (text: string): number => {
  const match = text.replace(/\s+/g, ' ').match(/-?\d+/);
  expect(match, `preço legível em "${text}"`).to.not.equal(null);
  return Number((match as RegExpMatchArray)[0]);
};
