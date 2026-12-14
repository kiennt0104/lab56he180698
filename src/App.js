import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import EmployeeDetails from "./pages/EmployeeDetails";
import EditEmployee from "./pages/EditEmployee";
import Home from "./pages/Home";

function App() {
  return (
    <BrowserRouter>
      <header className="navbar navbar-expand navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand fw-semibold" to="/">
            Employee System
          </Link>
          <nav className="navbar-nav ms-auto flex-row gap-3">
            <Link className="nav-link text-white" to="/">
              Home
            </Link>
            <Link className="nav-link text-white" to="/directory">
              Directory
            </Link>
          </nav>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/directory" element={<Home />} />
        <Route path="/employee/details/:id" element={<EmployeeDetails />} />
        <Route path="/employee/edit/:id" element={<EditEmployee />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;