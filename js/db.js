/* لایه‌ی ذخیره‌سازی — IndexedDB
   دیتابیس واحد با استورهای جدا برای حسابداری شخصی، کاری (The One)، و لایه‌ی اتصال */
(function (global) {
  var DB_NAME = 'TheOneFinanceDB';
  var DB_VERSION = 1;
  var _db = null;

  var STORES = {
    // ---------- شخصی ----------
    accounts: { key: 'id', indexes: [] },
    transactions: { key: 'id', indexes: ['accountId', 'date', 'category'] },
    loans: { key: 'id', indexes: [] },
    investments: { key: 'id', indexes: [] },
    receivables: { key: 'id', indexes: [] },
    categories: { key: 'id', indexes: ['type'] },
    budgets: { key: 'id', indexes: ['categoryId'] },
    goals: { key: 'id', indexes: [] },
    importBatches: { key: 'id', indexes: [] },

    // ---------- کاری (The One) ----------
    products: { key: 'id', indexes: ['code'] },
    partners: { key: 'id', indexes: ['code', 'type'] },
    inventoryMovements: { key: 'id', indexes: ['productId', 'date'] },
    salesInvoices: { key: 'id', indexes: ['partnerId', 'date'] },
    purchaseInvoices: { key: 'id', indexes: ['partnerId', 'date'] },
    receipts: { key: 'id', indexes: ['partnerId', 'date'] },
    payments: { key: 'id', indexes: ['partnerId', 'date'] },
    ventures: { key: 'id', indexes: [] },

    // ---------- لایه‌ی اتصال ----------
    equityDraws: { key: 'id', indexes: ['date'] },

    // ---------- متا ----------
    meta: { key: 'key', indexes: [] }
  };

  function open() {
    if (_db) return Promise.resolve(_db);
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        Object.keys(STORES).forEach(function (name) {
          if (!db.objectStoreNames.contains(name)) {
            var cfg = STORES[name];
            var store = db.createObjectStore(name, { keyPath: cfg.key, autoIncrement: cfg.key === 'id' });
            cfg.indexes.forEach(function (idx) {
              store.createIndex(idx, idx, { unique: false });
            });
          }
        });
      };
      req.onsuccess = function (e) { _db = e.target.result; resolve(_db); };
      req.onerror = function (e) { reject(e.target.error); };
    });
  }

  function tx(storeNames, mode) {
    return open().then(function (db) {
      return db.transaction(storeNames, mode || 'readonly');
    });
  }

  function getAll(storeName) {
    return tx([storeName]).then(function (t) {
      return new Promise(function (resolve, reject) {
        var req = t.objectStore(storeName).getAll();
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function get(storeName, key) {
    return tx([storeName]).then(function (t) {
      return new Promise(function (resolve, reject) {
        var req = t.objectStore(storeName).get(key);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function put(storeName, obj) {
    return tx([storeName], 'readwrite').then(function (t) {
      return new Promise(function (resolve, reject) {
        var req = t.objectStore(storeName).put(obj);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function bulkPut(storeName, arr) {
    return tx([storeName], 'readwrite').then(function (t) {
      return new Promise(function (resolve, reject) {
        var store = t.objectStore(storeName);
        arr.forEach(function (obj) { store.put(obj); });
        t.oncomplete = function () { resolve(); };
        t.onerror = function () { reject(t.error); };
      });
    });
  }

  function remove(storeName, key) {
    return tx([storeName], 'readwrite').then(function (t) {
      return new Promise(function (resolve, reject) {
        var req = t.objectStore(storeName).delete(key);
        req.onsuccess = function () { resolve(); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function clearStore(storeName) {
    return tx([storeName], 'readwrite').then(function (t) {
      return new Promise(function (resolve, reject) {
        var req = t.objectStore(storeName).clear();
        req.onsuccess = function () { resolve(); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function clearAll() {
    return Promise.all(Object.keys(STORES).map(clearStore));
  }

  function getAllByIndex(storeName, indexName, value) {
    return tx([storeName]).then(function (t) {
      return new Promise(function (resolve, reject) {
        var req = t.objectStore(storeName).index(indexName).getAll(value);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  global.DB = {
    STORES: STORES,
    open: open,
    getAll: getAll,
    get: get,
    put: put,
    bulkPut: bulkPut,
    remove: remove,
    clearStore: clearStore,
    clearAll: clearAll,
    getAllByIndex: getAllByIndex
  };
})(window);
