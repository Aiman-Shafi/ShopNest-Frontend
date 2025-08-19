// src/pages/Cart.jsx
import React from "react";
import { Container, Table, Button } from "react-bootstrap";
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

export default function Cart() {
  const { items, setQuantity, removeItem, clear, subtotal } = useCart();

  return (
    <Container className="py-4">
      <h3 className="mb-3" style={{ fontWeight: 800, color: "#7B1FA2" }}>
        Your Cart
      </h3>
      {items.length === 0 ? (
        <div className="text-muted">Your cart is empty.</div>
      ) : (
        <>
          <Table responsive bordered hover>
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>{it.name}</td>
                  <td>${(Number(it.price) || 0).toFixed(2)}</td>
                  <td style={{ maxWidth: 100 }}>
                    <input
                      type="number"
                      min={0}
                      value={it.quantity}
                      className="form-control"
                      onChange={(e) =>
                        setQuantity(it.id, Number(e.target.value) || 0)
                      }
                    />
                  </td>
                  <td>
                    ${((Number(it.price) || 0) * (it.quantity || 0)).toFixed(2)}
                  </td>
                  <td>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => removeItem(it.id)}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <div className="d-flex justify-content-between">
            <Button variant="outline-secondary" onClick={clear}>
              Clear Cart
            </Button>

            <div className="d-flex flex-column align-items-center gap-3">
              <h5 className="mb-0">Subtotal: ${subtotal.toFixed(2)}</h5>
              <Link
                to="/checkout"
                disabled={!items.length}
                className="btn btn-primary"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </>
      )}
    </Container>
  );
}
