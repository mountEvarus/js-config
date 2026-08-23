type Money = {
  amount: number
  currency: string
}

export const formatMoney = ({ amount, currency }: Money): string =>
  `${amount.toFixed(2)} ${currency}`

export const isSettled = (balance: number): boolean => balance === 0
