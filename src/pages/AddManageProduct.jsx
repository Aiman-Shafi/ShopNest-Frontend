import React, { useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  InputGroup,
  Row,
  Col,
} from "react-bootstrap";
import { motion, AnimatePresence } from "framer-motion";
import { FaSearch, FaEdit, FaTrash } from "react-icons/fa";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Helmet } from "react-helmet-async";

const AddManageProduct = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [products, setProducts] = useState([
    {
      id: 1,
      name: "T-Shirt",
      price: 500,
      description: "Cotton T-Shirt",
      date: "2025-08-12",
      quantity: 20,
      image: "",
    },
    {
      id: 2,
      name: "Jeans",
      price: 1200,
      description: "Blue Denim Jeans",
      date: "2025-08-11",
      quantity: 15,
      image: "",
    },
  ]);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    description: "",
    quantity: "",
    image: "",
  });
  const [editProduct, setEditProduct] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);

  const handleAddProduct = (e) => {
    e.preventDefault();
    const newEntry = {
      ...newProduct,
      id: Date.now(),
      date: new Date().toISOString().split("T")[0],
    };
    setProducts([...products, newEntry]);
    setNewProduct({
      name: "",
      price: "",
      description: "",
      quantity: "",
      image: "",
    });
    setShowAddForm(false);
  };

  const handleUpdateProduct = () => {
    setProducts(
      products.map((p) => (p.id === editProduct.id ? editProduct : p))
    );
    setEditProduct(null);
  };

  const handleDeleteProduct = () => {
    setProducts(products.filter((p) => p.id !== deleteProduct.id));
    setDeleteProduct(null);
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <Helmet>
        <title>ShopNest | Manage Product</title>
        <link rel="icon" type="image/png" href="/favicon.png" />
      </Helmet>

      <div style={{ padding: "20px" }}>
        {/* Search Section */}
        <Row className="justify-content-center align-items-center mb-4">
          <Col xs="auto">
            <Form className="d-flex">
              <Form.Control
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Button
                variant="primary"
                style={{ backgroundColor: "#2196F3", border: "none" }}
              >
                <FontAwesomeIcon icon={faSearch} />
              </Button>
            </Form>
          </Col>
        </Row>

        {/* Add Product Button */}
        {!showAddForm && (
          <div className="text-center mb-3">
            <Button variant="success" onClick={() => setShowAddForm(true)}>
              Add Product
            </Button>
          </div>
        )}

        {/* Add Product Form with Animation */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              style={{
                background: "#fff",
                padding: "20px",
                borderRadius: "8px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                maxWidth: "500px",
                margin: "0 auto",
              }}
              onMouseLeave={() => setShowAddForm(false)}
            >
              <Form onSubmit={handleAddProduct}>
                <Form.Group className="mb-2">
                  <Form.Label>Product Image URL</Form.Label>
                  <Form.Control
                    type="text"
                    value={newProduct.image}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, image: e.target.value })
                    }
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={newProduct.name}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, name: e.target.value })
                    }
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Price</Form.Label>
                  <Form.Control
                    type="number"
                    value={newProduct.price}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, price: e.target.value })
                    }
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    type="text"
                    value={newProduct.description}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        description: e.target.value,
                      })
                    }
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    value={newProduct.quantity}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, quantity: e.target.value })
                    }
                    required
                  />
                </Form.Group>
                <Button type="submit" variant="success" className="w-100">
                  Save Product
                </Button>
              </Form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product Table */}
        <Table striped bordered hover responsive className="mt-4">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Price (৳)</th>
              <th>Added Date</th>
              <th>Quantity</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product.id}>
                <td>
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{ width: "50px" }}
                    />
                  ) : (
                    "No Image"
                  )}
                </td>
                <td>{product.name}</td>
                <td>{product.price}</td>
                <td>{product.date}</td>
                <td>{product.quantity}</td>
                <td>
                  <Button
                    variant="warning"
                    size="sm"
                    className="me-2"
                    onClick={() => setEditProduct(product)}
                  >
                    <FaEdit />
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteProduct(product)}
                  >
                    <FaTrash />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>

        {/* Update Modal */}
        <Modal show={!!editProduct} onHide={() => setEditProduct(null)}>
          <Modal.Header closeButton>
            <Modal.Title>Update Product</Modal.Title>
          </Modal.Header>
          {editProduct && (
            <Modal.Body>
              <Form>
                <Form.Group className="mb-2">
                  <Form.Label>Image URL</Form.Label>
                  <Form.Control
                    type="text"
                    value={editProduct.image}
                    onChange={(e) =>
                      setEditProduct({ ...editProduct, image: e.target.value })
                    }
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={editProduct.name}
                    onChange={(e) =>
                      setEditProduct({ ...editProduct, name: e.target.value })
                    }
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Price</Form.Label>
                  <Form.Control
                    type="number"
                    value={editProduct.price}
                    onChange={(e) =>
                      setEditProduct({ ...editProduct, price: e.target.value })
                    }
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    type="text"
                    value={editProduct.description}
                    onChange={(e) =>
                      setEditProduct({
                        ...editProduct,
                        description: e.target.value,
                      })
                    }
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    value={editProduct.quantity}
                    onChange={(e) =>
                      setEditProduct({
                        ...editProduct,
                        quantity: e.target.value,
                      })
                    }
                  />
                </Form.Group>
              </Form>
            </Modal.Body>
          )}
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setEditProduct(null)}>
              Cancel
            </Button>
            <Button variant="success" onClick={handleUpdateProduct}>
              Save Changes
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal show={!!deleteProduct} onHide={() => setDeleteProduct(null)}>
          <Modal.Header closeButton>
            <Modal.Title>Delete Product</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Are you sure you want to delete <b>{deleteProduct?.name}</b>?
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setDeleteProduct(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDeleteProduct}>
              Yes, Delete
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </>
  );
};

export default AddManageProduct;
