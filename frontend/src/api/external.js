// TODO: move to env
const baseUrl = 'http://localhost:8080';//'http://workflow-lb-1867457296.eu-west-1.elb.amazonaws.com';

export const routes = {
    bookings: {
        getAll: `${baseUrl}/api/v1/workflow/bookings`,
        createHotelAppointment: `${baseUrl}/api/v1/workflow/create-hotel-appointment`,
        createBooking: `${baseUrl}/api/v1/workflow/create-booking`
    },
    employees: {
        getAll: `${baseUrl}/api/v1/workflow/employees`,
        createEmployee: `${baseUrl}/api/v1/workflow/register-employee`
    },
}