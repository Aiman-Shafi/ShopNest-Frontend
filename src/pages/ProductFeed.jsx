import React, { useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Alert, Placeholder } from "react-bootstrap";
import { Helmet } from "react-helmet-async";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";

const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
  process.env?.VITE_API_URL ||
  "http://localhost:5000";

function normalizeId(p) {
  return p?._id?.$oid || p?._id || "";
}

export default function ProductFeed() {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const { jwt, user } = useAuth();

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchErr, setFetchErr] = useState("");
  const [addingId, setAddingId] = useState(""); // product being added
  const [notice, setNotice] = useState({ type: "", text: "" });

  const authHeaders = useMemo(
    () =>
      jwt
        ? { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" }
        : {},
    [jwt]
  );

  // fetch products
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/products`);
        if (!res.ok) throw new Error("Failed to load products");
        const data = await res.json();
        if (!cancelled) {
          setList(Array.isArray(data) ? data : []);
          setFetchErr("");
        }
      } catch (e) {
        if (!cancelled) setFetchErr(e.message || "Failed to load products");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // add to cart
  const addToCart = (product) => {
    const id = product?._id?.$oid || product?._id;
    setAddingId(String(id));
    try {
      addItem(product, 1);
      setNotice({ type: "success", text: "Added to cart!" });
    } catch (e) {
      setNotice({ type: "danger", text: e.message || "Add to cart failed" });
    } finally {
      setTimeout(() => setNotice({ type: "", text: "" }), 1800);
      setAddingId("");
    }
  };

  return (
    <>
      <Helmet>
        <title>ShopNest | Products</title>
      </Helmet>

      <Container className="py-4">
        <div className="d-flex align-items-end justify-content-between mb-3">
          <div>
            <h3 className="mb-1" style={{ fontWeight: 800, color: "#7B1FA2" }}>
              Explore Products
            </h3>
            <div className="text-muted">Browse and add items to your cart</div>
          </div>
        </div>

        {notice.text && (
          <Alert
            variant={notice.type}
            className="py-2"
            style={{
              borderLeft: `4px solid ${
                notice.type === "success" ? "#2e7d32" : "#d32f2f"
              }`,
            }}
          >
            {notice.text}
          </Alert>
        )}

        {fetchErr && (
          <Alert variant="danger" className="py-2">
            {fetchErr}
          </Alert>
        )}

        <Row xs={1} sm={2} md={3} lg={3} xxl={4} className="g-3">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <Col key={i}>
                  <div
                    className="shadow-sm p-0"
                    style={{ borderRadius: 14, overflow: "hidden" }}
                  >
                    <div style={{ height: 210, background: "#f2f2f7" }} />
                    <div className="p-3">
                      <Placeholder as="h5" animation="wave">
                        <Placeholder xs={8} />
                      </Placeholder>
                      <Placeholder as="p" animation="wave" className="mb-2">
                        <Placeholder xs={10} /> <Placeholder xs={6} />
                      </Placeholder>
                      <Placeholder animation="wave">
                        <Placeholder xs={4} /> <Placeholder xs={3} />
                      </Placeholder>
                    </div>
                  </div>
                </Col>
              ))
            : list.map((p) => (
                <Col key={normalizeId(p)}>
                  <ProductCard
                    product={p}
                    onAdd={addToCart}
                    adding={addingId === normalizeId(p)}
                  />
                </Col>
              ))}
        </Row>
      </Container>
    </>
  );
}
