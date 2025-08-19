// src/pages/ProductDetail.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Container,
  Row,
  Col,
  Image,
  Button,
  Badge,
  Alert,
  Placeholder,
  Card,
} from "react-bootstrap";
import { Helmet } from "react-helmet-async";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useCart } from "../context/CartContext";

const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
  process.env?.VITE_API_URL ||
  "http://localhost:5000";

function normalizeId(p) {
  return p?._id?.$oid || p?._id || "";
}
function fmt(n) {
  const v = Number(n || 0);
  return v.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function ProductDetail() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [error, setError] = useState("");

  const outOfStock = useMemo(
    () => Number(product?.quantity || 0) <= 0,
    [product?.quantity]
  );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        // Try /products/:id
        let p = null;
        let all = null;

        try {
          const r1 = await fetch(`${API_BASE}/products/${routeId}`);
          if (r1.ok) p = await r1.json();
        } catch {
          /* endpoint may not exist; ignore */
        }

        // Fallback: get all and find by id
        if (!p) {
          const r2 = await fetch(`${API_BASE}/products`);
          if (!r2.ok) throw new Error("Failed to load product");
          all = await r2.json();
          p = Array.isArray(all)
            ? all.find((x) => String(normalizeId(x)) === String(routeId))
            : null;
        } else {
          // load all for related if not already loaded
          const rAll = await fetch(`${API_BASE}/products`);
          all = rAll.ok ? await rAll.json() : [];
        }

        if (!p) {
          throw new Error("Product not found");
        }

        if (!cancelled) {
          setProduct(p);
          // Related: same category, exclude self, limit 4
          const rel = Array.isArray(all)
            ? all
                .filter(
                  (x) =>
                    normalizeId(x) !== normalizeId(p) &&
                    x.category &&
                    p.category &&
                    String(x.category).toLowerCase() ===
                      String(p.category).toLowerCase()
                )
                .slice(0, 4)
            : [];
          setRelated(rel);
        }
      } catch (e) {
        if (!cancelled) setError(e.message || "Failed to load product");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [routeId]);

  const handleAdd = () => {
    if (!product) return;
    addItem(product, Math.max(1, Number(qty) || 1));
    setNotice({ type: "success", text: "Added to cart!" });
    // optional: navigate("/cart");
    setTimeout(() => setNotice({ type: "", text: "" }), 1800);
  };

  if (loading) {
    return (
      <Container className="py-4">
        <Placeholder as="h3" animation="wave">
          <Placeholder xs={5} />
        </Placeholder>
        <Row className="mt-3 g-4">
          <Col md={6}>
            <div
              style={{ height: 380, background: "#f2f2f7", borderRadius: 12 }}
            />
          </Col>
          <Col md={6}>
            <Placeholder animation="wave" className="mb-2">
              <Placeholder xs={8} />
            </Placeholder>
            <Placeholder animation="wave" className="mb-2">
              <Placeholder xs={6} />
            </Placeholder>
            <Placeholder animation="wave">
              <Placeholder xs={10} />
            </Placeholder>
          </Col>
        </Row>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-4">
        <Alert variant="danger">{error}</Alert>
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </Container>
    );
  }

  const image =
    product?.image || "https://via.placeholder.com/800x600?text=No+Image";
  const title = product?.name || "Product";
  const price = fmt(product?.price);
  const category = product?.category;

  return (
    <>
      <Helmet>
        <title>{title} • ShopNest</title>
      </Helmet>

      <Container className="py-4">
        <div className="mb-3">
          <Link to="/products" className="text-decoration-none">
            ← Back to products
          </Link>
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

        <Row className="align-items-start g-4">
          <Col md={6}>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="shadow-sm"
              style={{
                borderRadius: 12,
                overflow: "hidden",
                background: "#f9f9fb",
              }}
            >
              <Image
                src={image}
                alt={title}
                style={{ width: "100%", height: 420, objectFit: "cover" }}
                onError={(e) =>
                  (e.currentTarget.src =
                    "https://via.placeholder.com/800x600?text=Image")
                }
              />
            </motion.div>
          </Col>

          <Col md={6}>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="d-flex align-items-center gap-2 mb-2">
                <h3 className="mb-0" style={{ fontWeight: 800 }}>
                  {title}
                </h3>
                {category && (
                  <Badge bg="light" text="dark">
                    {category}
                  </Badge>
                )}
              </div>

              <div
                className="mb-3"
                style={{ fontSize: 22, fontWeight: 800, color: "#7B1FA2" }}
              >
                ${price}
              </div>

              <p className="text-muted">
                {product?.description || "No description available."}
              </p>

              <div className="d-flex align-items-center gap-2 mt-3">
                <input
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) =>
                    setQty(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="form-control"
                  style={{ width: 110 }}
                />
                <Button
                  onClick={handleAdd}
                  disabled={outOfStock}
                  style={{
                    backgroundColor: "#7B1FA2",
                    border: "none",
                    minWidth: 160,
                    fontWeight: 700,
                  }}
                >
                  {outOfStock ? "Out of Stock" : "Add to Cart"}
                </Button>
              </div>
            </motion.div>
          </Col>
        </Row>

        {/* Related */}
        {related?.length > 0 && (
          <div className="mt-5">
            <h5 className="mb-3" style={{ fontWeight: 800 }}>
              Related Products
            </h5>
            <Row xs={1} sm={2} md={3} lg={4} className="g-3">
              {related.map((p) => (
                <Col key={normalizeId(p)}>
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Card
                      className="shadow-sm border-0 h-100"
                      style={{ borderRadius: 12 }}
                    >
                      <Link
                        to={`/products/${normalizeId(p)}`}
                        className="text-decoration-none"
                      >
                        <div style={{ background: "#f9f9fb" }}>
                          <Image
                            src={
                              p.image ||
                              "https://via.placeholder.com/600x400?text=No+Image"
                            }
                            alt={p.name}
                            style={{
                              width: "100%",
                              height: 160,
                              objectFit: "cover",
                            }}
                            loading="lazy"
                          />
                        </div>
                      </Link>
                      <Card.Body>
                        <Card.Title
                          className="mb-1"
                          style={{ fontWeight: 700 }}
                        >
                          <Link
                            to={`/products/${normalizeId(p)}`}
                            className="text-reset text-decoration-none"
                          >
                            {p.name}
                          </Link>
                        </Card.Title>
                        <div className="mb-2 text-muted small">
                          {p.category || "—"}
                        </div>
                        <div style={{ fontWeight: 800, color: "#7B1FA2" }}>
                          ${fmt(p.price)}
                        </div>
                      </Card.Body>
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          </div>
        )}
      </Container>
    </>
  );
}
