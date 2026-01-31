export const getEmployeeName = (emp) => {
    if (!emp) return "";
    if (emp.name) return emp.name;
    const full = [emp.firstName, emp.lastName].filter(Boolean).join(" ");
    return full || "";
};

export const getDepartment = (emp) => {
    if (!emp) return "";
    if (typeof emp.department === "string") return emp.department || "";
    if (emp.department?.name) return emp.department.name;
    return "";
};