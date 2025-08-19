import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Navbar,
  Nav,
  Container,
  Badge,
  NavDropdown,
  Button,
} from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShoppingCart,
  faRightFromBracket,
  faGauge,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../context/AuthContext";
import navlog from "../assets/navLogo.png";
import { useCart } from "../context/CartContext";

// Prefer env; fallback to localhost
const API_BASE = "http://localhost:5000";

const Header = () => {
  const navigate = useNavigate();
  const { user, jwt, isAdmin, logout } = useAuth();

  const displayName = useMemo(() => {
    if (!user) return "";
    return user.name || user.email?.split("@")[0] || "User";
  }, [user]);

  const initial = (displayName?.[0] || "U").toUpperCase();

  // Fetch cart count for logged-in users
  const { totalQty } = useCart();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <Navbar expand="lg" variant="dark" style={{ backgroundColor: "#7B1FA2" }}>
      <Container>
        {/* Logo */}
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
          <img src={navlog} alt="ShopNest" style={{ height: 90 }} />
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-navbar" />

        <Navbar.Collapse id="main-navbar">
          <Nav className="align-items-center ms-auto">
            {/* Always visible links (add more if needed) */}
            <Nav.Link as={Link} to="/shop" className="text-white">
              Shop
            </Nav.Link>

            {/* Cart */}
            <Nav.Link
              as={Link}
              to="/cart"
              className="position-relative ms-lg-2 text-white"
              aria-label="Cart"
              title="Cart"
            >
              <FontAwesomeIcon icon={faShoppingCart} size="lg" />
              {totalQty > 0 && (
                <Badge
                  bg="danger"
                  pill
                  className="top-0 position-absolute translate-middle start-100"
                >
                  {totalQty}
                </Badge>
              )}
            </Nav.Link>

            {/* Auth area */}
            {user ? (
              <>
                {/* Admin/User direct link */}
                {isAdmin ? (
                  <Nav.Link
                    as={Link}
                    to="/admin-panel"
                    className="d-lg-inline ms-lg-2 text-white d-none"
                  >
                    <FontAwesomeIcon icon={faGauge} className="me-1" />
                    Admin Panel
                  </Nav.Link>
                ) : (
                  <Nav.Link
                    as={Link}
                    to="/my-account"
                    className="d-lg-inline ms-lg-2 text-white d-none"
                  >
                    <FontAwesomeIcon icon={faUser} className="me-1" />
                    My Account
                  </Nav.Link>
                )}

                {/* Profile dropdown */}
                <NavDropdown
                  align="end"
                  id="profile-dropdown"
                  title={
                    <div
                      className="d-inline-flex align-items-center"
                      style={{ color: "white" }}
                    >
                      <div
                        style={{
                          backgroundColor: "#6EC1E4",
                          borderRadius: "50%",
                          width: 34,
                          height: 34,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "white",
                          fontWeight: 700,
                          fontSize: 14,
                          marginRight: 8,
                        }}
                      >
                        {initial}
                      </div>
                      <span className="d-sm-inline d-none">{displayName}</span>
                    </div>
                  }
                >
                  {isAdmin ? (
                    <NavDropdown.Item as={Link} to="/admin-panel">
                      <FontAwesomeIcon icon={faGauge} className="me-2" />
                      Admin Panel
                    </NavDropdown.Item>
                  ) : (
                    <NavDropdown.Item as={Link} to="/my-account">
                      <FontAwesomeIcon icon={faUser} className="me-2" />
                      My Account
                    </NavDropdown.Item>
                  )}

                  <NavDropdown.Divider />
                  <NavDropdown.Item as={Button} onClick={handleLogout}>
                    <FontAwesomeIcon
                      icon={faRightFromBracket}
                      className="me-2"
                    />
                    Logout
                  </NavDropdown.Item>
                </NavDropdown>
              </>
            ) : (
              <>
                <Nav.Link
                  as={Link}
                  to="/register"
                  className="ms-lg-2 text-white"
                >
                  Create Account
                </Nav.Link>
                <Nav.Link as={Link} to="/login" className="ms-lg-2 text-white">
                  Login
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;
