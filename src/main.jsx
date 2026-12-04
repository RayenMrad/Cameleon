import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { StoreProvider } from './state/StoreContext'
import { ProductsProvider } from './state/ProductsContext'
import './index.css'
import './decathlon.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StoreProvider>
      <ProductsProvider>
        <App />
      </ProductsProvider>
    </StoreProvider>
  </React.StrictMode>,
)
