import React, { useEffect, useMemo, useState } from "react";
import {
  Container,
  Card,
  Badge,
  Spinner,
  Alert,
  Table,
  Button,
  Collapse,
} from "react-bootstrap";
import { Helmet } from "react-helmet-async";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const API_BASE = "http://localhost:5000";

function fmtMoney(n) {
  const v = Number(n || 0);
  return v.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
function fmtDate(d) {
  try {
    return new Date(d).toLocaleString();
  } catch {
    return d;
  }
}
function normalizeId(x) {
  return x?._id?.$oid || x?._id || "";
}

function StatusBadge({ status }) {
  const s = String(status || "").toLowerCase();
  if (s === "delivered") return <Badge bg="success">Delivered</Badge>;
  if (s === "shipped") return <Badge bg="primary">Shipped</Badge>;
  if (s === "confirmed") return <Badge bg="info">Confirmed</Badge>;
  if (s === "cancelled") return <Badge bg="danger">Cancelled</Badge>;
  return <Badge bg="secondary">Placed</Badge>;
}

export default function MyAccount() {
  const { user, jwt } = useAuth();
  const { addItem } = useCart();

  const [orders, setOrders] = useState([]);
  const [openRow, setOpenRow] = useState(""); // which order is expanded
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const headers = useMemo(
    () => (jwt ? { Authorization: `Bearer ${jwt}` } : {}),
    [jwt]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setErr("");
        const res = await fetch(`${API_BASE}/my/orders`, { headers });
        if (!res.ok) throw new Error("Failed to load order history");
        const data = await res.json();
        if (!cancelled) setOrders(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setErr(e.message || "Failed to load order history");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [headers]);

  const reorder = (order) => {
    // Add each item back to local cart using stored snapshot
    for (const it of order.items || []) {
      addItem(
        {
          _id: it.productId, // CartContext accepts either {_id} or {_id: {$oid}}
          name: it.name,
          price: it.price,
          image: it.image,
        },
        it.quantity || 1
      );
    }
  };

  return (
    <>
      <Helmet>
        <title>My Account • Orders</title>
      </Helmet>

      <Container className="py-4">
        <h3 className="mb-3" style={{ fontWeight: 800, color: "#7B1FA2" }}>
          Hello{user?.name ? `, ${user.name}` : ""} — Your Orders
        </h3>

        {err && <Alert variant="danger">{err}</Alert>}

        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <Spinner />
          </div>
        ) : orders.length === 0 ? (
          <Alert variant="secondary">You don’t have any orders yet.</Alert>
        ) : (
          orders.map((o) => {
            const id = normalizeId(o);
            const total = o?.totals?.total ?? 0;
            const created = fmtDate(o?.createdAt);
            const pay = o?.payment?.method || "COD";
            const payStatus = o?.payment?.status || "unpaid";
            const isOpen = openRow === id;

            return (
              <Card key={id} className="shadow-sm mb-3 border-0">
                <Card.Body>
                  <div className="d-flex flex-wrap justify-content-between gap-2">
                    <div>
                      <div className="text-muted small">Order ID</div>
                      <div style={{ fontFamily: "monospace" }}>{id}</div>
                    </div>
                    <div>
                      <div className="text-muted small">Placed</div>
                      <div>{created}</div>
                    </div>
                    <div>
                      <div className="text-muted small">Payment</div>
                      <div>
                        <Badge bg="dark" className="me-2">
                          {pay}
                        </Badge>
                        <Badge
                          bg={payStatus === "paid" ? "success" : "secondary"}
                        >
                          {payStatus}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <div className="text-muted small">Status</div>
                      <div>
                        <StatusBadge status={o.status} />
                      </div>
                    </div>
                    <div>
                      <div className="text-muted small">Total</div>
                      <div style={{ fontWeight: 800, color: "#7B1FA2" }}>
                        ${fmtMoney(total)}
                      </div>
                    </div>
                  </div>

                  <div className="d-flex gap-2 mt-3">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => setOpenRow(isOpen ? "" : id)}
                    >
                      {isOpen ? "Hide items" : "View items"}
                    </Button>
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => reorder(o)}
                    >
                      Reorder
                    </Button>
                  </div>

                  <Collapse in={isOpen}>
                    <div>
                      <Table
                        responsive
                        bordered
                        hover
                        size="sm"
                        className="mt-3 mb-0"
                      >
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th className="text-end">Price</th>
                            <th className="text-end">Qty</th>
                            <th className="text-end">Line Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(o.items || []).map((it, idx) => (
                            <tr key={idx}>
                              <td
                                className="text-truncate"
                                style={{ maxWidth: 360 }}
                              >
                                {it.name}
                              </td>
                              <td className="text-end">
                                ${fmtMoney(it.price)}
                              </td>
                              <td className="text-end">{it.quantity}</td>
                              <td className="text-end">
                                $
                                {fmtMoney(
                                  (Number(it.price) || 0) *
                                    (Number(it.quantity) || 0)
                                )}
                              </td>
                            </tr>
                          ))}
                          <tr>
                            <td className="text-end" colSpan={3}>
                              <strong>Subtotal</strong>
                            </td>
                            <td className="text-end">
                              ${fmtMoney(o?.totals?.subtotal || 0)}
                            </td>
                          </tr>
                          <tr>
                            <td className="text-end" colSpan={3}>
                              <strong>Shipping</strong>
                            </td>
                            <td className="text-end">
                              ${fmtMoney(o?.totals?.shipping || 0)}
                            </td>
                          </tr>
                          {Number(o?.totals?.discount) > 0 && (
                            <tr>
                              <td className="text-end" colSpan={3}>
                                <strong>Discount</strong>
                              </td>
                              <td className="text-end">
                                - ${fmtMoney(o?.totals?.discount || 0)}
                              </td>
                            </tr>
                          )}
                          <tr>
                            <td className="text-end" colSpan={3}>
                              <strong>Total</strong>
                            </td>
                            <td className="text-end">
                              <strong>
                                ${fmtMoney(o?.totals?.total || 0)}
                              </strong>
                            </td>
                          </tr>
                        </tbody>
                      </Table>
                    </div>
                  </Collapse>
                </Card.Body>
              </Card>
            );
          })
        )}
      </Container>
    </>
  );
}
