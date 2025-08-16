import { Navigate, useLocation } from "react-router-dom";
import { getFromLocalStorage } from "../helpers/localStorageFile";
import Swal from "sweetalert2";

const RoleMiddleware = ({ children, allowedRole }) => {
    const location = useLocation();
    const role = allowedRole || getFromLocalStorage('role');

    const showAccessDeniedAlert = (targetRole) => {
        Swal.fire({
            icon: 'error',
            title: 'Access Denied',
            text: `You need to be logged in as ${targetRole} to access this page`,
            confirmButtonText: 'OK',
            allowOutsideClick: false
        });
    };

    if (location.pathname.includes('/admin')) {
        if (role !== 'admin') {
            showAccessDeniedAlert('an admin');
            return <Navigate to="/auth/admin/signin" replace />;
        }
        return children;
    }
    else if (location.pathname.includes('/company')) {
        if (role !== 'company') {
            showAccessDeniedAlert('a company');
            return <Navigate to="/auth/company/signin" replace />;
        }
        return children;
    }
    else {
        if (role !== 'user') {
            showAccessDeniedAlert('a user');
            return <Navigate to="/auth/user/signin" replace />;
        }
        return children;
    }
};

export default RoleMiddleware;