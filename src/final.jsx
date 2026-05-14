import {createContext, useContext, useState, useEffect } from "react";
import {Routes, Route, Link, useParams} from 'react-router-dom';
//import {BrowserRouter as Router} from 'react-router-dom';
import {HashRouter as Router} from 'react-router-dom';
import {createStockData, createUserData, createUserCopy,
   sellUserStock, buyUserStock} from './loaddata.js'
import './final.css';

// only and global state context
const MyContext = createContext();

// Validate a quantity used to specify 
// a number of stocks to buy or sell
function validateQuantity(qty) {
  let errmsg = null;   
  const qtyNum = parseInt(qty);
  if (Number.isNaN(qtyNum)) {
    errmsg = "Quantity is not a valid number";
  }
  else if (qtyNum < 0) {
    errmsg = "Quantity may not be negative";
  }    
  return { qty: qtyNum, errmsg: errmsg };  
}    

function MyRouteApp()
{
	return (
		<Router>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/funds" element={<Funds />} />
                <Route path="/buy" element={<Buy />} />
                <Route path="/dev" element={<Dev />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
		</Router>
	)
}

function Nav()
{
	return (
		<ul id='main-nav'>
		<li><Link to="/">Home</Link></li>
		<li><Link to="/funds">Funds</Link></li>
		<li><Link to="/buy">Buy</Link></li>
		<li><Link to="/dev">Development Tools</Link></li>
		</ul>
	);
}

function Header()
{
	return (
	<div className='header'>
	<Nav />
	</div>
	)
}

// This component is used by the home page
// It displays a row per stock owned by the user (and how many)
// The user can view or sell the stocks
function SellRows(props) {
  const elements = [];
  let keys = Object.keys(props.user.stocks)  
  let totValue = 0.0;  
  for (const ticker of keys) { 
    const listing = props.stocks[ticker];  
    const price = listing.price;
    const sharesOwned = props.user.stocks[ticker];
    totValue += (sharesOwned * price);  
    elements.push(<tr key={ticker}>
        <td className="left-aligned">{props.stocks[ticker].name}</td>
        <td className="left-aligned">{ticker}</td>
        <td>{price.toFixed(2)}</td>
        <td>{sharesOwned}</td>
        <td>
          <input type="text" 
            id={ticker + "-sell-qty"} 
            name={ticker + "-sell-qty"} 
            value={props.qtyObj[ticker] ?? ""} 
            onChange={(e) => {
              const newQtyObj = {...props.qtyObj};  
              newQtyObj[ticker] = e.target.value;
              props.setQtyObj(newQtyObj);  
            }}/>
        </td> 
    </tr>);   
  }

  // and it's another React Gotcha  
  // "Cannot update a component (Home) while rendering a different component (SellRows)."
  // props.setTotalValue(totValue);

  useEffect(function() {
    props.setTotalValue(totValue);
  }, [props.setTotalValue, totValue]);

  return <table>
           <thead> 
             <tr><th>Name</th><th>Symbol</th><th>Price</th><th>Owned</th><th>Quantity</th></tr> 
           </thead> 
           <tbody>
             {elements}
           </tbody>
        </table>;
}

// This is the sell stock button handler
// It validates the number per stock is valid (a non-negative integer
// that is less than or equal to the number of stocks owned)
function sellStocks(e, qtyObj, setQtyObj, stocks, user, setUser, setStatusBar) {
  e.preventDefault();  
  let totalProceeds = 0.0;  
  const keys = Object.keys(qtyObj);  
  for (const ticker of keys) { 
    const qty = qtyObj[ticker];  
    const result = validateQuantity(qty);
    if (result.errmsg != null) {
      alert(`${stocks[ticker].name} (${ticker}) - ${result.errmsg}`);
      return;  
    }
    if (qty > user.stocks[ticker]) {
      alert(`${stocks[ticker].name} (${ticker}) - This is more shares than you own`);
      return;  
    }    
    totalProceeds += (result.qty * stocks[ticker].price);
  }    
  let upUser = sellUserStock(user, qtyObj); 
  upUser.funds += totalProceeds;
  setUser(upUser);
  localStorage.setItem("user", JSON.stringify(upUser));
  setQtyObj({});
  setStatusBar("sale completed successfully");
}

// The home page allows the user to view and optionally sell their stock
function Home()
{
    const {
      user,
      stocks,
      setUser,
      statusBar,
      setStatusBar      
    } = useContext(MyContext);

    // The quantity state variables (object used as an associative array)
    // Entries are created only for stocks that the user enters a quantity
    const [qtyObj, setQtyObj] = useState({});  
    // State for the field that shows the total value of stocks the user owns
    const [totalValue, setTotalValue] = useState(0);  

	return (
		<div className='page'>
	      <Header />
		  <h1>Stock Portfolio</h1>
		  View and sell your stocks here.
          <SellRows stocks={stocks} qtyObj={qtyObj} setQtyObj={setQtyObj} 
            user={user} setUser={setUser} setTotalValue={setTotalValue} />
          <br /><br />
          <div>Total Value: {totalValue} </div>
          <br /><br />
          <button onClick={e => {
            sellStocks(e, qtyObj, setQtyObj, stocks, user, setUser, setStatusBar);  
        }}>Sell Stocks</button>
        <br /><br />
        <p>Your current balance: { user.funds.toFixed(2) }</p><br /><br />
        <h2>{statusBar}</h2> 
		</div>
	)
}

// default page not found
function NotFound()
{
	return (
		<div className='page'>
		<Header />
		<h1>Page Not Found</h1>
		</div>
	)
}

// A button handler for the funds page
// This function validates and adds funds to the users account
function addFunds(e, addAmount, user, setUser, setStatusBar) {
    e.preventDefault();  
    let addAmountNum = parseFloat(addAmount);
    if (Number.isNaN(addAmountNum)) {
      alert("Amount must be a valid number greather than zero");    
      return;  
    }    
    if (addAmountNum <= 0) {
      alert("Amount must be a valid number greather than zero");    
      return;  
    }        
    let userCopy = createUserCopy(user);
    userCopy.funds += addAmountNum;
    setUser(userCopy); 
    localStorage.setItem("user", JSON.stringify(userCopy));
    setStatusBar(`${addAmountNum} has been added to your account`); 
}    

// A button handler for the funds page
// This function validates and withdraws funds from users account
function subFunds(e, subAmount, user, setUser, setStatusBar) {
    e.preventDefault();  
    let subAmountNum = parseFloat(subAmount);
    if (Number.isNaN(subAmountNum)) {
      alert("Amount must be a valid number greater than zero");    
      return;  
    }    
    if (subAmountNum <= 0 || subAmountNum > user.funds) {
      alert("Amount must be greater than zero and not greater than your balance");    
      return;  
    }        
    let userCopy = createUserCopy(user);
    userCopy.funds -= subAmountNum;
    setUser(userCopy); 
    localStorage.setItem("user", JSON.stringify(userCopy));
    setStatusBar(`${subAmountNum} has been withdrawn from your account`); 
}    

// The funds page allows the user to deposit or withdraw funds
function Funds()
{
    const {
      user,
      stocks,
      setUser,
      statusBar,
      setStatusBar      
    } = useContext(MyContext);

    // state variables for the deposit / withdrawal input fields
    const [addAmount, setAddAmount] = useState(0);  
    const [subAmount, setSubAmount] = useState(0);  

	return (
		<div className='page'>
		<Header />
		<h1>Funds</h1>
        View, add, and withdraw funds.<br /><br />
        <p>Your current balance: { user.funds.toFixed(2) }</p><br /><br />

        <h2>Add Funds to your account</h2>
        <form className='addform'>  
          <label htmlFor="add-amt">Amount: </label>
          <input type="text" id="add-amt" name="add-amt" value={addAmount ?? ""} 
              onChange={(e) => setAddAmount(e.target.value)}/>
          <br />
          <button onClick={e => {
            addFunds(e, addAmount, user, setUser, setStatusBar);  
          }}>Add Funds</button>
          <br /><br />
        </form>
        <br /><br />


        <h2>Withdraw Funds from your account</h2>
        <form className='subform'>  
          <label htmlFor="sub-amt">Amount: </label>
          <input type="text" id="sub-amt" name="sub-amt" value={subAmount ?? ""} 
              onChange={(e) => setSubAmount(e.target.value)}/>
          <br />
          <button onClick={e => {
            subFunds(e, subAmount, user, setUser, setStatusBar);  
          }}>Withdraw Funds</button>
          <br /><br />
        </form>

		</div>
	)
}

// This component is used by the buy page
// It displays a row per stock available to buy
function BuyRows(props) {
  const elements = [];
  let keys = Object.keys(props.stocks)  
  for (const ticker of keys) { 
    const listing = props.stocks[ticker];  
    elements.push(<tr key={ticker}>
        <td className="left-aligned">{props.stocks[ticker].name}</td>
        <td className="left-aligned">{ticker}</td>
        <td>{props.stocks[ticker].price.toFixed(2)}</td>
        <td>
          <input type="text" 
            id={ticker + "-buy-qty"} 
            name={ticker + "-buy-qty"} 
            value={props.qtyObj[ticker] ?? ""} 
            onChange={(e) => {
              const newQtyObj = {...props.qtyObj};  
              newQtyObj[ticker] = e.target.value;
              props.setQtyObj(newQtyObj);  
            }}/>
        </td> 
    </tr>);   
  } 

  return <table>
           <thead> 
             <tr><th>Name</th><th>Symbol</th><th>Price</th><th>Quantity</th></tr> 
           </thead> 
           <tbody>
             {elements}
           </tbody>
        </table>;
}

// This is the buy stock button handler
// It validates the number per stock is valid (a non-negative integer)
// and that the total price is not greater than the users balance  
function buyStocks(e, qtyObj, setQtyObj, stocks, user, setUser, setStatusBar) {
  e.preventDefault();  
  let totalPrice = 0.0;  
  const keys = Object.keys(qtyObj);  
  for (const ticker of keys) { 
    const qty = qtyObj[ticker];  
    const result = validateQuantity(qty);
    if (result.errmsg != null) {
      alert(`${stocks[ticker].name} (${ticker}) - ${result.errmsg}`);
      return;  
    }
    totalPrice += (result.qty * stocks[ticker].price);
  }    
  if (totalPrice > user.funds) {
    alert(`The total purchase price of ${totalPrice} exceeds your funds of ${user.funds}`);
    return;  
  }    
  let upUser = buyUserStock(user, qtyObj); 
  upUser.funds -= totalPrice;
  setUser(upUser);
  localStorage.setItem("user", JSON.stringify(upUser));
  setQtyObj({});
  setStatusBar("purchase completed successfully");
}    

// This is the page to but stocks
function Buy()
{
    const {
      user,
      stocks,
      setUser,
      statusBar,
      setStatusBar      
    } = useContext(MyContext);

    // The quantity state variables (object used as an associative array)
    // Entries are created only for stocks that the user enters a quantity
    const [qtyObj, setQtyObj] = useState({});  

	return (
        <div className='page'>
          <Header />
		  <h1>Buy</h1>
          View stocks available and buy stocks.
          <BuyRows stocks={stocks} qtyObj={qtyObj} setQtyObj={setQtyObj} />
          <br /><br />
          <button onClick={e => {
            buyStocks(e, qtyObj, setQtyObj, stocks, user, setUser, setStatusBar);  
          }}>Buy Stocks</button>
          <br /><br />
          <p>Your current balance: { user.funds.toFixed(2) }</p><br /><br />
          <h2>{statusBar}</h2> 
		</div>
	)
}

// Development tools: displays data state of this application 
function Dev()
{
    const {
      user,
      stocks,
      setUser
    } = useContext(MyContext);

	return (
		<div className='page'>
		  <Header />
		  <h1>Development Tools</h1>
          <h2>User</h2>
          <pre>{JSON.stringify(user, null, 2)}</pre> 
          <h2>Stocks</h2>
          <pre>{JSON.stringify(stocks, null, 2)}</pre> 
		</div>
	)
}

function MyApp() {

  // If it does not exist then create local storage for this application  
    
  // This is for the stock database
  let stockStorageInit = localStorage.getItem("stock");  
  if (stockStorageInit == null) {
    localStorage.setItem("stock", JSON.stringify(createStockData()));
  }    
  // This is the single test user with some preloaded data  
  let userStorageInit = localStorage.getItem("user");  
  if (userStorageInit == null) {
    localStorage.setItem("user", JSON.stringify(createUserData("12345678")));
  }    

  // global state for entire application and used in all views  
  const [stocks, setStocks] = useState(JSON.parse(stockStorageInit));   
  const [user, setUser] = useState(JSON.parse(userStorageInit));   
  // a status bar for buy and sell requests  
  const [statusBar, setStatusBar] = useState("Welcome");  
  return (
    <MyContext.Provider
      value={{
        user,  // the test user
        stocks, // the stocks available to buy and sell
        setUser,      
        statusBar,
        setStatusBar      
      }}
    >
      <MyRouteApp />
    </MyContext.Provider>
  );
}

export default MyApp;
