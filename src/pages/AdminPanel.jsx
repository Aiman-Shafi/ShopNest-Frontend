import React, { useEffect, useMemo, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  Form,
  Button,
  Spinner,
  Alert,
} from "react-bootstrap";
import { Helmet } from "react-helmet-async";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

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
function idOf(x) {
  return x?._id?.$oid || x?._id || "";
}

function StatCard({ label, value, sub }) {
  return (
    <Card className="shadow-sm border-0 h-100">
      <Card.Body>
        <div className="text-muted small">{label}</div>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#7B1FA2" }}>
          {value}
        </div>
        {sub && <div className="text-muted small">{sub}</div>}
      </Card.Body>
    </Card>
  );
}

export default function AdminOverview() {
  const { jwt, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [data, setData] = useState(null);
  const [filters, setFilters] = useState({ from: "", to: "" });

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
        const params = new URLSearchParams();
        if (filters.from) params.set("from", filters.from);
        if (filters.to) params.set("to", filters.to);
        const res = await fetch(`${API_BASE}/admin/overview?${params}`, {
          headers,
        });
        if (!res.ok) throw new Error("Failed to load overview");
        const j = await res.json();
        if (!cancelled) setData(j);
      } catch (e) {
        if (!cancelled) setErr(e.message || "Failed to load overview");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [headers, filters]);

  if (!isAdmin) {
    return (
      <Container className="py-4">
        <Alert variant="danger">Forbidden: admin only</Alert>
      </Container>
    );
  }

  const totals = data?.totals || {
    totalSales: 0,
    totalRevenue: 0,
    totalCost: 0,
    profit: 0,
  };
  const counts = data?.counts || { orders: 0, users: 0, products: 0 };

  return (
    <>
      <Helmet>
        <title>Admin • Overview</title>
      </Helmet>
      <Container className="py-4">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-3">
          <div>
            <h3 className="mb-1" style={{ fontWeight: 800, color: "#7B1FA2" }}>
              Dashboard Overview
            </h3>
            <div className="text-muted">
              Orders summary & newly registered users
            </div>
          </div>
          <Form className="d-flex gap-2">
            <Form.Control
              type="date"
              value={filters.from}
              onChange={(e) =>
                setFilters((f) => ({ ...f, from: e.target.value }))
              }
            />
            <Form.Control
              type="date"
              value={filters.to}
              onChange={(e) =>
                setFilters((f) => ({ ...f, to: e.target.value }))
              }
            />
            <Button
              variant="outline-secondary"
              onClick={() => setFilters({ from: "", to: "" })}
            >
              Clear
            </Button>
          </Form>
        </div>

        {err && <Alert variant="danger">{err}</Alert>}

        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <Spinner />
          </div>
        ) : (
          <>
            {/* Top stats */}
            <Row xs={1} md={2} lg={4} className="mb-3 g-3">
              <Col>
                <StatCard label="Orders" value={counts.orders} />
              </Col>
              <Col>
                <StatCard label="Users" value={counts.users} />
              </Col>
              <Col>
                <StatCard label="Products" value={counts.products} />
              </Col>
              <Col>
                <StatCard label="Items Sold" value={totals.totalSales} />
              </Col>
            </Row>

            <Row xs={1} md={2} className="mb-4 g-3">
              <Col>
                <StatCard
                  label="Revenue"
                  value={`$${fmtMoney(totals.totalRevenue)}`}
                  sub="Sum of sales"
                />
              </Col>
              <Col>
                <StatCard
                  label="Profit"
                  value={`$${fmtMoney(totals.profit)}`}
                  sub={`Cost $${fmtMoney(totals.totalCost)}`}
                />
              </Col>
            </Row>

            <Row className="g-3">
              {/* Recent orders */}
              <Col lg={7}>
                <Card className="shadow-sm border-0">
                  <Card.Body>
                    <h5 className="mb-3" style={{ fontWeight: 800 }}>
                      Recent Orders
                    </h5>
                    <Table
                      responsive
                      hover
                      size="sm"
                      className="mb-0 align-middle"
                    >
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Customer</th>
                          <th>Date</th>
                          <th className="text-end">Total</th>
                          <th>Status</th>
                          <th>Payment</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(data?.latestOrders || []).map((o) => (
                          <tr key={idOf(o)}>
                            <td style={{ fontFamily: "monospace" }}>
                              {idOf(o).slice(-8)}
                            </td>
                            <td>
                              <div
                                className="text-truncate"
                                style={{ maxWidth: 200 }}
                              >
                                {o?.customer?.name || "—"}
                              </div>
                              <div className="text-muted small">
                                {o?.customer?.phone || o?.customer?.email || ""}
                              </div>
                            </td>
                            <td>{fmtDate(o?.createdAt)}</td>
                            <td className="text-end">
                              ${fmtMoney(o?.totals?.total || 0)}
                            </td>
                            <td>
                              <Badge
                                bg={
                                  o?.status === "delivered"
                                    ? "success"
                                    : o?.status === "shipped"
                                    ? "primary"
                                    : o?.status === "confirmed"
                                    ? "info"
                                    : o?.status === "cancelled"
                                    ? "danger"
                                    : "secondary"
                                }
                              >
                                {o?.status || "placed"}
                              </Badge>
                            </td>
                            <td>
                              <Badge
                                bg={
                                  o?.payment?.status === "paid"
                                    ? "success"
                                    : "dark"
                                }
                              >
                                {o?.payment?.method || "COD"} /{" "}
                                {o?.payment?.status || "unpaid"}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                        {(!data?.latestOrders ||
                          data.latestOrders.length === 0) && (
                          <tr>
                            <td colSpan={6} className="text-muted text-center">
                              No orders
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              </Col>

              {/* Recent users */}
              <Col lg={5}>
                <Card className="shadow-sm border-0">
                  <Card.Body>
                    <h5 className="mb-3" style={{ fontWeight: 800 }}>
                      Recent Users
                    </h5>
                    <Table
                      responsive
                      hover
                      size="sm"
                      className="mb-0 align-middle"
                    >
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(data?.latestUsers || []).map((u) => (
                          <tr key={idOf(u)}>
                            <td
                              className="text-truncate"
                              style={{ maxWidth: 160 }}
                            >
                              {u?.name || "—"}
                            </td>
                            <td
                              className="text-truncate"
                              style={{ maxWidth: 200 }}
                            >
                              {u?.email || "—"}
                            </td>
                            <td>
                              <Badge
                                bg={
                                  u?.role === "admin" ? "warning" : "secondary"
                                }
                              >
                                {u?.role || "customer"}
                              </Badge>
                            </td>
                            <td>{fmtDate(u?.createdAt)}</td>
                          </tr>
                        ))}
                        {(!data?.latestUsers ||
                          data.latestUsers.length === 0) && (
                          <tr>
                            <td colSpan={4} className="text-muted text-center">
                              No users
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        )}

        <Row className="mt-4">
          <Col>
            <Card className="shadow-sm p-2 border-0 font-bold">
              <h5 className="mb-3" style={{ fontWeight: 800 }}>
                Manage Products
              </h5>
              <Card.Body>
                <Link to="/admin-panel/products" className="btn btn-primary">
                  Manage All Products
                </Link>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
}
