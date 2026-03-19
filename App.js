import React, { createContext, useState, useContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import './App.css';

// Create Cart Context
const CartContext = createContext();

// Custom hook to use cart
const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

// Cart Provider Component
const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem('cart')) || [];
    setCart(savedCart);
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setCartCount(totalItems);
    setCartTotal(totalPrice);
  }, [cart]);

  const addToCart = (product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
    alert(`${product.name} added to cart!`);
  };

  const increaseQuantity = (id) => {
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQuantity = (id) => {
    setCart(prevCart => {
      const item = prevCart.find(item => item.id === id);
      if (item && item.quantity === 1) {
        return prevCart.filter(item => item.id !== id);
      }
      return prevCart.map(item =>
        item.id === id ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  const value = {
    cart,
    cartCount,
    cartTotal,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// Header Component
const Header = () => {
  const navigate = useNavigate();
  const { cartCount } = useCart();

  return (
    <header>
      <h1 onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>DARAZ</h1>
      <p className="subtitle">E-commerce</p>
      <div className="cart-summary" onClick={() => navigate('/cart')}>
        <i className="fas fa-shopping-cart"></i>
        <span>{cartCount} {cartCount === 1 ? 'item' : 'items'}</span>
      </div>
    </header>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer>
      <p>MADE by Amir and Sher Hassan</p>
      <p>01-131232-011</p>
      <p>01-131232-084</p>
    </footer>
  );
};

// Product List Component
const ProductList = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const products = [
    { id: 1, name: "Wireless Headphones", price: 1000 },
    { id: 2, name: "Smart Watch", price: 2000 },
    { id: 3, name: "Laptop Backpack", price: 1600 }
  ];

  return (
    <div className="container">
      <h2 className="page-title">Our Products</h2>
      <p className="page-subtitle">Select items to add to your cart</p>
      
      <div className="product-grid">
        {products.map(product => (
          <div className="product-card" key={product.id}>
            <div className="product-name">{product.name}</div>
            <div className="product-price">Rs {product.price.toLocaleString()}</div>
            <button 
              className="btn btn-primary"
              onClick={() => addToCart(product)}
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>
      
      <div className="nav-buttons">
        <button className="btn btn-success btn-large" onClick={() => navigate('/cart')}>
          View Cart & Checkout
        </button>
      </div>
    </div>
  );
};

// Cart Component
const Cart = () => {
  const navigate = useNavigate();
  const { cart, cartTotal, increaseQuantity, decreaseQuantity } = useCart();

  return (
    <div className="container">
      <h2 className="page-title">Your Shopping Cart</h2>
      <p className="page-subtitle">Review your items before checkout</p>
      
      <div className="cart-items">
        {cart.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#7f8c8d', fontSize: '18px' }}>
            Your cart is empty
          </p>
        ) : (
          cart.map(item => (
            <div className="cart-item" key={item.id}>
              <div className="cart-item-info">
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-price">Rs {item.price.toFixed(2)} each</div>
              </div>
              <div className="cart-item-quantity">
                <button className="quantity-btn" onClick={() => decreaseQuantity(item.id)}>-</button>
                <span className="quantity-value">{item.quantity}</span>
                <button className="quantity-btn" onClick={() => increaseQuantity(item.id)}>+</button>
              </div>
              <div className="cart-item-price">Rs {(item.price * item.quantity).toFixed(2)}</div>
            </div>
          ))
        )}
      </div>
      
      <div className="cart-total">
        Total: Rs {cartTotal.toFixed(2)}
      </div>
      
      <div className="nav-buttons">
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          Continue Shopping
        </button>
        <button 
          className="btn btn-success btn-large" 
          onClick={() => navigate('/checkout')}
          disabled={cart.length === 0}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

// Checkout Component
const Checkout = () => {
  const navigate = useNavigate();
  const { cart, cartTotal, clearCart } = useCart();
  const [formData, setFormData] = useState({ name: '', address: '' });

  useEffect(() => {
    if (cart.length === 0) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.address.trim()) {
      alert('Please fill in all required fields.');
      return;
    }
    
    console.log('Order placed:', {
      customerName: formData.name,
      customerAddress: formData.address,
      cart: cart,
      total: cartTotal
    });
    
    clearCart();
    navigate('/confirmation', { state: { total: cartTotal } });
  };

  return (
    <div className="container">
      <h2 className="page-title">Checkout</h2>
      <p className="page-subtitle">Enter your details to place the order</p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Full Name</label>
          <input 
            type="text" 
            id="name" 
            required 
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="address">Shipping Address</label>
          <textarea 
            id="address" 
            required 
            placeholder="Enter your complete shipping address"
            value={formData.address}
            onChange={handleChange}
          />
        </div>
        
        <div className="payment-method">
          <i className="fas fa-money-bill-wave"></i> Payment Method: Cash on Delivery
        </div>
        
        <div className="cart-total">
          Total Amount: Rs {cartTotal.toFixed(2)}
        </div>
        
        <div className="nav-buttons">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/cart')}>
            Back to Cart
          </button>
          <button type="submit" className="btn btn-success btn-large">Place Order</button>
        </div>
      </form>
    </div>
  );
};

// Order Confirmation Component
const OrderConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const total = location.state?.total || 0;

  return (
    <div className="container">
      <div className="confirmation-message">
        <div className="confirmation-icon">
          <i className="fas fa-check-circle"></i>
        </div>
        <h2 className="confirmation-title">Order Placed Successfully!</h2>
        <p className="confirmation-details">
          Thank you for your purchase. Your order will be delivered soon.
        </p>
        <p className="confirmation-details">Total Amount: Rs {total.toFixed(2)}</p>
        
        <div className="nav-buttons">
          <button className="btn btn-primary btn-large" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  return (
    <CartProvider>
      <Router>
        <div className="App">
          <Header />
          <Routes>
            <Route path="/" element={<ProductList />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation" element={<OrderConfirmation />} />
          </Routes>
          <Footer />
        </div>
      </Router>
    </CartProvider>
  );
}

export default App;