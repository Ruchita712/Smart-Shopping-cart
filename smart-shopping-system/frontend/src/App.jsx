import { useEffect, useState } from "react"
import axios from "axios"

const API = "http://127.0.0.1:5000"

const STORE_MAP = {
  A1: [0, 0], A2: [0, 1], A3: [0, 2],
  B1: [1, 0], B2: [1, 1],
  C1: [2, 0], C2: [2, 1],
  D1: [3, 0]
}

const AISLES = ["A1", "A2", "A3", "B1", "B2", "C1", "C2", "D1"]

export default function App() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState("")
  const [cart, setCart] = useState({ items: [], total: 0 })
  const [recommendations, setRecommendations] = useState([])
  const [paymentQR, setPaymentQR] = useState("")
  const [budget, setBudget] = useState(500)
  const [highlightAisle, setHighlightAisle] = useState(null)
  const [message, setMessage] = useState("")

  useEffect(() => {
    axios.get(`${API}/products?search=${search}`)
      .then(res => setProducts(res.data))
  }, [search])

  const fetchCart = () => {
    axios.get(`${API}/cart`).then(res => setCart(res.data))
  }

  useEffect(() => { fetchCart() }, [])

  const addToCart = (product) => {
    axios.post(`${API}/cart/add`, { product_id: product.id })
      .then(() => {
        fetchCart()
        setHighlightAisle(product.aisle)
        setMessage(`${product.name} added — go to aisle ${product.aisle}`)
        setTimeout(() => setMessage(""), 3000)
      })
  }

  const removeFromCart = (product_id) => {
    axios.post(`${API}/cart/remove`, { product_id })
      .then(() => fetchCart())
  }

  const clearCart = () => {
    axios.post(`${API}/cart/clear`).then(() => {
      fetchCart()
      setHighlightAisle(null)
    })
  }

  const budgetExceeded = cart.total > budget
  const budgetPercent = Math.min((cart.total / budget) * 100, 100).toFixed(0)
  useEffect(() => {

    if (cart.items.length > 0) {

      const latestItem = cart.items[cart.items.length - 1]

      fetch(
        `http://127.0.0.1:5000/recommend/${latestItem.name}`
      )
        .then((res) => res.json())
        .then((data) => setRecommendations(data))
        .catch((err) => console.log(err))

    } else {

      setRecommendations([])

    }

  }, [cart])
  
  return (
    <div style={{ fontFamily: "sans-serif", padding: "1.5rem", maxWidth: "900px", margin: "0 auto" }}>
      <h1 style={{ marginBottom: "0.5rem" }}>Smart Shopping System</h1>

      {/* Budget bar */}
      <div style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
          <label style={{ fontSize: "14px" }}>Budget: ₹</label>
          <input
            type="number"
            value={budget}
            onChange={e => setBudget(Number(e.target.value))}
            style={{ width: "80px", padding: "4px 8px", fontSize: "14px" }}
          />
          <span style={{ fontSize: "14px", color: budgetExceeded ? "red" : "green", fontWeight: 500 }}>
            {budgetExceeded ? "⚠ Budget exceeded!" : `₹${(budget - cart.total).toFixed(2)} remaining`}
          </span>
        </div>
        <div style={{ background: "#eee", borderRadius: "8px", height: "10px", width: "100%" }}>
          <div style={{
            width: `${budgetPercent}%`,
            background: budgetExceeded ? "red" : "green",
            height: "10px", borderRadius: "8px",
            transition: "width 0.3s"
          }} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>

        {/* Left — Product search */}
        <div>
          <h2 style={{ fontSize: "16px" }}>Product Search</h2>
          <input
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: "8px", width: "100%", fontSize: "14px", marginBottom: "12px", boxSizing: "border-box" }}
          />
          {message && (
            <div style={{ background: "#e8f5e9", border: "1px solid #a5d6a7", borderRadius: "6px", padding: "8px 12px", marginBottom: "10px", fontSize: "13px", color: "#2e7d32" }}>
              {message}
            </div>
          )}
          {products.map(p => (
            <div key={p.id} style={{
              border: "1px solid #ddd", borderRadius: "8px",
              padding: "10px 12px", marginBottom: "8px",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <div>
                <strong style={{ fontSize: "14px" }}>{p.name}</strong>
                <div style={{ fontSize: "12px", color: "#666" }}>{p.category} · Aisle {p.aisle} · ₹{p.price}</div>
              </div>
              <button
                onClick={() => addToCart(p)}
                style={{ background: "#1976d2", color: "white", border: "none", borderRadius: "6px", padding: "6px 14px", cursor: "pointer", fontSize: "13px" }}
              >
                Add
              </button>
            </div>
          ))}
        </div>

        {/* Right — Cart + Map */}
        <div>

          {/* Store map */}
          <h2 style={{ fontSize: "16px" }}>Store Map</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px", marginBottom: "1.5rem" }}>
            {AISLES.map(aisle => (
              <div key={aisle} style={{
                background: highlightAisle === aisle ? "#1976d2" : "#f5f5f5",
                color: highlightAisle === aisle ? "white" : "#333",
                border: "1px solid #ddd",
                borderRadius: "6px",
                padding: "10px",
                textAlign: "center",
                fontSize: "13px",
                fontWeight: highlightAisle === aisle ? 600 : 400,
                transition: "all 0.3s"
              }}>
                {aisle}
              </div>
            ))}
          </div>

          {/* Cart */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontSize: "16px", margin: 0 }}>Cart</h2>
            {cart.items.length > 0 && (
              <button onClick={clearCart} style={{ fontSize: "12px", color: "red", background: "none", border: "none", cursor: "pointer" }}>
                Clear all
              </button>
            )}
          </div>

          {cart.items.length === 0 ? (
            <p style={{ color: "#999", fontSize: "14px" }}>No items in cart</p>
          ) : (
            <>
              {cart.items.map(item => (
                <div key={item.product_id} style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", borderBottom: "1px solid #eee",
                  padding: "8px 0", fontSize: "14px"
                }}>
                  <div>
                    <strong>{item.name}</strong>
                    <span style={{ color: "#666", marginLeft: "8px" }}>x{item.quantity}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      style={{ background: "none", border: "none", color: "red", cursor: "pointer", fontSize: "16px" }}
                    >×</button>
                  </div>
                </div>
              ))}
              <div style={{
                marginTop: "12px", padding: "10px",
                background: budgetExceeded ? "#ffebee" : "#e8f5e9",
                borderRadius: "8px", textAlign: "right",
                fontWeight: 500, fontSize: "15px",
                color: budgetExceeded ? "red" : "green"
              }}>
                Total: ₹{cart.total}
              </div>
                <div style={{ marginTop: "15px" }}>

                  <button
                    onClick={() => {

                      fetch("http://127.0.0.1:5000/generate-payment")
                        .then(res => res.json())
                        .then(data => {

                          setPaymentQR(
                            "http://127.0.0.1:5000/static/" + data.image
                          )

                        })

                    }}
                    style={{
                      background: "#28a745",
                      color: "white",
                      border: "none",
                      padding: "10px 15px",
                      borderRadius: "6px",
                      cursor: "pointer"
                    }}
                  >
                    Checkout
                  </button>

                </div>

                {paymentQR && (

                  <div style={{
                    marginTop: "15px",
                    padding: "10px",
                    border: "1px solid #ddd",
                    borderRadius: "8px"
                  }}>

                    <h3>Scan & Pay</h3>

                    <img
                      src={paymentQR}
                      width="200"
                    />

                  </div>

                )}
                {/* Recommendations */}

                {recommendations.length > 0 && (

                  <div style={{
                    marginTop: "15px",
                    padding: "12px",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    background: "#f9f9f9"
                  }}>

                    <h3 style={{
                      fontSize: "15px",
                      marginBottom: "10px"
                    }}>
                      Recommended Products
                    </h3>

                    {recommendations.map((item, index) => (

                      <div
                        key={index}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "6px 0",
                          borderBottom: "1px solid #eee"
                        }}
                      >

                        <div style={{ display: "flex", gap: "10px" }}>

                          <span>{item}</span>

                          <button
                            onClick={() => {
                              const product = products.find(
                                p => p.name === item
                              )

                              if (product) {
                                addToCart(product)
                              }
                            }}
                            style={{
                              background: "#1976d2",
                              color: "white",
                              border: "none",
                              padding: "5px 10px",
                              borderRadius: "6px"
                            }}
                          >
                            Add
                          </button>

                        </div>

                      </div>

                    ))}

                  </div>

                )}

            </>
          )}
        </div>
      </div>
    </div>
  )
}