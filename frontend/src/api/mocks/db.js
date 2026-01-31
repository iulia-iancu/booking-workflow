export const db = {
    employees: [],
    bookings: []
};
if (localStorage.getItem('db')) {
    db.employees = JSON.parse(localStorage.getItem('db')).employees;
    db.bookings = JSON.parse(localStorage.getItem('db')).bookings;
}
// TODO: save to locastorage only for dev and mock mode
setInterval(() => {
    localStorage.setItem('db', JSON.stringify(db));
}, 5000);