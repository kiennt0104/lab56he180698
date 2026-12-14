import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";

const API_URL = "http://localhost:9999";

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    salary: "",
    department: "",
    gender: "",
    birthDate: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [requestError, setRequestError] = useState("");

  useEffect(() => {
    const loadEmployee = async () => {
      try {
        const [employeeResponse, departmentResponse] = await Promise.all([
          axios.get(`${API_URL}/employees/${encodeURIComponent(id)}`),
          axios.get(`${API_URL}/departments`),
        ]);
        const employee = employeeResponse.data;
        setDepartments(departmentResponse.data);
        setForm({
          firstName: employee.empName?.firstName || "",
          lastName: employee.empName?.lastName || "",
          salary: String(employee.empSalary ?? ""),
          department: String(employee.depId ?? ""),
          gender: employee.empGender || "",
          birthDate: employee.empBirthdate
            ? String(employee.empBirthdate).slice(0, 10)
            : "",
        });
      } catch (loadError) {
        setRequestError("Unable to load employee details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadEmployee();
  }, [id]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const saveEmployee = async (event) => {
    event.preventDefault();
    const validationErrors = {
      firstName: form.firstName.trim() ? "" : "First name is required.",
      lastName: form.lastName.trim() ? "" : "Last name is required.",
      salary:
        Number.isFinite(Number(form.salary)) && Number(form.salary) > 0
          ? ""
          : "Salary must be greater than 0.",
    };
    setErrors(validationErrors);

    if (Object.values(validationErrors).some(Boolean)) {
      return;
    }

    setSaving(true);
    setRequestError("");
    try {
      await axios.patch(`${API_URL}/employees/${encodeURIComponent(id)}`, {
        empName: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
        },
        empSalary: Number(form.salary),
        depId: form.department ? Number(form.department) : null,
        empGender: form.gender,
        empBirthdate: form.birthDate,
      });
      navigate("/");
    } catch (saveError) {
      setRequestError("Unable to save employee changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <main className="container py-5">Loading employee details...</main>;
  }

  if (requestError && !form.firstName && !form.lastName && !form.salary) {
    return (
      <main className="container py-5">
        <div className="alert alert-danger" role="alert">{requestError}</div>
        <Link className="btn btn-primary" to="/">Back to Home</Link>
      </main>
    );
  }

  return (
    <main className="container min-vh-100 d-flex justify-content-center align-items-center py-4">
      <section className="card shadow-sm border-0 w-100" style={{ maxWidth: "720px" }}>
        <div className="card-body p-4">
          <h1 className="h3 mb-4">Edit Employee Profile</h1>

          {requestError && (
            <div className="alert alert-danger" role="alert">
              {requestError}
            </div>
          )}

          <form onSubmit={saveEmployee} noValidate>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label" htmlFor="first-name">First Name</label>
                <input
                  id="first-name"
                  className={`form-control${errors.firstName ? " is-invalid" : ""}`}
                  type="text"
                  value={form.firstName}
                  onChange={(event) => updateField("firstName", event.target.value)}
                  aria-describedby="first-name-error"
                />
                {errors.firstName && (
                  <div id="first-name-error" className="text-danger small mt-1">
                    {errors.firstName}
                  </div>
                )}
              </div>

              <div className="col-12">
                <label className="form-label" htmlFor="last-name">Last Name</label>
                <input
                  id="last-name"
                  className={`form-control${errors.lastName ? " is-invalid" : ""}`}
                  type="text"
                  value={form.lastName}
                  onChange={(event) => updateField("lastName", event.target.value)}
                  aria-describedby="last-name-error"
                />
                {errors.lastName && (
                  <div id="last-name-error" className="text-danger small mt-1">
                    {errors.lastName}
                  </div>
                )}
              </div>

              <div className="col-12">
                <label className="form-label" htmlFor="salary">Salary (VND)</label>
                <input
                  id="salary"
                  className={`form-control${errors.salary ? " is-invalid" : ""}`}
                  type="text"
                  inputMode="decimal"
                  value={form.salary}
                  onChange={(event) => updateField("salary", event.target.value)}
                  aria-describedby="salary-error"
                />
                {errors.salary && (
                  <div id="salary-error" className="text-danger small mt-1">
                    {errors.salary}
                  </div>
                )}
              </div>

              <div className="col-12">
                <label className="form-label" htmlFor="department">Department</label>
                <select
                  id="department"
                  className="form-select"
                  value={form.department}
                  onChange={(event) => updateField("department", event.target.value)}
                >
                  <option value="">Select department</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.depName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="gender">Gender</label>
                <select
                  id="gender"
                  className="form-select"
                  value={form.gender}
                  onChange={(event) => updateField("gender", event.target.value)}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label" htmlFor="birth-date">BirthDate</label>
                <input
                  id="birth-date"
                  className="form-control"
                  type="date"
                  value={form.birthDate}
                  onChange={(event) => updateField("birthDate", event.target.value)}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <Link className="btn btn-outline-secondary" to="/">
                Cancel
              </Link>
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

export default EditEmployee;
