/* Gravity Algebra: what happens to F = G·M₁·M₂ ÷ R² when each of the three is multiplied by a factor. */
const GravalgebraModel = Next.model({
  variables: {
    m1: { start: 1, options: [1 / 3, 1 / 2, 1, 2, 3] },
    m2: { start: 1, options: [1 / 3, 1 / 2, 1, 2, 3] },
    r:  { start: 1, options: [1 / 3, 1 / 2, 1, 2, 3] }
  },
  compute: v => ({ ratio: v.m1 * v.m2 / v.r ** 2 })
});
