import React, { useMemo, useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Card,
  Alert,
  Table,
  Spinner,
} from "react-bootstrap";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
  process.env?.VITE_API_URL ||
  "http://localhost:5000";

function fmt(n) {
  const v = Number(n || 0);
  return v.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user, jwt } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: "",
    address: "",
    notes: "",
  });
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const shipping = 0; // flat shipping for COD (adjust if needed)
  const discount = 0; // apply coupon logic here if you add it later
  const total = useMemo(
    () => subtotal + shipping - discount,
    [subtotal, shipping, discount]
  );

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const placeOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (!items.length) return setError("Your cart is empty.");
    if (!form.name || !form.phone || !form.address)
      return setError("Please fill in all required fields.");

    setPlacing(true);
    try {
      // Build a lean items payload (server will re-price safely)
      const orderItems = items.map((it) => ({
        productId: it.id,
        quantity: it.quantity,
      }));

      const payload = {
        customer: {
          uid: user?._id || null, // <-- use _id from your userDoc
          name: form.name,
          phone: form.phone,
          email: user?.email || null,
          address: form.address,
        },
        items: orderItems,
        notes: form.notes || "",
        payment: { method: "COD" },
      };

      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error || "Failed to place order");
      }
      const data = await res.json();
      clear(); // clear local cart after successful order

      navigate(`/order-success/${data.orderId}`, {
        replace: true,
        state: { total },
      });
    } catch (err) {
      setError(err.message || "Checkout failed");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Checkout • ShopNest</title>
      </Helmet>
      <Container className="py-4">
        <Row className="g-4">
          <Col lg={7}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                <h4
                  className="mb-3"
                  style={{ fontWeight: 800, color: "#7B1FA2" }}
                >
                  Shipping Details (COD)
                </h4>

                {error && (
                  <Alert
                    variant="danger"
                    className="py-2"
                    style={{ borderLeft: "4px solid #d32f2f" }}
                  >
                    {error}
                  </Alert>
                )}

                <Form onSubmit={placeOrder} autoComplete="on">
                  <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Phone</Form.Label>
                    <Form.Control
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Address</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label>Notes (Optional)</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      placeholder="Any delivery instructions?"
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    disabled={!items.length || placing}
                    style={{
                      background: "#7B1FA2",
                      border: "none",
                      minWidth: 180,
                      fontWeight: 700,
                    }}
                  >
                    {placing ? (
                      <>
                        <Spinner size="sm" className="me-2" /> Placing…
                      </>
                    ) : (
                      "Place Order (COD)"
                    )}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={5}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                <h5 className="mb-3" style={{ fontWeight: 800 }}>
                  Order Summary
                </h5>
                <Table responsive size="sm" className="align-middle">
                  <tbody>
                    {items.map((it) => (
                      <tr key={it.id}>
                        <td>
                          <div
                            className="text-truncate"
                            style={{ maxWidth: 220 }}
                          >
                            {it.name}
                          </div>
                          <div className="text-muted small">
                            x {it.quantity}
                          </div>
                        </td>
                        <td className="text-end">
                          ${fmt((it.price || 0) * (it.quantity || 0))}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td className="text-muted">Subtotal</td>
                      <td className="text-end">${fmt(subtotal)}</td>
                    </tr>
                    <tr>
                      <td className="text-muted">Shipping</td>
                      <td className="text-end">${fmt(shipping)}</td>
                    </tr>
                    {discount > 0 && (
                      <tr>
                        <td className="text-muted">Discount</td>
                        <td className="text-end">- ${fmt(discount)}</td>
                      </tr>
                    )}
                    <tr>
                      <td>
                        <strong>Total</strong>
                      </td>
                      <td className="text-end">
                        <strong>${fmt(total)}</strong>
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={2} className="pt-2">
                        <span className="bg-dark badge">Cash on Delivery</span>
                      </td>
                    </tr>
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
}
