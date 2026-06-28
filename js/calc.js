/* موتور محاسبات — همه‌ی منطق مشتق‌شده اینجاست، جدا از UI */
(function (global) {

  // ---------- شخصی ----------
  function investmentValue(inv) {
    if (inv.assetType === 'gold' && inv.purityFactor) {
      return inv.purityFactor * inv.pricePerUnit * inv.quantity;
    }
    return inv.pricePerUnit * inv.quantity;
  }

  function totalCash(accounts) { return Utils.sum(accounts, function (a) { return a.balance; }); }
  function totalInvestments(investments) { return Utils.sum(investments, investmentValue); }
  function totalReceivables(receivables) {
    return Utils.sum(receivables.filter(function (r) { return r.status !== 'settled'; }), function (r) { return r.amount; });
  }
  function totalLoanRemaining(loans) {
    return Utils.sum(loans, function (l) { return l.remainingBalance || 0; });
  }
  function hasUnknownLoanBalances(loans) {
    return loans.some(function (l) { return l.remainingBalance === null || l.remainingBalance === undefined; });
  }
  function totalMonthlyInstallments(loans) {
    return Utils.sum(loans, function (l) { return l.monthlyInstallment || 0; });
  }

  function personalNetWorth(state, businessEquityValue) {
    var cash = totalCash(state.accounts);
    var inv = totalInvestments(state.investments);
    var rec = totalReceivables(state.receivables);
    var debt = totalLoanRemaining(state.loans);
    var equity = businessEquityValue || 0;
    return {
      cash: cash, investments: inv, receivables: rec, debt: debt, businessEquity: equity,
      netWorth: cash + inv + rec + equity - debt,
      hasUnknownDebt: hasUnknownLoanBalances(state.loans)
    };
  }

  function monthlyIncomeExpense(transactions, monthKey) {
    var rows = transactions.filter(function (t) { return Utils.monthKey(t.date) === monthKey; });
    var income = Utils.sum(rows.filter(function (t) { return t.amount > 0; }), function (t) { return t.amount; });
    var expense = Utils.sum(rows.filter(function (t) { return t.amount < 0; }), function (t) { return -t.amount; });
    return { income: income, expense: expense, net: income - expense, rows: rows };
  }

  function spendingByCategory(transactions, categories, monthKey) {
    var catMap = {}; categories.forEach(function (c) { catMap[c.id] = c; });
    var rows = transactions.filter(function (t) { return t.amount < 0 && (!monthKey || Utils.monthKey(t.date) === monthKey); });
    var grouped = Utils.groupBy(rows, function (t) { return t.category || 'uncategorized'; });
    return Object.keys(grouped).map(function (catId) {
      var cat = catMap[catId];
      return {
        categoryId: catId,
        name: cat ? cat.name : 'بدون دسته',
        color: cat ? cat.color : '#8b93a7',
        total: Utils.sum(grouped[catId], function (t) { return -t.amount; })
      };
    }).sort(function (a, b) { return b.total - a.total; });
  }

  // ---------- کاری (The One) ----------
  function invoiceLineProfit(line) {
    return (line.unitPrice - line.unitCost) * line.qty - (line.discount || 0);
  }
  function invoiceTotal(line) {
    return line.unitPrice * line.qty - (line.discount || 0);
  }
  function purchaseLineTotal(line) {
    return line.unitCost * line.qty - (line.discount || 0);
  }

  function salesInvoiceTotals(inv) {
    var total = Utils.sum(inv.lines, invoiceTotal);
    var profit = Utils.sum(inv.lines, invoiceLineProfit);
    return { total: total, profit: profit };
  }

  function productStockFromMovements(productId, movements) {
    var rows = movements.filter(function (m) { return m.productId === productId; });
    var stock = 0, costSum = 0, costQty = 0;
    rows.forEach(function (m) {
      if (m.type === 'in') { stock += m.qty; costSum += m.qty * m.unitCost; costQty += m.qty; }
      else { stock -= m.qty; }
    });
    var avgCost = costQty ? costSum / costQty : 0;
    return { stock: stock, avgCost: avgCost };
  }

  /** سود ناخالص واقعی = فقط روی واحدهای فروش‌رفته (COGS-matched)، نه کل خرید منهای کل فروش */
  function businessProfitReport(state) {
    var totalRevenue = 0, totalCOGS = 0, totalProfit = 0;
    state.salesInvoices.forEach(function (inv) {
      inv.lines.forEach(function (line) {
        totalRevenue += invoiceTotal(line);
        totalCOGS += line.unitCost * line.qty;
        totalProfit += invoiceLineProfit(line);
      });
    });
    var inventoryAtCost = Utils.sum(state.products, function (p) { return p.currentStock * p.costPrice; });
    var inventoryAtSaleValue = Utils.sum(state.products, function (p) { return p.currentStock * p.salePrice; });
    return {
      totalRevenue: totalRevenue, totalCOGS: totalCOGS, totalProfit: totalProfit,
      inventoryAtCost: inventoryAtCost, inventoryAtSaleValue: inventoryAtSaleValue,
      potentialRemainingProfit: inventoryAtSaleValue - inventoryAtCost
    };
  }

  function partnerBalance(partnerId, state) {
    var sold = Utils.sum(
      state.salesInvoices.filter(function (i) { return i.partnerId === partnerId; }),
      function (i) { return salesInvoiceTotals(i).total; }
    );
    var received = Utils.sum(
      state.receipts.filter(function (r) { return r.partnerId === partnerId; }),
      function (r) { return r.amount; }
    );
    var bought = Utils.sum(
      state.purchaseInvoices.filter(function (i) { return i.partnerId === partnerId; }),
      function (i) { return Utils.sum(i.lines, purchaseLineTotal); }
    );
    var paid = Utils.sum(
      state.payments.filter(function (p) { return p.partnerId === partnerId; }),
      function (p) { return p.amount; }
    );
    return { sold: sold, received: received, bought: bought, paid: paid, balance: sold - received - (bought - paid) };
  }

  function partnerPerformance(state) {
    return state.partners.map(function (p) {
      var invoices = state.salesInvoices.filter(function (i) { return i.partnerId === p.id; });
      var revenue = Utils.sum(invoices, function (i) { return salesInvoiceTotals(i).total; });
      var profit = Utils.sum(invoices, function (i) { return salesInvoiceTotals(i).profit; });
      var bal = partnerBalance(p.id, state);
      return {
        partner: p, revenue: revenue, profit: profit, invoiceCount: invoices.length,
        receivableBalance: bal.balance
      };
    }).sort(function (a, b) { return b.revenue - a.revenue; });
  }

  function arAging(state) {
    return state.partners.map(function (p) {
      var bal = partnerBalance(p.id, state);
      return { partner: p, balance: bal.balance };
    }).filter(function (r) { return Math.round(r.balance) !== 0; })
      .sort(function (a, b) { return b.balance - a.balance; });
  }

  /** ارزش سهم کاربر در کسب‌وکار = سرمایه‌ی در گردش (نقد دریافتنی منهای پرداختنی) + ارزش موجودی به قیمت تمام‌شده + سود انباشته − برداشت‌ها */
  function businessEquityValue(state) {
    var report = businessProfitReport(state);
    var cashPosition = Utils.sum(state.receipts, function (r) { return r.amount; }) -
      Utils.sum(state.payments, function (p) { return p.amount; });
    var draws = Utils.sum(state.equityDraws, function (d) { return d.direction === 'toPersonal' ? d.amount : -d.amount; });
    return report.inventoryAtCost + cashPosition - draws;
  }

  global.Calc = {
    investmentValue: investmentValue, totalCash: totalCash, totalInvestments: totalInvestments,
    totalReceivables: totalReceivables, totalLoanRemaining: totalLoanRemaining,
    hasUnknownLoanBalances: hasUnknownLoanBalances, totalMonthlyInstallments: totalMonthlyInstallments,
    personalNetWorth: personalNetWorth, monthlyIncomeExpense: monthlyIncomeExpense,
    spendingByCategory: spendingByCategory, invoiceLineProfit: invoiceLineProfit,
    invoiceTotal: invoiceTotal, purchaseLineTotal: purchaseLineTotal, salesInvoiceTotals: salesInvoiceTotals,
    productStockFromMovements: productStockFromMovements, businessProfitReport: businessProfitReport,
    partnerBalance: partnerBalance, partnerPerformance: partnerPerformance, arAging: arAging,
    businessEquityValue: businessEquityValue
  };
})(window);
