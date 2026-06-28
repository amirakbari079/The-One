/* داده‌ی اولیه — برگرفته از خرداد.xlsx و حسابداری_The_One.xlsx
   با اصلاح باگ‌های ساختاری که در بررسی پیدا شد (جزئیات در یادداشت داخل کد) */
(function (global) {
  var iso = function (j) { return Jalali.jalaliStrToIso(j); };

  function buildSeed() {
    var now = Jalali.todayIso();

    // ============ شخصی ============
    var accounts = [
      { id: 'acc-belo', name: 'بلو', type: 'bank', balance: 46000000 },
      { id: 'acc-resalat', name: 'رسالت', type: 'bank', balance: 54000000 },
      { id: 'acc-mellat', name: 'ملت', type: 'bank', balance: 12000000 },
      { id: 'acc-vipod', name: 'وی‌پاد', type: 'wallet', balance: 53000000 },
      { id: 'acc-sepah', name: 'سپه', type: 'bank', balance: 0 },
      { id: 'acc-mehr', name: 'مهر', type: 'bank', balance: 0 },
      { id: 'acc-boncard', name: 'بن کارت', type: 'wallet', balance: 0 },
      { id: 'acc-easy', name: 'ایزی', type: 'wallet', balance: 10000000 },
      { id: 'acc-saraafi', name: 'صرافی', type: 'exchange', balance: 0 }
    ];

    var investments = [
      { id: 'inv-gold-physical', name: 'طلا (۲۱.۳۴۵ گرم)', assetType: 'gold', quantity: 21.345, unit: 'gram', pricePerUnit: 15870000, purityFactor: 740 / 750, costBasis: null },
      { id: 'inv-gold-fund', name: 'صندوق طلا', assetType: 'fund', quantity: 1, unit: 'unit', pricePerUnit: 71000000, costBasis: null },
      { id: 'inv-meli', name: 'میلی', assetType: 'fund', quantity: 1, unit: 'unit', pricePerUnit: 0, costBasis: null },
      { id: 'inv-paxg', name: 'PaxG', assetType: 'crypto', quantity: 1, unit: 'unit', pricePerUnit: 5000000, costBasis: null },
      { id: 'inv-ahrom', name: 'اهرم', assetType: 'fund', quantity: 1, unit: 'unit', pricePerUnit: 23000000, costBasis: null },
      { id: 'inv-fixed', name: 'درآمد ثابت', assetType: 'fixed-income', quantity: 1, unit: 'unit', pricePerUnit: 0, costBasis: null },
      { id: 'inv-btc', name: 'بیت‌کوین', assetType: 'crypto', quantity: 1, unit: 'unit', pricePerUnit: 10000000, costBasis: null }
    ];

    var categories = [
      { id: 'cat-inc-job', name: 'موتور مد', type: 'income', color: '#2bc4b8' },
      { id: 'cat-inc-army', name: 'سربازی', type: 'income', color: '#5b8def' },
      { id: 'cat-inc-other', name: 'سایر درآمد', type: 'income', color: '#7fd1c9' },
      { id: 'cat-exp-loan', name: 'قسط وام', type: 'expense', color: '#c7572e' },
      { id: 'cat-exp-health', name: 'دندان‌پزشکی/درمان', type: 'expense', color: '#e08a55' },
      { id: 'cat-exp-gym', name: 'باشگاه', type: 'expense', color: '#e0a955' },
      { id: 'cat-exp-gadget', name: 'لوازم/دیجیتال', type: 'expense', color: '#c9a227' },
      { id: 'cat-exp-other', name: 'متفرقه', type: 'expense', color: '#8b93a7' }
    ];

    var loans = [
      { id: 'loan-belo', name: 'وام بلو', lender: 'بانک بلو', principal: null, remainingBalance: null, monthlyInstallment: 4600000, remainingMonths: null, startDate: null, note: 'باقی‌مونده‌ی وام در اکسل قبلی ثبت نشده بود — لطفاً وارد کن تا بدهی واقعی محاسبه شه' },
      { id: 'loan-resalat2', name: 'وام رسالت ۲', lender: 'بانک رسالت', principal: null, remainingBalance: null, monthlyInstallment: 7600000, remainingMonths: null, startDate: null, note: 'باقی‌مونده‌ی وام در اکسل قبلی ثبت نشده بود — لطفاً وارد کن تا بدهی واقعی محاسبه شه' }
    ];

    var receivables = [
      { id: 'rec-baghbazar', person: 'باغ بازار', amount: 100000000, note: '', date: now, status: 'open' },
      { id: 'rec-hossein', person: 'حسین (شخصی)', amount: 17500000, note: 'مانده‌ی ۵۰M منهای ۳۲.۵M دریافتی', date: now, status: 'open' }
    ];

    var transactions = [
      { id: 't-income-motormod', accountId: 'acc-vipod', date: now, amount: 12500000, category: 'cat-inc-job', description: 'درآمد ماهانه موتور مد', source: 'manual' },
      { id: 't-income-army', accountId: 'acc-vipod', date: now, amount: 6000000, category: 'cat-inc-army', description: 'حقوق سربازی', source: 'manual' },
      { id: 't-out-loan-belo', accountId: 'acc-belo', date: now, amount: -4600000, category: 'cat-exp-loan', description: 'قسط بلو', source: 'manual' },
      { id: 't-out-loan-resalat', accountId: 'acc-resalat', date: now, amount: -7600000, category: 'cat-exp-loan', description: 'قسط رسالت ۲', source: 'manual' }
    ];

    var budgets = [];
    var goals = [];

    // ============ کاری — The One ============
    var partners = [
      { id: 'p-hossein', code: 'T001', name: 'حسین تشرفی', type: 'channel', phone: '09121234567', address: 'موتور مد', nationalId: '1234567890' },
      { id: 'p-abolfazl', code: 'T002', name: 'ابوالفضل سنگالی', type: 'channel', phone: '02112345678', address: 'موتور بوتیک', nationalId: '10101010101' },
      { id: 'p-hassan', code: 'T004', name: 'حسن (دیجی‌موتو)', type: 'channel', phone: '', address: 'DIGI-MOTO', nationalId: '' }
    ];

    var products = [
      { id: 'pr-helmet', code: 'K001', name: 'کلاه Beon', unit: 'عدد', costPrice: 4500000, salePrice: 7500000, currentStock: 0 },
      { id: 'pr-bag', code: 'K002', name: 'کیف روپایی', unit: 'عدد', costPrice: 460000, salePrice: 675000, currentStock: 90 },
      { id: 'pr-gearset', code: 'K003', name: 'ست کراسی', unit: 'عدد', costPrice: 6900000, salePrice: 9000000, currentStock: 4 },
      { id: 'pr-bracelet', code: 'K004', name: 'دست‌بند', unit: 'عدد', costPrice: 500000, salePrice: 700000, currentStock: 10 },
      { id: 'pr-keychain', code: 'K005', name: 'جاسوئیچی', unit: 'عدد', costPrice: 500000, salePrice: 700000, currentStock: 9 }
    ];

    var inventoryMovements = [
      { id: 'im-helmet-in', date: iso('1403/01/05'), productId: 'pr-helmet', type: 'in', qty: 12, unitCost: 4500000, note: 'خرید اولیه کلاه (معامله ۱)' },
      { id: 'im-helmet-out', date: iso('1403/03/05'), productId: 'pr-helmet', type: 'out', qty: 12, unitCost: 4500000, unitPrice: 6258333, note: 'فروش کامل کلاه‌ها طی ۲ ماه — سود کل ۱۶,۹۰۰,۰۰۰' },

      { id: 'im-bag-in', date: iso('1403/02/01'), productId: 'pr-bag', type: 'in', qty: 300, unitCost: 460000, note: 'تولید ۳۰۰ عدد کیف روپایی (معامله ۲)' },
      { id: 'im-bag-out', date: iso('1403/03/22'), productId: 'pr-bag', type: 'out', qty: 210, unitCost: 460000, unitPrice: 675000, note: 'فروش ۲۱۰ عدد — سود ناخالص ۴۵,۱۵۰,۰۰۰' },

      { id: 'im-gearset-in', date: iso('1405/02/18'), productId: 'pr-gearset', type: 'in', qty: 8, unitCost: 6900000, note: 'خرید ۸ عدد ست کراسی (معامله ۳)' },
      { id: 'im-gearset-out', date: iso('1405/03/19'), productId: 'pr-gearset', type: 'out', qty: 4, unitCost: 6900000, unitPrice: 7450000, note: 'فروش ۴ عدد (۳تا ۷.۵M + ۱تا ۷.۳M) — سود خالص ۲,۲۰۰,۰۰۰' },

      { id: 'im-bracelet-in', date: iso('1403/01/01'), productId: 'pr-bracelet', type: 'in', qty: 10, unitCost: 500000, note: 'موجودی اولیه' },
      { id: 'im-keychain-in', date: iso('1403/01/01'), productId: 'pr-keychain', type: 'in', qty: 10, unitCost: 500000, note: 'موجودی اولیه' },
      { id: 'im-keychain-out', date: iso('1403/03/22'), productId: 'pr-keychain', type: 'out', qty: 1, unitCost: 500000, unitPrice: 700000, note: 'فروش ۱ عدد' }
    ];

    var salesInvoices = [
      {
        id: 'si-1', invoiceNo: 'ف-۰۰۱', date: iso('1403/03/05'), partnerId: 'p-hossein', status: 'cash',
        lines: [{ productId: 'pr-helmet', qty: 12, unitPrice: 6258333, unitCost: 4500000, discount: 0 }],
        note: 'فروش کامل کلاه‌ها از طریق حسین — معامله ۱'
      },
      {
        id: 'si-2', invoiceNo: 'ف-۰۰۲', date: iso('1403/03/22'), partnerId: 'p-hossein', status: 'credit',
        lines: [{ productId: 'pr-bag', qty: 210, unitPrice: 675000, unitCost: 460000, discount: 0 }],
        note: 'فروش ۲۱۰ کیف روپایی از طریق حسین — معامله ۲'
      },
      {
        id: 'si-3', invoiceNo: 'ف-۰۰۳', date: iso('1405/03/19'), partnerId: 'p-abolfazl', status: 'cash',
        lines: [
          { productId: 'pr-gearset', qty: 3, unitPrice: 7500000, unitCost: 6900000, discount: 0 },
          { productId: 'pr-gearset', qty: 1, unitPrice: 7300000, unitCost: 6900000, discount: 0 }
        ],
        note: 'فروش ۴ ست کراسی به ابوالفضل — معامله ۳'
      },
      {
        id: 'si-4', invoiceNo: 'ف-۰۰۴', date: iso('1403/03/22'), partnerId: 'p-hossein', status: 'cash',
        lines: [{ productId: 'pr-keychain', qty: 1, unitPrice: 700000, unitCost: 500000, discount: 0 }],
        note: ''
      }
    ];

    var purchaseInvoices = [
      { id: 'pi-1', invoiceNo: 'خ-۰۰۱', date: iso('1403/01/05'), partnerId: 'p-hossein', status: 'paid', lines: [{ productId: 'pr-helmet', qty: 12, unitCost: 4500000, discount: 0 }] },
      { id: 'pi-2', invoiceNo: 'خ-۰۰۲', date: iso('1403/02/01'), partnerId: 'p-hossein', status: 'paid', lines: [{ productId: 'pr-bag', qty: 300, unitCost: 460000, discount: 0 }], note: 'تولید مستقیم، نه خرید از تامین‌کننده' },
      { id: 'pi-3', invoiceNo: 'خ-۰۰۳', date: iso('1405/02/18'), partnerId: 'p-abolfazl', status: 'paid', lines: [{ productId: 'pr-gearset', qty: 8, unitCost: 6900000, discount: 0 }] }
    ];

    var receipts = [
      { id: 'rc-1', date: iso('1403/01/13'), partnerId: 'p-hossein', amount: 10375000, method: 'cash', note: 'بابت فاکتور ف-۰۰۱' },
      { id: 'rc-2', date: iso('1403/01/21'), partnerId: 'p-hossein', amount: 22850000, method: 'cash', note: 'بابت فاکتور ف-۰۰۱' },
      { id: 'rc-3', date: iso('1403/03/10'), partnerId: 'p-hossein', amount: 19000000, method: 'cash', note: 'بابت فاکتور ف-۰۰۲' }
    ];

    var payments = [];

    var ventures = [
      { id: 'v-theone', name: 'The One', description: 'فروش لوازم موتور — معاملات کلاه/کیف/ست کراسی' },
      { id: 'v-digimoto', name: 'DIGI-MOTO', description: 'سایت فروشگاهی حسن — مدل درصدی از سود فروش آنلاین (هنوز نهایی نشده)' }
    ];

    // ============ لایه‌ی اتصال ============
    var equityDraws = [];

    return {
      accounts: accounts, investments: investments, categories: categories, loans: loans,
      receivables: receivables, transactions: transactions, budgets: budgets, goals: goals,
      partners: partners, products: products, inventoryMovements: inventoryMovements,
      salesInvoices: salesInvoices, purchaseInvoices: purchaseInvoices, receipts: receipts,
      payments: payments, ventures: ventures, equityDraws: equityDraws
    };
  }

  function seedIfEmpty() {
    return DB.get('meta', 'seeded').then(function (row) {
      if (row && row.value) return false;
      var data = buildSeed();
      return Promise.all([
        DB.bulkPut('accounts', data.accounts),
        DB.bulkPut('investments', data.investments),
        DB.bulkPut('categories', data.categories),
        DB.bulkPut('loans', data.loans),
        DB.bulkPut('receivables', data.receivables),
        DB.bulkPut('transactions', data.transactions),
        DB.bulkPut('budgets', data.budgets),
        DB.bulkPut('goals', data.goals),
        DB.bulkPut('partners', data.partners),
        DB.bulkPut('products', data.products),
        DB.bulkPut('inventoryMovements', data.inventoryMovements),
        DB.bulkPut('salesInvoices', data.salesInvoices),
        DB.bulkPut('purchaseInvoices', data.purchaseInvoices),
        DB.bulkPut('receipts', data.receipts),
        DB.bulkPut('payments', data.payments),
        DB.bulkPut('ventures', data.ventures),
        DB.bulkPut('equityDraws', data.equityDraws)
      ]).then(function () {
        return DB.put('meta', { key: 'seeded', value: true, at: new Date().toISOString() });
      }).then(function () { return true; });
    });
  }

  global.Seed = { buildSeed: buildSeed, seedIfEmpty: seedIfEmpty };
})(window);
