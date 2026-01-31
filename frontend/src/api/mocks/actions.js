import {db} from "./db";

function generateId() {
    return Math.random().toString(36).substring(2, 6)+ "=" + crypto.randomUUID();
}

const actions = {
    createBooking: (booking) => {
        const createdBooking = { ...booking, id: generateId() };
        db.bookings.push(createdBooking);
        return new Promise((resolve, reject) => createdBooking);
    },
    createEmployee: (employee) => {
        const createdEmployee = { ...employee, id: generateId() };
        db.employees.push(createdEmployee);
        return new Promise((resolve, reject) => createdEmployee);
    },
    getBookings: (pageSize, page) => ({ rows: db.bookings.map(b => ({...b})).slice((page - 1) * pageSize, page * pageSize), count: db.bookings.length}),
    getEmployees: (pageSize, page) => ({rows: db.employees.map(b => ({...b})).slice((page - 1) * pageSize, page * pageSize), count: db.bookings.length}),

}

import { http, HttpResponse } from 'msw';

export const handlers = [
    http.get('/api/users', () => {
        return HttpResponse.json([
            { id: '1', name: 'Alice' },
            { id: '2', name: 'Bob' }
        ]);
    }),

    http.post('/api/workflow/register-employee', async ({ request }) => {
        const body = await request.json();


        return HttpResponse.json(
            actions.createEmployee(body),
            { status: 201 }
        );
    })
];