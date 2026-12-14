import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link, useSearchParams } from "react-router-dom";

const API_URL = "http://localhost:9999";

function Home() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [workons, setWorkons] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const selectedDepartments = searchParams.getAll("department");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDirectory = async () => {
      try {
        const [employeeResponse, departmentResponse, workonResponse] =
          await Promise.all([
            axios.get(`${API_URL}/employees`),
            axios.get(`${API_URL}/departments`),
            axios.get(`${API_URL}/workons`),
          ]);
        setEmployees(employeeResponse.data);
        setDepartments(departmentResponse.data);
        setWorkons(workonResponse.data);
      } catch (loadError) {
        setError("Unable to load the employee directory. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadDirectory();
  }, []);

  const filteredEmployees = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return employees.filter((employee) => {
      const fullName = `${employee.empName?.firstName || ""} ${
        employee.empName?.lastName || ""
      }`.trim();
      const matchesName = fullName.toLowerCase().includes(normalizedSearch);
      const matchesDepartment =
        selectedDepartments.length === 0 ||
        selectedDepartments.includes(String(employee.depId));
      return matchesName && matchesDepartment;
    });
  }, [employees, search, selectedDepartments]);

  const getDepartmentName = (departmentId) =>
    departments.find((department) => String(department.id) === String(departmentId))
      ?.depName || "—";

  const getTotalHours = (employeeId) =>
    workons
      .filter((workon) => String(workon.empId) === String(employeeId))
      .reduce((total, workon) => total + Number(workon.workHours || 0), 0);

  const toggleDepartment = (departmentId) => {
    const department = String(departmentId);
    const params = new URLSearchParams(searchParams);
    const selected = params.getAll("department");
    params.delete("department");

    selected
      .filter((id) => id !== department)
      .concat(selected.includes(department) ? [] : [department])
      .forEach((id) => params.append("department", id));

    setSearchParams(params, { replace: true });
  };

  const updateSearch = (value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }
    setSearchParams(params, { replace: true });
  };

  const deleteEmployee = async (employee) => {
    if (!window.confirm(`Delete ${employee.empName?.firstName || "this employee"}?`)) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/employees/${employee.id}`);
      setEmployees((current) =>
        current.filter((item) => String(item.id) !== String(employee.id))
      );
      setError("");
    } catch (deleteError) {
      setError("Unable to delete this employee. Please try again.");
    }
  };

  return (
    <main className="container py-4 py-lg-5">
      <div className="row g-4">
        <aside className="col-12 col-md-2">
          <section className="card shadow-sm border-0">
            <div className="card-body">
              <h2 className="h6 mb-3">Department Filter</h2>
              <div className="d-flex flex-column gap-3">
                {departments.map((department) => (
                  <label
                    className="form-check d-flex align-items-center gap-2 mb-0"
                    key={department.id}
                  >
                    <input
                      className="form-check-input rounded-circle m-0"
                      type="checkbox"
                      checked={selectedDepartments.includes(String(department.id))}
                      onChange={() => toggleDepartment(department.id)}
                    />
                    <span className="form-check-label">{department.depName}</span>
                  </label>
                ))}
              </div>
            </div>
          </section>
        </aside>

        <section className="col-12 col-md-10">
          <div className="card shadow-sm border-0">
            <div className="card-body p-3 p-lg-4">
              <div className="d-flex align-items-center justify-content-between gap-3 mb-4">
                <h1 className="h3 mb-0">Employee Directory</h1>
              </div>

              <div className="input-group mb-3">
                <input
                  id="employee-search"
                  className="form-control"
                  type="search"
                  placeholder="Search by employee name..."
                  value={search}
                  onChange={(event) => updateSearch(event.target.value)}
                />
              </div>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="text-center text-secondary p-4">
                  Loading employees...
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead>
                      <tr>
                        <th scope="col">ID</th>
                        <th scope="col">Full Name</th>
                        <th scope="col">Salary</th>
                        <th scope="col">Department</th>
                        <th scope="col">Dependents</th>
                        <th scope="col">Participating Projects (Total Hours)</th>
                        <th scope="col">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEmployees.map((employee) => {
                        const fullName = `${employee.empName?.firstName || ""} ${
                          employee.empName?.lastName || ""
                        }`.trim();
                        return (
                          <tr key={employee.id}>
                            <td className="text-secondary">#{employee.id}</td>
                            <td className="fw-semibold text-nowrap">
                              {fullName || "—"}
                            </td>
                            <td className="text-nowrap">
                              {Number(employee.empSalary || 0).toLocaleString()} VND
                            </td>
                            <td>{getDepartmentName(employee.depId)}</td>
                            <td>{employee.dependents?.length || 0}</td>
                            <td>{getTotalHours(employee.id)} hrs</td>
                            <td>
                              <div className="d-flex gap-2">
                                <Link
                                  className="btn btn-sm btn-outline-primary text-nowrap"
                                  to={`/employee/details/${encodeURIComponent(employee.id)}`}
                                >
                                  Detail
                                </Link>
                                <Link
                                  className="btn btn-sm btn-outline-secondary"
                                  to={`/employee/edit/${encodeURIComponent(employee.id)}`}
                                >
                                  Edit
                                </Link>
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  type="button"
                                  onClick={() => deleteEmployee(employee)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredEmployees.length === 0 && (
                        <tr>
                          <td className="text-center text-secondary p-4" colSpan="7">
                            No employees match your search or filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

    </main>
  );
}

export default Home;
