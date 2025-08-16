import { Navigate } from "react-router-dom";
import { getFromLocalStorage } from "../helpers/localStorageFile";
import Swal from "sweetalert2";

const AuthMiddleware = ({children, signInPath = '/auth/user/signin'}) => {
    if (!getFromLocalStorage('token')) {
        Swal.fire({
            icon: 'error',
            title: 'Access Denied',
            text: `You are not logged in.`,
            confirmButtonText: 'OK',
            allowOutsideClick: false
        });
        return <Navigate to={signInPath} />;
    }
    
    return children;
};

export default AuthMiddleware