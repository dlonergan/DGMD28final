// The main purpose of this module is to create data for the application

// format a stock information object
function stockItem(ticker, name, price) {
  return {ticker: ticker, name: name, price: price};
}

// create stock data for the application
// (Dow Jones Industrial Average)
export function createStockData() {
  let stockData = {};
  stockData["MMM"] = stockItem("MMM", "3M", 143.34);
  stockData["AXP"] = stockItem("AXP", "American Express", 312.32);
  stockData["AMGN"] = stockItem("AMGN", "Amgen", 329.59);
  stockData["AMZN"] = stockItem("AMZN", "Amazon", 266.68);
  stockData["AAPL"] = stockItem("AAPL", "Apple", 292.68);
  stockData["BA"] = stockItem("BA", "Boeing", 238.21);
  stockData["CAT"] = stockItem("CAT", "Caterpillar", 926.79);
  stockData["CVX"] = stockItem("CVX", "Chevron", 184.74);
  stockData["CSCO"] = stockItem("CSCO", "Cisco", 98.72);
  stockData["KO"] = stockItem("KO", "Coca-Cola", 78.66);
  stockData["DIS"] = stockItem("DIS", "Disney", 104.90);
  stockData["GS"] = stockItem("GS", "Goldman Sachs", 944.86);
  stockData["HD"] = stockItem("HD", "Home Depot", 311.40);
  stockData["HON"] = stockItem("HON", "Honeywell", 219.11);
  stockData["IBM"] = stockItem("IBM", "IBM", 223.55);
  stockData["JNJ"] = stockItem("JNJ", "Johnson & Johnson", 221.43);
  stockData["JPM"] = stockItem("JPM", "JPMorgan Chase", 300.00);
  stockData["MCD"] = stockItem("MCD", "McDonald's", 274.60);
  stockData["MRK"] = stockItem("MRK", "Merck", 111.28);
  stockData["MSFT"] = stockItem("MSFT", "Microsoft", 412.66);
  stockData["NKE"] = stockItem("NKE", "Nike", 42.39);
  stockData["NVDA"] = stockItem("NVDA", "Nvidia", 219.44);
  stockData["PG"] = stockItem("PG", "Procter & Gamble", 143.36);
  stockData["CRM"] = stockItem("CRM", "Salesforce", 177.49);
  stockData["SHW"] = stockItem("SHW", "Sherwin-Williams", 312.70);
  stockData["TRV"] = stockItem("TRV", "Travelers Companies, Inc.", 297.13);
  stockData["UNH"] = stockItem("UNH", "UnitedHealth Group", 384.44);
  stockData["VZ"] = stockItem("VZ", "Verizon", 47.23);
  stockData["V"] = stockItem("V", "Visa", 323.86);
  stockData["WMT"] = stockItem("WMT", "Walmart", 127.59);
  return stockData;  
}    

// create data for a test user
export function createUserData(userId) {
  let userStocks = {};   
  userStocks["IBM"] = 10;  
  userStocks["VZ"] = 20;  
  return {
      id: userId,
      funds: 10000,
      stocks: userStocks,
  }    
}    

// create a copy of user data
export function createUserCopy(user) {
  return {
      id: user.userId,
      funds: user.funds,
      stocks: user.stocks,
  }    
}    

// subtract user sell quantities from the user data object stock quantities
export function sellUserStock(user, qtyObj) {
  let upUser = createUserCopy(user);
  const keys = Object.keys(qtyObj);  
  for (const ticker of keys) { 
    const qty = parseInt(qtyObj[ticker]);  
    const owned = user.stocks[ticker];  
    if (qty == owned) {
      delete upUser.stocks[ticker];
    } else {
      upUser.stocks[ticker] = owned - qty;  
    }
  }    
  return upUser;  
}    

// add user sell quantities to the user data object stock quantities
export function buyUserStock(user, qtyObj) {
  let upUser = createUserCopy(user);
  const keys = Object.keys(qtyObj);  
  for (const ticker of keys) { 
    const qty = parseInt(qtyObj[ticker]);  
    const owned = user.stocks[ticker];  
    if (owned) {
      upUser.stocks[ticker] = owned + qty;  
    } else {
      upUser.stocks[ticker] = qty;  
    }
  }    
  return upUser;  
}    

