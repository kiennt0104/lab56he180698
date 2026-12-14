import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import { Card } from "react-bootstrap";

const API_URL = "http://localhost:9999";

function EmployeeDetails() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadEmployee = async () => {
      try {
        const [employeeResponse, departmentResponse] = await Promise.all([
          axios.get(`${API_URL}/employees/${encodeURIComponent(id)}`),
          axios.get(`${API_URL}/departments`),
        ]);
        const employeeData = employeeResponse.data;
        setEmployee(employeeData);
        setDepartment(
          departmentResponse.data.find(
            (item) => String(item.id) === String(employeeData.depId)
          )?.depName || "—"
        );
      } catch (loadError) {
        setError("Không thể tải thông tin nhân viên. Vui lòng kiểm tra lại mã nhân viên.");
      } finally {
        setLoading(false);
      }
    };

    loadEmployee();
  }, [id]);

  if (loading) {
    return <main className="container py-5">Đang tải thông tin nhân viên...</main>;
  }

  if (error) {
    return (
      <main className="container py-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <Link className="btn btn-primary" to="/">
          Quay lại danh sách
        </Link>
      </main>
    );
  }

  const fullName = `${employee.empName?.firstName || ""} ${
    employee.empName?.lastName || ""
  }`.trim();
  const dependents = employee.dependents || [];

  return (
    <main className="container min-vh-100 d-flex justify-content-center align-items-center py-4">
      <Card className="shadow-sm border-0 w-100" style={{ maxWidth: "800px" }}>
        <Card.Body className="p-4">
          <h3 className="mb-3">Employee Profile: {fullName || "—"}</h3>
          <hr className="mb-4" />

          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <strong>Mã nhân viên:</strong> {employee.id}
            </div>
            <div className="col-md-6">
              <strong>Giới tính:</strong> {employee.empGender || "—"}
            </div>
            <div className="col-md-6">
              <strong>Ngày sinh:</strong>{" "}
              {employee.empBirthdate
                ? String(employee.empBirthdate).slice(0, 10)
                : "—"}
            </div>
            <div className="col-md-6">
              <strong>Mức lương:</strong>{" "}
              {Number(employee.empSalary || 0).toLocaleString()} VND
            </div>
            <div className="col-md-6">
              <strong>Phòng ban:</strong> {department}
            </div>
            <div className="col-md-6">
              <strong>Mã người giám sát:</strong> {employee.supervisorId ?? "—"}
            </div>
          </div>

          <h4 className="h5 mb-3">Người phụ thuộc ({dependents.length})</h4>
          <div className="table-responsive mb-4">
            <table className="table table-bordered table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th scope="col">Họ và tên</th>
                  <th scope="col">Ngày sinh</th>
                  <th scope="col">Quan hệ</th>
                </tr>
              </thead>
              <tbody>
                {dependents.length > 0 ? (
                  dependents.map((dependent, index) => (
                    <tr key={`${dependent.fullName}-${index}`}>
                      <td>{dependent.fullName || "—"}</td>
                      <td>
                        {dependent.birthDate
                          ? String(dependent.birthDate).slice(0, 10)
                          : "—"}
                      </td>
                      <td>{dependent.relationship || "—"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center text-secondary">
                      Không có người phụ thuộc
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="text-center">
            <Link className="btn btn-primary" to="/">
              Quay lại danh sách
            </Link>
          </div>
        </Card.Body>
      </Card>
    </main>
  );
}

export default EmployeeDetails;
