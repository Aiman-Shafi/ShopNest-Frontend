import React, { useEffect, useMemo, useState } from "react";
import {
  Container,
  Row,
  Col,
  Button,
  Table,
  Modal,
  Form,
  InputGroup,
  Alert,
  Spinner,
  Image,
} from "react-bootstrap";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { uploadToImgBB } from "../lib/storage";

const API_BASE = "http://localhost:5000";

function normalizeId(p) {
  return p?._id?.$oid || p?._id || "";
}

const emptyForm = {
  name: "",
  category: "",
  buyPrice: "",
  price: "",
  quantity: "",
  description: "",
  image: "", // URL (server expects)
  file: null, // local File (not sent to API)
};

export default function AdminProducts() {
  const { jwt } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchErr, setFetchErr] = useState("");

  // modal state
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(null); // product object (or null)
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState("");

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${jwt}`,
      "Content-Type": "application/json",
    }),
    [jwt]
  );

  // Load products
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`${API_BASE}/products`);
        if (!cancelled) {
          setItems(data || []);
          setFetchErr("");
        }
      } catch (e) {
        if (!cancelled) setFetchErr("Failed to load products.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setSaveErr("");
    setShow(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name || "",
      category: p.category || "",
      buyPrice: p.buyPrice ?? "",
      price: p.price ?? "",
      quantity: p.quantity ?? "",
      description: p.description || "",
      image: p.image || "",
      file: null,
    });
    setSaveErr("");
    setShow(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShow(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleFile = (e) => {
    const file = e.target.files?.[0] || null;
    setForm((f) => ({ ...f, file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveErr("");
    setSaving(true);
    try {
      // 1) Upload image if a new file is chosen
      let imageUrl = form.image || "";
      if (form.file) {
        const { url } = await uploadToImgBB(form.file, "product");
        imageUrl = url;
      }

      // 2) Build payload for API
      const payload = {
        name: form.name.trim(),
        category: form.category.trim(),
        buyPrice: Number(form.buyPrice) || 0,
        price: Number(form.price) || 0,
        quantity: Number(form.quantity) || 0,
        description: form.description?.trim() || "",
        image: imageUrl,
      };

      if (!payload.name) throw new Error("Name is required.");
      if (!payload.category) throw new Error("Category is required.");

      // 3) Create or Update
      if (!editing) {
        const { data } = await axios.post(`${API_BASE}/products`, payload, {
          headers,
        });
        setItems((list) => [data, ...list]);
      } else {
        const id = normalizeId(editing);
        const { data } = await axios.put(
          `${API_BASE}/products/${id}`,
          payload,
          { headers }
        );
        setItems((list) =>
          list.map((it) => (normalizeId(it) === id ? data : it))
        );
      }

      closeModal();
    } catch (err) {
      const msg =
        err?.response?.data?.error || err?.message || "Failed to save product.";
      setSaveErr(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    const id = normalizeId(p);
    try {
      await axios.delete(`${API_BASE}/products/${id}`, { headers });
      setItems((list) => list.filter((it) => normalizeId(it) !== id));

      // Optional: also remove image from Storage (ignore failures)
      //   if (p.image) deleteImageByUrl(p.image);
    } catch (err) {
      alert(
        err?.response?.data?.error ||
          "Failed to delete. Check your admin login."
      );
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin · Products</title>
      </Helmet>

      <Container className="py-4">
        <Row className="align-items-center mb-3">
          <Col>
            <h3 className="mb-0" style={{ fontWeight: 800, color: "#7B1FA2" }}>
              Products
            </h3>
            <div className="text-muted">Create, edit, and manage products</div>
          </Col>
          <Col xs="auto">
            <Button
              onClick={openCreate}
              style={{ background: "#7B1FA2", border: "none" }}
            >
              + Add Product
            </Button>
          </Col>
        </Row>

        {fetchErr && <Alert variant="danger">{fetchErr}</Alert>}

        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <Spinner />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Table responsive bordered hover>
              <thead>
                <tr style={{ background: "#faf5ff" }}>
                  <th style={{ whiteSpace: "nowrap" }}>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th className="text-end">Buy Price</th>
                  <th className="text-end">Price</th>
                  <th className="text-end">Qty</th>
                  <th style={{ width: 180 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-4 text-muted text-center">
                      No products yet.
                    </td>
                  </tr>
                ) : (
                  items.map((p) => (
                    <tr key={normalizeId(p)}>
                      <td>
                        {p.image ? (
                          <Image
                            src={p.image}
                            alt={p.name}
                            style={{
                              width: 56,
                              height: 56,
                              objectFit: "cover",
                              borderRadius: 6,
                            }}
                            thumbnail
                          />
                        ) : (
                          <div
                            style={{
                              width: 56,
                              height: 56,
                              borderRadius: 6,
                              background: "#eee",
                            }}
                          />
                        )}
                      </td>
                      <td>{p.name}</td>
                      <td>{p.category}</td>
                      <td className="text-end">
                        {Number(p.buyPrice || 0).toFixed(2)}
                      </td>
                      <td className="text-end">
                        {Number(p.price || 0).toFixed(2)}
                      </td>
                      <td className="text-end">{p.quantity}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => openEdit(p)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleDelete(p)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </motion.div>
        )}
      </Container>

      {/* Create/Edit Modal */}
      <Modal show={show} onHide={closeModal} centered>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>
              {editing ? "Edit Product" : "Add Product"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {saveErr && (
              <Alert variant="danger" className="py-2">
                {saveErr}
              </Alert>
            )}

            <Form.Group className="mb-3">
              <Form.Label>Product Name</Form.Label>
              <Form.Control
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                autoFocus
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Control
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Quantity</Form.Label>
                  <Form.Control
                    name="quantity"
                    type="number"
                    min={0}
                    value={form.quantity}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Buy Price</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>$</InputGroup.Text>
                    <Form.Control
                      name="buyPrice"
                      type="number"
                      min={0}
                      step="0.01"
                      value={form.buyPrice}
                      onChange={handleChange}
                      required
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Selling Price</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>$</InputGroup.Text>
                    <Form.Control
                      name="price"
                      type="number"
                      min={0}
                      step="0.01"
                      value={form.price}
                      onChange={handleChange}
                      required
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={form.description}
                onChange={handleChange}
              />
            </Form.Group>

            <Form.Group className="mb-2">
              <Form.Label>Image</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={handleFile}
              />
              {form.file ? (
                <div className="mt-1 text-muted small">{form.file.name}</div>
              ) : editing && form.image ? (
                <div className="mt-1 text-muted small">
                  Current image will be kept.
                </div>
              ) : (
                <div className="mt-1 text-muted small">Optional</div>
              )}
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              style={{ background: "#7B1FA2", border: "none" }}
            >
              {saving ? (
                <>
                  <Spinner size="sm" className="me-2" /> Saving…
                </>
              ) : editing ? (
                "Update"
              ) : (
                "Create"
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
