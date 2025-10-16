function computeBalances(memberIds, expenses) {
  const nets = {}
  for (const id of memberIds) nets[String(id)] = 0
  for (const e of expenses) {
    const amt = Math.trunc(e.amountInCents)
    const shared = e.sharedBy.map(String)
    const n = shared.length
    if (n === 0) continue
    const base = Math.trunc(amt / n)
    const remainder = amt - base * n
    const sorted = [...shared].sort()
    const extras = new Set(sorted.slice(0, Math.min(remainder, sorted.length)))
    for (const u of shared) {
      const share = base + (extras.has(u) ? 1 : 0)
      nets[String(u)] = (nets[String(u)] || 0) - share
    }
    nets[String(e.paidBy)] = (nets[String(e.paidBy)] || 0) + amt
  }
  return nets
}

function computeSettlement(balances) {
  const payments = []
  const creditors = []
  const debtors = []
  for (const [u, amt] of Object.entries(balances)) {
    if (amt > 0) creditors.push([u, amt])
    else if (amt < 0) debtors.push([u, -amt])
  }
  creditors.sort((a,b)=>b[1]-a[1])
  debtors.sort((a,b)=>b[1]-a[1])
  let i=0, j=0
  while (i<debtors.length && j<creditors.length) {
    const [debUser, debAmt] = debtors[i]
    const [credUser, credAmt] = creditors[j]
    const pay = Math.min(debAmt, credAmt)
    payments.push({ from: debUser, to: credUser, amountInCents: pay })
    const newDeb = debAmt - pay
    const newCred = credAmt - pay
    if (newDeb === 0) i++ 
    else debtors[i][1] = newDeb
    
    if (newCred === 0) j++ 
    else creditors[j][1] = newCred
  }
  return payments
}

module.exports = { computeBalances, computeSettlement }
