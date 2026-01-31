import { http, rest, HttpResponse } from 'msw';
import {db} from "./db";
import {getDepartment, getEmployeeName} from "../../utils/employee.utils";
import {routes} from "../external";
import {getResourceType, getRouteOrLocation, getStatus} from "../../utils/bookings.utils";

function generateId() {
    return Math.random().toString(36).substring(2, 6)+ "=" + crypto.randomUUID();
}


const actions = {
    createBooking: (booking) => {
        const createdBooking = { ...booking, id: generateId() };
        db.bookings.push(createdBooking);
        return Promise.resolve(createdBooking);
    },
    createEmployee: (employee) => {
        const createdEmployee = { ...employee, id: generateId() };
        if (db.employees.find(e => e.email === employee.email)) return Promise.reject(
            new Error('Employee with this email already exists')
        )
        db.employees.push(createdEmployee);
        return Promise.resolve(createdEmployee);
    },
    getBookings: (pageSize, page, search, filterFn = () => true) => {
        const q = search?.trim()?.toLowerCase();
        const filtredBookings =  (!q ? db.bookings : db.bookings.filter((b) => {
            const id = b?.id != null ? String(b.id) : "";
            const traveler = b.employeeName;
            const email = b.employeeEmail;
            const type = getResourceType(b);
            const status = getStatus(b);
            const routeLoc = getRouteOrLocation(b);
            return [id, traveler, email, type, status, routeLoc].some((v) =>
                String(v || "").toLowerCase().includes(q)
            );
        })).filter(filterFn);

        return {rows: filtredBookings.slice((page - 1) * pageSize, page * pageSize).map(b => ({...b})), count: filtredBookings.length};
    },
    getEmployees: (pageSize, page, search) => {
        const q = search?.trim()?.toLowerCase();
        const filtredRows =  !q ? db.employees : db.employees.filter((e) => {
            const id = e?.id != null ? String(e.id) : "";
            const name = getEmployeeName(e);
            const email = e?.email || "";
            const dept = getDepartment(e);
            return [id, name, email, dept].some((v) =>
                String(v || "").toLowerCase().includes(q)
            );
        });

        return {rows: filtredRows.slice((page - 1) * pageSize, page * pageSize).map(b => ({...b})), count: filtredRows.length};
    },
    putEmployees: (bookings) => {
        bookings.rows.forEach(b => {
            const employee = db.employees.find(e => e.id === b.employeeId);
            if (employee) {
                b.employeeName = getEmployeeName(employee);
                b.employeeEmail = employee.email;
            }
        });

        return bookings;
    }

}


export const handlers = [
    http.post(routes.bookings.createBooking, async ({request}) => {
        const body = await request.json();
        try {
            const result = await actions.createBooking(body);
            return HttpResponse.json(
                result,
                { status: 201 }
            );
        } catch (error) {
            console.error(error);
            return HttpResponse.json({ message: error.message }, { status: 400 });
        }
    }),
    http.post(routes.bookings.createHotelAppointment, async ({request}) => {
        const body = await request.json();
        try {
            const result = await actions.createBooking(body);
            return HttpResponse.json(
                result,
                { status: 201 }
            );
        } catch (error) {
            console.error(error);
            return HttpResponse.json({ message: error.message }, { status: 400 });
        }
    }),
    http.get(routes.bookings.getAll, ({request}) => {
        const url = new URL(request.url)
        const page = url.searchParams.get('page');
        const limit = url.searchParams.get('limit');
        const search = url.searchParams.get('search');

        const key = url.searchParams.get('key');
        const start = url.searchParams.get('start');
        const end = url.searchParams.get('end');

        return HttpResponse.json(
            actions.putEmployees(actions.getBookings(limit, page, search, (b) => {
                if (key === 'departureDate') {
                    return new Date(b.departureDate) >= new Date(start) && (!end || new Date(b.departureDate) <= new Date(end)) ;
                }
                return true;
            })),
            { status: 200 }
        );
    }),

    http.post(routes.employees.createEmployee, async ({ request }) => {
        const body = await request.json();
        try {
            const result = await actions.createEmployee(body);
            return HttpResponse.json(
                result,
                { status: 201 }
            );
        } catch (error) {
            console.error(error);
            return HttpResponse.json({ message: error.message }, { status: 400 });
        }
    }),

    http.get(routes.employees.getAll, async ({request, params}) => {
        const url = new URL(request.url)
        const page = url.searchParams.get('page');
        const limit = url.searchParams.get('limit');
        const search = url.searchParams.get('search');

        return HttpResponse.json(
            actions.getEmployees(limit, page, search),
            { status: 200 }
        );
    }),


];