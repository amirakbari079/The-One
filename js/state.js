/* مدیریت وضعیت سراسری — همه‌ی داده‌ها رو در حافظه نگه می‌داره و بعد از هر تغییر UI رو خبر می‌کنه */
(function (global) {
  var state = {
    accounts: [], investments: [], categories: [], loans: [], receivables: [],
    transactions: [], budgets: [], goals: [], importBatches: [],
    partners: [], products: [], inventoryMovements: [], salesInvoices: [],
    purchaseInvoices: [], receipts: [], payments: [], ventures: [], equityDraws: []
  };
  var listeners = [];

  function loadAll() {
    var keys = Object.keys(state);
    return Promise.all(keys.map(function (k) { return DB.getAll(k); })).then(function (results) {
      keys.forEach(function (k, i) { state[k] = results[i]; });
      notify();
      return state;
    });
  }

  function notify() { listeners.forEach(function (fn) { fn(state); }); }
  function subscribe(fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (l) { return l !== fn; }); }; }

  function save(storeName, obj) {
    if (!obj.id) obj.id = Utils.uid();
    return DB.put(storeName, obj).then(function () { return loadAll(); });
  }
  function saveMany(storeName, arr) {
    return DB.bulkPut(storeName, arr).then(function () { return loadAll(); });
  }
  function removeItem(storeName, id) {
    return DB.remove(storeName, id).then(function () { return loadAll(); });
  }

  global.AppState = {
    state: state, loadAll: loadAll, subscribe: subscribe,
    save: save, saveMany: saveMany, removeItem: removeItem
  };
})(window);
